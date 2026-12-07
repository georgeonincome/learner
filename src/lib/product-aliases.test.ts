import { describe, expect, it } from 'vitest'
import { canonicalProductId } from './product-aliases'

describe('captured product aliases', () => {
  it('maps dead captured IDs to real catalogue IDs', () => {
    expect(canonicalProductId('49803')).toBe('49802')
    expect(canonicalProductId('3230')).toBe('10317')
    expect(canonicalProductId('11773')).toBe('17996')
  })

  it('leaves real IDs untouched', () => {
    expect(canonicalProductId('49792')).toBe('49792')
    expect(canonicalProductId('')).toBe('')
    expect(canonicalProductId(undefined)).toBe('')
  })
})
