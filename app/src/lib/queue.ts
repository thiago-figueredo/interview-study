import { Rating } from 'spaced-repetition'
import type { Question, Review } from './types'

export const NEW_PER_DAY = 3

/** A Follow-up Question unlocks after the first Rating of its parent that is not `again`. */
export const isUnlocked = (question: Question, reviews: Review[]) =>
  !question.parentId || reviews.some((r) => r.questionId === question.parentId && r.rating !== Rating.Again)

export const lastReviews = (reviews: Review[]) => new Map(reviews.map((r) => [r.questionId, r]))

/**
 * Due Questions come first, then new ones. `questions` must be in guide order, with each
 * follow-up after its parent: an unlocked follow-up then comes before the next main Question.
 */
export function buildQueue(questions: Question[], reviews: Review[], today: string) {
  const last = lastReviews(reviews)

  const due = questions
    .filter((q) => (last.get(q.id)?.nextDue ?? '9999') <= today)
    .sort((a, b) => last.get(a.id)!.nextDue.localeCompare(last.get(b.id)!.nextDue))

  const firstDay = new Map<string, string>()
  for (const r of reviews) if (!firstDay.has(r.questionId)) firstDay.set(r.questionId, r.day)
  const startedToday = [...firstDay.values()].filter((day) => day === today).length

  const fresh = questions
    .filter((q) => !last.has(q.id) && isUnlocked(q, reviews))
    .slice(0, Math.max(0, NEW_PER_DAY - startedToday))

  return { due, fresh }
}
