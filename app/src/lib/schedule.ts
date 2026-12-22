import { INITIAL_SM2, nextDueOffset, review, type Rating, type Sm2State } from 'spaced-repetition'

const pad = (n: number) => String(n).padStart(2, '0')

/** The local calendar day, `YYYY-MM-DD`. */
export const localDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// Day strings are compared and counted in UTC, so daylight saving time cannot change a day count.
const toUtc = (day: string) => Date.parse(`${day}T00:00:00Z`)
const DAY_MS = 86_400_000

export const addDays = (day: string, days: number) => new Date(toUtc(day) + days * DAY_MS).toISOString().slice(0, 10)

export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY_MS)

type PastReview = { rating: Rating; day: string }

/** Due day after a Review with `rating` on `today`. The SM-2 state is replayed from the history. */
export function nextDueDay(history: PastReview[], rating: Rating, today: string): string {
  let state: Sm2State = INITIAL_SM2
  let lastDay: string | undefined
  for (const step of [...history, { rating, day: today }]) {
    state = review(state, step.rating, lastDay ? daysBetween(lastDay, step.day) : undefined)
    lastDay = step.day
  }
  return addDays(today, nextDueOffset(state))
}
