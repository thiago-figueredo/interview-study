import type { Rating } from 'spaced-repetition'

export type KeyPoint = { id: string; core: boolean; text: string; draft?: boolean }

export type Question = {
  /** Original number: `#17`, or `#17.1` for a Follow-up Question. */
  id: string
  parentId?: string
  /** A follow-up can make no sense without its parent's prompt. */
  parentPrompt?: string
  topic: string
  title: string
  prompt: string
  essential: boolean
  referenceAnswer: string
  keyPoints: KeyPoint[]
}

export type FalseStatement = { severity: 'serious' | 'minor'; text: string }

export type GraderResult = {
  /** Key Point id → the Attempt says it. */
  present: Record<string, boolean>
  falseStatements: FalseStatement[]
  clear: boolean
  short: boolean
}

export type Review = {
  questionId: string
  at: string
  /** Local calendar day of the Review, `YYYY-MM-DD`. */
  day: string
  attempt: string
  result: GraderResult
  rating: Rating
  nextDue: string
  model: string
}
