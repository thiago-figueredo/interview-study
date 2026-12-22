import type { Grader } from './grader'
import { buildQueue, isUnlocked, lastReviews } from './queue'
import { computeRating } from './rating'
import { localDay, nextDueDay } from './schedule'
import type { Store } from './store'
import type { Question, Review } from './types'

export class NotInQueueError extends Error {
  override name = 'NotInQueueError'

  constructor(id: string) {
    super(`Question ${id} is not in the queue. Reload the page.`)
  }
}

type Deps = {
  questions: Question[]
  store: Store
  /** Built on first use, so that a missing API key is a Grader error and not a broken page. */
  grader: () => Grader
  now?: () => Date
}

export function createStudy({ questions, store, grader, now = () => new Date() }: Deps) {
  const busy = new Set<string>()
  const queue = (reviews: Review[]) => buildQueue(questions, reviews, localDay(now()))
  const queued = (id: string, reviews: Review[]) => {
    const { due, fresh } = queue(reviews)
    return [...due, ...fresh].find((q) => q.id === id)
  }

  return {
    overview() {
      const { due, fresh } = queue(store.read())
      const topics = [...new Set(questions.map((q) => q.topic))].map((topic) => ({
        topic,
        due: due.filter((q) => q.topic === topic).length,
        new: fresh.filter((q) => q.topic === topic).length,
      }))
      return { next: due[0] ?? fresh[0], topics }
    },

    progress() {
      const reviews = store.read()
      const last = lastReviews(reviews)
      const today = localDay(now())
      return questions.map((q) => {
        const review = last.get(q.id)
        return {
          id: q.id,
          parentId: q.parentId,
          topic: q.topic,
          title: q.title,
          essential: q.essential,
          rating: review?.rating,
          nextDue: review?.nextDue,
          due: Boolean(review && review.nextDue <= today),
          locked: !review && !isUnlocked(q, reviews),
        }
      })
    },

    /** Grades an Attempt and saves the Review. Nothing is saved if the Grader fails. */
    async submit(questionId: string, attempt: string): Promise<Review> {
      const question = queued(questionId, store.read())
      if (!question || busy.has(questionId)) throw new NotInQueueError(questionId)
      busy.add(questionId)
      try {
        const { model, grade } = grader()
        const result = await grade(question, attempt)
        const rating = computeRating(question.keyPoints, result)
        const date = now()
        const day = localDay(date)
        const history = store.read().filter((r) => r.questionId === questionId)
        const review: Review = {
          questionId,
          at: date.toISOString(),
          day,
          attempt,
          result,
          rating,
          nextDue: nextDueDay(history, rating, day),
          model,
        }
        store.append(review)
        return review
      } finally {
        busy.delete(questionId)
      }
    },
  }
}
