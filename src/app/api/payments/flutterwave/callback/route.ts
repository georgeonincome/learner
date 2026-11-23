import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/turso'
import { claimEvent, fulfillOrder, releaseEvent } from '@/lib/commerce'
import { verifyTransaction } from '@/lib/flutterwave'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Browser return URL from Flutterwave. It NEVER trusts the `status` query
 * parameter: the transaction is re-verified against the Flutterwave API and
 * matched to the order by tx_ref before fulfilment.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const txRef = url.searchParams.get('tx_ref') ?? ''
  const transactionId = url.searchParams.get('transaction_id') ?? ''
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? url.origin

  if (!txRef || !transactionId) {
    return NextResponse.redirect(`${base}/you-have-paid?status=invalid`)
  }
  try {
    const rows = await query<any>('SELECT * FROM orders WHERE flutterwave_tx_ref = ? LIMIT 1', [txRef])
    const order = rows[0]
    if (!order) return NextResponse.redirect(`${base}/you-have-paid?status=invalid`)

    const verified = await verifyTransaction(transactionId)
    const ok = String(verified.status).toLowerCase() === 'successful'
      && verified.tx_ref === txRef
      && Math.round(Number(verified.amount) * 100) === Number(order.total)
      && (!verified.currency || String(verified.currency).toUpperCase() === String(order.currency).toUpperCase())
    if (!ok) return NextResponse.redirect(`${base}/you-have-paid?status=failed&order=${order.id}`)

    if (order.status !== 'paid') {
      // Share the webhook's idempotency claim so a concurrent browser return
      // cannot fulfil the same order twice.
      const claimed = await claimEvent(`flw_${transactionId}`)
      if (claimed) {
        try { await fulfillOrder(order.id, { transactionId }) }
        catch (err) { await releaseEvent(`flw_${transactionId}`); throw err }
      }
    }
    return NextResponse.redirect(`${base}/you-have-paid?status=success&order=${order.id}`)
  } catch {
    return NextResponse.redirect(`${base}/you-have-paid?status=pending`)
  }
}
