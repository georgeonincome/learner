import { timingSafeEqual } from 'node:crypto'

/**
 * Flutterwave payment adapter (v3). Server-side only for secret operations.
 *
 * Environment:
 *   FLW_SECRET_KEY            — secret key (required for server calls)
 *   FLW_PUBLIC_KEY            — public key (client-side inline checkout)
 *   FLW_WEBHOOK_SECRET_HASH   — the hash configured in the Flutterwave dashboard
 *   FLW_API_BASE_URL          — optional override, default https://api.flutterwave.com/v3
 *   FLW_MOCK_HOST             — optional local mock base URL for dev/CI
 */

const DEFAULT_BASE = 'https://api.flutterwave.com/v3'

export interface FlutterwaveConfig {
  secretKey: string
  publicKey: string
  webhookHash: string
  apiBase: string
}

export function getFlutterwaveConfig(): FlutterwaveConfig {
  const secretKey = process.env.FLW_SECRET_KEY
  if (!secretKey) throw new Error('FLW_SECRET_KEY is required')
  return {
    secretKey,
    publicKey: process.env.FLW_PUBLIC_KEY ?? '',
    webhookHash: process.env.FLW_WEBHOOK_SECRET_HASH ?? '',
    apiBase: process.env.FLW_MOCK_HOST || process.env.FLW_API_BASE_URL || DEFAULT_BASE,
  }
}

export function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_BASE_URL
  // A localhost redirect in production sends real customers to their own
  // machine. Fail fast instead of silently misconfiguring payment returns.
  if (!url && process.env.NODE_ENV === 'production') {
    throw new Error('NEXT_PUBLIC_BASE_URL must be configured in production')
  }
  return url ?? 'http://localhost:3000'
}

export function getPublicKey(): string {
  return process.env.FLW_PUBLIC_KEY ?? ''
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const cfg = getFlutterwaveConfig()
  const url = path.startsWith('http') ? path : `${cfg.apiBase}${path}`
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${cfg.secretKey}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(20_000),
    cache: 'no-store',
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || (body.status && body.status !== 'success')) {
    throw new Error(body.message || `Flutterwave request failed (${res.status})`)
  }
  return body as T
}

export interface InitializePaymentInput {
  txRef: string
  amount: number
  currency: string
  email: string
  name: string
  phone?: string
  title: string
  description?: string
  redirectUrl?: string
  paymentOptions?: string
  meta?: Record<string, string>
}

export async function initializePayment(input: InitializePaymentInput): Promise<{ link: string; reference: string }> {
  const body = await apiFetch<{ data: { link?: string; flutterwave_reference?: string } }>('/payments', {
    method: 'POST',
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: input.amount,
      currency: input.currency.toUpperCase(),
      redirect_url: input.redirectUrl ?? `${getBaseUrl()}/api/payments/flutterwave/callback`,
      customer: {
        email: input.email,
        name: input.name || input.email.split('@')[0],
        ...(input.phone ? { phonenumber: input.phone } : {}),
      },
      customizations: {
        title: input.title,
        description: input.description ?? 'SavvyPro purchase',
      },
      payment_options: input.paymentOptions ?? 'card,mobilemoney,ussd,banktransfer,qr',
      meta: input.meta ?? {},
    }),
  })
  const link = body.data?.link
  if (!link) throw new Error('Flutterwave did not return a payment link')
  return { link, reference: body.data?.flutterwave_reference ?? input.txRef }
}

export interface FlutterwaveTransaction {
  id: number
  tx_ref: string
  status: string
  amount: number
  currency: string
  customer?: { email?: string; name?: string }
  payment_type?: string
}

export async function verifyTransaction(transactionId: string | number): Promise<FlutterwaveTransaction> {
  const body = await apiFetch<{ data: FlutterwaveTransaction }>(`/transactions/${encodeURIComponent(String(transactionId))}/verify`)
  return body.data
}

export async function refundTransaction(transactionId: string | number, amount?: number): Promise<{ id: string; status: string }> {
  const body = await apiFetch<{ data: { id: string; status: string } }>(`/transactions/${encodeURIComponent(String(transactionId))}/refund`, {
    method: 'POST',
    body: JSON.stringify(amount ? { amount } : {}),
  })
  const status = String(body.data.status ?? 'completed')
  // A 200 response can still report pending/failed. Do not tell the admin the
  // refund succeeded unless the gateway confirms completion.
  if (!/^(completed|successful)$/i.test(status)) {
    throw new Error(`Refund ${body.data.id} is ${status}`)
  }
  return { id: String(body.data.id), status }
}

/** Verify the webhook `verif-hash` header. Fails closed when unconfigured. */
export function verifyWebhookHash(headerValue: string | null | undefined): boolean {
  const expected = process.env.FLW_WEBHOOK_SECRET_HASH
  if (!expected) return false
  if (!headerValue) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(headerValue)
  return a.length === b.length && timingSafeEqual(a, b)
}

export const FLUTTERWAVE_WEBHOOK_HEADER = 'verif-hash'
