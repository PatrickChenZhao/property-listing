import { describe, expect, it } from 'vitest'
import { isValidTradeMeUrl, normalizeTradeMeUrl } from './tradeMeUrl'

describe('normalizeTradeMeUrl', () => {
  it('removes query, hash, whitespace and trailing slashes', () => {
    const base = 'https://www.trademe.co.nz/a/property/residential/rent/listing/123456'
    expect(normalizeTradeMeUrl(`  ${base}/?utm_source=test#photos  `)).toBe(base)
    expect(normalizeTradeMeUrl(`${base}?ref=watchlist`)).toBe(base)
  })

  it('normalizes the hostname casing', () => {
    expect(
      normalizeTradeMeUrl('https://WWW.TRADEME.CO.NZ/a/property/listing/123/'),
    ).toBe('https://www.trademe.co.nz/a/property/listing/123')
  })
})

describe('isValidTradeMeUrl', () => {
  it('accepts Trade Me listing paths and rejects unrelated or generic URLs', () => {
    expect(isValidTradeMeUrl('https://www.trademe.co.nz/a/property/residential/rent/listing/123')).toBe(true)
    expect(isValidTradeMeUrl('https://example.com/a/property/listing/123')).toBe(false)
    expect(isValidTradeMeUrl('https://www.trademe.co.nz/')).toBe(false)
    expect(isValidTradeMeUrl('not a url')).toBe(false)
  })
})
