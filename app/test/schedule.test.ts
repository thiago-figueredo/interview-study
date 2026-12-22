import { Rating } from 'spaced-repetition'
import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, localDay, nextDueDay } from '@/lib/schedule'

describe('days', () => {
  it('uses the local calendar day', () => {
    expect(localDay(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
    expect(localDay(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01')
  })
  it('adds and subtracts calendar days across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
  })
})

describe('nextDueDay', () => {
  it('gives 1 day and then 6 days for the first two passing Reviews', () => {
    expect(nextDueDay([], Rating.Good, '2026-12-22')).toBe('2026-12-23')
    expect(nextDueDay([{ rating: Rating.Good, day: '2026-12-22' }], Rating.Good, '2026-12-23')).toBe('2026-12-29')
  })
  it('grows the interval by the ease after that', () => {
    const history = [
      { rating: Rating.Good, day: '2026-12-01' },
      { rating: Rating.Good, day: '2026-12-02' },
    ]
    expect(nextDueDay(history, Rating.Good, '2026-12-08')).toBe('2026-12-23') // 6 * 2.5
  })
  it('restarts at 1 day after again', () => {
    const history = [
      { rating: Rating.Good, day: '2026-12-01' },
      { rating: Rating.Good, day: '2026-12-02' },
    ]
    expect(nextDueDay(history, Rating.Again, '2026-12-08')).toBe('2026-12-09')
  })
})
