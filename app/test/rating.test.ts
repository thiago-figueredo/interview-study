import { Rating } from 'spaced-repetition'
import { describe, expect, it } from 'vitest'
import { computeRating } from '@/lib/rating'
import type { GraderResult, KeyPoint } from '@/lib/types'

const points: KeyPoint[] = [
  { id: 'a', core: true, text: 'core' },
  { id: 'b', core: false, text: 'other' },
]
const perfect: GraderResult = { present: { a: true, b: true }, falseStatements: [], clear: true, short: true }
const rate = (change: Partial<GraderResult>) => computeRating(points, { ...perfect, ...change })
const serious = { severity: 'serious' as const, text: 'x' }
const minor = { severity: 'minor' as const, text: 'y' }

describe('computeRating', () => {
  it('is again when a Core Point is missing', () => {
    expect(rate({ present: { a: false, b: true } })).toBe(Rating.Again)
  })
  it('is again for a serious False Statement, even with all Key Points', () => {
    expect(rate({ falseStatements: [minor, serious] })).toBe(Rating.Again)
  })
  it('is hard when a non-core Key Point is missing', () => {
    expect(rate({ present: { a: true, b: false } })).toBe(Rating.Hard)
  })
  it('is hard for a minor False Statement', () => {
    expect(rate({ falseStatements: [minor] })).toBe(Rating.Hard)
  })
  it('is good when complete but not Clear or not Short', () => {
    expect(rate({ clear: false })).toBe(Rating.Good)
    expect(rate({ short: false })).toBe(Rating.Good)
  })
  it('is easy when complete, Clear and Short', () => {
    expect(rate({})).toBe(Rating.Easy)
  })
  it('treats a Key Point with no verdict as missing', () => {
    expect(rate({ present: { a: true } })).toBe(Rating.Hard)
  })
})
