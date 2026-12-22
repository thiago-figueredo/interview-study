import type { Rating } from 'spaced-repetition'
import type { GraderResult, KeyPoint, Question } from './types'

/** What the browser gets before an Attempt: no Reference Answer and no Key Points. */
export type QuestionView = Pick<Question, 'id' | 'parentId' | 'parentPrompt' | 'topic' | 'prompt' | 'essential'>

export type ResultView = {
  attempt: string
  result: GraderResult
  rating: `${Rating}`
  nextDue: string
  keyPoints: KeyPoint[]
  referenceAnswer: string
}

export const toQuestionView = ({ id, parentId, parentPrompt, topic, prompt, essential }: Question): QuestionView => ({
  id, parentId, parentPrompt, topic, prompt, essential,
})

export const MAX_ATTEMPT_LENGTH = 10_000

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** `2026-12-22` → `22 Dec 2026`. */
export function formatDay(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return `${date} ${MONTHS[month - 1]} ${year}`
}
