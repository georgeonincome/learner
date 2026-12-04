import { query } from '@/lib/turso'

/**
 * Central pricing-mode model.
 *
 * Every sellable entity (course, book, product, program, membership) is in one
 * of three modes, derived from its `prices` rows:
 *   - paid  (price_type ONE_TIME / RECURRING, amount > 0) — a fixed price
 *   - free  (price_type FREE, or amount <= 0)              — no payment
 *   - pwyp  (price_type PWYW)                              — pay what you want
 *
 * The `prices` table stays the single source of truth for checkout; this module
 * only interprets it and validates pay-what-you-want amounts.
 */
export type PricingMode = 'paid' | 'free' | 'pwyp'

export interface PricingInfo {
  mode: PricingMode
  /** Raw price_type: ONE_TIME | FREE | RECURRING | PWYW. */
  priceType: string
  /** Fixed price, or the suggested amount for pay-what-you-want. */
  amount: number
  /** Floor for pay-what-you-want (0 = any amount incl. $0). */
  minAmount: number
  currency: string
  priceId: number | null
}

export const PRICE_TYPE_TO_MODE: Record<string, PricingMode> = {
  ONE_TIME: 'paid',
  RECURRING: 'paid',
  FREE: 'free',
  PWYW: 'pwyp',
}

export function modeToPriceType(mode: PricingMode, recurring = false): string {
  if (mode === 'free') return 'FREE'
  if (mode === 'pwyp') return 'PWYW'
  return recurring ? 'RECURRING' : 'ONE_TIME'
}

export interface PriceRowLike {
  price: number | string
  price_type: string
  min_price?: number | string | null
}

/** Derive the mode from a set of price rows (used by callers that already have them). */
export function pricingModeFromRows(rows: PriceRowLike[]): PricingMode {
  if (!rows.length) return 'free'
  if (rows.some((r) => r.price_type === 'PWYW')) return 'pwyp'
  if (rows.every((r) => r.price_type === 'FREE' || Number(r.price) <= 0)) return 'free'
  return 'paid'
}

/** Load the effective pricing for an entity (default-currency row preferred). */
export async function getPricing(entityType: string, entityId: number): Promise<PricingInfo> {
  let rows: Array<{ id: number; currency: string; price: number; price_type: string; min_price: number; is_default: number }> = []
  try {
    rows = await query(
      `SELECT id, currency, price, price_type, COALESCE(min_price, 0) min_price, is_default
         FROM prices WHERE entity_type = ? AND entity_id = ? ORDER BY is_default DESC, currency`,
      [entityType, entityId],
    )
  } catch {
    rows = []
  }
  if (!rows.length) {
    return { mode: 'free', priceType: 'FREE', amount: 0, minAmount: 0, currency: 'USD', priceId: null }
  }
  const r = rows.find((x) => x.is_default) ?? rows[0]!
  const mode: PricingMode = r.price_type === 'PWYW'
    ? 'pwyp'
    : r.price_type === 'FREE' || Number(r.price) <= 0 ? 'free' : 'paid'
  return {
    mode,
    priceType: r.price_type,
    amount: Number(r.price),
    minAmount: Number(r.min_price ?? 0),
    currency: r.currency,
    priceId: r.id,
  }
}

export type PwypValidation = { ok: true; amount: number } | { ok: false; error: string }

/** Validate a pay-what-you-want amount against the allowed range. */
export function validatePwypAmount(
  requested: unknown,
  info: { minAmount: number; currency: string },
): PwypValidation {
  const amt = Number(requested)
  if (!Number.isFinite(amt) || amt < 0) return { ok: false, error: 'Enter a valid amount.' }
  const min = Number(info.minAmount ?? 0)
  if (amt < min) return { ok: false, error: `The minimum amount is ${info.currency} ${min.toFixed(2)}.` }
  if (amt > 1_000_000) return { ok: false, error: 'That amount is too large.' }
  return { ok: true, amount: Math.round(amt * 100) / 100 }
}