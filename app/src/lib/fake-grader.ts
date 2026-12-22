import { GraderError, type Grader } from './grader'

const words = (text: string) => text.toLowerCase().match(/[a-z0-9-]{4,}/g) ?? []

/**
 * A stand-in for development without API calls (`GRADER=fake`). It only compares words, so its
 * Ratings say nothing about the quality of an Attempt. `[grader error]` in an Attempt makes it fail.
 */
export const fakeGrader: Grader = {
  model: 'fake',
  async grade(question, attempt) {
    if (attempt.includes('[grader error]')) throw new GraderError('The fake Grader failed, as the Attempt asked.')
    const said = new Set(words(attempt))
    const present = question.keyPoints.map((point) => {
      const needed = words(point.text)
      return [point.id, needed.filter((word) => said.has(word)).length >= needed.length * 0.3] as const
    })
    return { present: Object.fromEntries(present), falseStatements: [], clear: true, short: words(attempt).length <= 80 }
  },
}
