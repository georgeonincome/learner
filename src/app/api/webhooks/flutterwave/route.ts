import { NextResponse } from 'next/server'
import { query } from '@/lib/turso'
import { claimEvent, releaseEvent, fulfillOrder, recordExternalRefund } from '@/lib/commerce'
import { verifyWebhookHash, FLUTTERWAVE_WEBHOOK_HEADER, verifyTransaction, type FlutterwaveTransaction } from '@/lib/flutterwave'
import { sendEmail, templates } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface WebhookEvent {
  event?: string
  data?: FlutterwaveTransaction & { reference?: string; amount?: number }
  [k: string]: unknown
}

/**
 * Flutterwave webhook. The `verif-hash` header MUST match the dashboard secret;
 * every successful charge is re-verified against the Flutterwave API before an
 * order is fulfilled. Events are idempotent via `processed_events`.
 */
export async function POST(req: Request) {
  if (!verifyWebhookHash(req.headers.get(FLUTTERWAVE_WEBHOOK_HEADER))) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }
  const raw = await req.text()
  let event: WebhookEvent
  try { event = JSON.parse(raw) } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  }

  const kind = String(event.event ?? '')
  const data = event.data
  if (!data) return NextResponse.json({ received: true })

  if (kind.includes('refund')) {
    // Flutterwave refund events use data.id for the REFUND id and
    // data.TransactionId for the original transaction. Never call the gateway
    // refund endpoint again for an externally initiated refund.
    const payload = data as WebhookEvent['data'] & { TransactionId?: string; AmountRefunded?: number }
    const txRef = payload.tx_ref || String(payload.reference ?? '')
    const order = await findOrder(txRef, payload.TransactionId ?? data.id)
    if (order) {
      const eventId = `flw_refund_${data.id ?? txRef}`
      if (await claimEvent(eventId)) {
        try {
          await recordExternalRefund(order.id, {
            refundId: String(data.id ?? ''),
            amountRefunded: payload.AmountRefunded,
          })
        } catch (err) {
          await releaseEvent(eventId)
          return NextResponse.json({ error: err instanceof Error ? err.message : 'Refund reconciliation failed' }, { status: 500 })
        }
      }
    }
    return NextResponse.json({ received: true })
  }

  if (kind !== 'charge.completed' && kind !== 'charge.success') {
    return NextResponse.json({ received: true })
  }
  // Flutterwave reports successful payments as status "successful".
  if (String(data.status ?? '').toLowerCase() !== 'successful') {
    return NextResponse.json({ received: true, ignored: 'not successful' })
  }

  const txRef = String(data.tx_ref ?? '')
  const order = await findOrder(txRef, data.id)
  if (!order) return NextResponse.json({ received: true, ignored: 'unknown order' })

  const eventId = `flw_${data.id ?? txRef}`
  try {
    // Claim the event only AFTER re-verification succeeds. Claiming first meant
    // a transient gateway error or amount mismatch permanently consumed the
    // event id, so a legitimate retry could never fulfil the order.
    const verified = await verifyTransaction(data.id)
    if (String(verified.status).toLowerCase() !== 'successful') {
      return NextResponse.json({ error: 'Transaction not verified as successful' }, { status: 400 })
    }
    if (!verified.tx_ref || verified.tx_ref !== txRef) {
      return NextResponse.json({ error: 'Transaction reference mismatch' }, { status: 400 })
    }
    if (Math.round(Number(verified.amount) * 100) !== Number(order.total)) {
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
    }
    if (verified.currency && String(verified.currency).toUpperCase() !== String(order.currency).toUpperCase()) {
      return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 })
    }
    if (!(await claimEvent(eventId))) return NextResponse.json({ received: true, duplicate: true })
    try {
      await fulfillOrder(order.id, { transactionId: String(data.id) })
    } catch (err) {
      // A partial fulfilment must remain retryable by Flutterwave.
      await releaseEvent(eventId)
      throw err
    }

    // Receipt delivery is best-effort: fulfilment must never be rolled back
    // because SMTP is unavailable.
    const email = verified.customer?.email
    if (email) {
      try {
        await sendEmail({
          to: email,
          ...templates.receipt(email.split('@')[0] ?? 'Learner', order.id, `${order.currency.toUpperCase()} ${(order.total / 100).toFixed(2)}`),
        })
      } catch { /* email failure is logged by sendEmail; order is already paid */ }
    }
    return NextResponse.json({ received: true })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Webhook failed' }, { status: 500 })
  }
}

async function findOrder(txRef: string, transactionId?: string | number) {
  let rows = txRef
    ? await query<any>('SELECT * FROM orders WHERE flutterwave_tx_ref = ? LIMIT 1', [txRef])
    : []
  if (!rows.length && transactionId != null) {
    rows = await query<any>('SELECT * FROM orders WHERE flutterwave_transaction_id = ? LIMIT 1', [String(transactionId)])
  }
  return rows[0] ?? null
}
