import { describe, expect, it } from 'vitest'
import { validatePwypAmount, pricingModeFromRows, modeToPriceType } from './pricing'

describe('pricing modes', () => {
  it('derives the mode from price rows', () => {
    expect(pricingModeFromRows([])).toBe('free')
    expect(pricingModeFromRows([{ price: 0, price_type: 'FREE' }])).toBe('free')
    expect(pricingModeFromRows([{ price: 0, price_type: 'ONE_TIME' }])).toBe('free')
    expect(pricingModeFromRows([{ price: 19.99, price_type: 'ONE_TIME' }])).toBe('paid')
    expect(pricingModeFromRows([{ price: 5, price_type: 'PWYW' }])).toBe('pwyp')
    // PWYW wins even when another row looks free.
    expect(pricingModeFromRows([{ price: 0, price_type: 'FREE' }, { price: 5, price_type: 'PWYW' }])).toBe('pwyp')
  })

  it('maps modes to price types', () => {
    expect(modeToPriceType('free')).toBe('FREE')
    expect(modeToPriceType('pwyp')).toBe('PWYW')
    expect(modeToPriceType('paid')).toBe('ONE_TIME')
    expect(modeToPriceType('paid', true)).toBe('RECURRING')
  })
})

describe('validatePwypAmount', () => {
  const info = { minAmount: 5, currency: 'USD' }

  it('rejects non-numeric and negative amounts', () => {
    expect(validatePwypAmount('abc', info).ok).toBe(false)
    expect(validatePwypAmount(-1, info).ok).toBe(false)
    expect(validatePwypAmount(Number.NaN, info).ok).toBe(false)
  })

  it('enforces the configured floor', () => {
    const below = validatePwypAmount(4.99, info)
    expect(below.ok).toBe(false)
    if (!below.ok) expect(below.error).toContain('minimum')
    expect(validatePwypAmount(5, info)).toEqual({ ok: true, amount: 5 })
    expect(validatePwypAmount(12.345, info)).toEqual({ ok: true, amount: 12.35 })
  })

  it('allows $0 when there is no floor', () => {
    expect(validatePwypAmount(0, { minAmount: 0, currency: 'USD' })).toEqual({ ok: true, amount: 0 })
  })

  it('rejects absurd amounts', () => {
    expect(validatePwypAmount(2_000_000, { minAmount: 0, currency: 'USD' }).ok).toBe(false)
  })
})