import { Rating } from 'spaced-repetition'
import { describe, expect, it } from 'vitest'
import { buildQueue, isUnlocked } from '@/lib/queue'
import type { Question, Review } from '@/lib/types'

const question = (id: string, parentId?: string): Question => ({
  id, parentId, topic: 'T', title: id, prompt: id, essential: false, referenceAnswer: '', keyPoints: [],
})
// Guide order.
const questions = [question('#1'), question('#1.1', '#1'), question('#1.2', '#1'), question('#2'), question('#3'), question('#4'), question('#5')]
const review = (questionId: string, rating: Rating, day: string, nextDue: string): Review => ({
  questionId, rating, day, nextDue, at: `${day}T10:00:00Z`, attempt: '', model: 'test',
  result: { present: {}, falseStatements: [], clear: true, short: true },
})
const ids = (reviews: Review[], today = '2026-12-22') => {
  const q = buildQueue(questions, reviews, today)
  return { due: q.due.map((x) => x.id), fresh: q.fresh.map((x) => x.id) }
}

describe('buildQueue', () => {
  it('gives 3 new main Questions in guide order while follow-ups are locked', () => {
    expect(ids([])).toEqual({ due: [], fresh: ['#1', '#2', '#3'] })
  })
  it('puts unlocked follow-ups before the next main Question, inside the limit of 3', () => {
    expect(ids([review('#1', Rating.Hard, '2026-12-22', '2026-12-23')])).toEqual({ due: [], fresh: ['#1.1', '#1.2'] })
  })
  it('keeps follow-ups locked after an again Rating', () => {
    expect(ids([review('#1', Rating.Again, '2026-12-22', '2026-12-23')]).fresh).toEqual(['#2', '#3'])
  })
  it('gives 3 new Questions again on the next day', () => {
    const reviews = ['#1', '#2', '#3'].map((id) => review(id, Rating.Again, '2026-12-21', '2026-12-30'))
    expect(ids(reviews).fresh).toEqual(['#4', '#5'])
  })
  it('lists due Questions by due day, then guide order, and skips later ones', () => {
    const reviews = [
      review('#3', Rating.Again, '2026-12-20', '2026-12-21'),
      review('#4', Rating.Again, '2026-12-21', '2026-12-22'),
      review('#2', Rating.Again, '2026-12-21', '2026-12-22'),
      review('#5', Rating.Good, '2026-12-21', '2026-12-27'),
    ]
    expect(ids(reviews).due).toEqual(['#3', '#2', '#4'])
  })
  it('uses the last Review of a Question', () => {
    const reviews = [
      review('#2', Rating.Again, '2026-12-20', '2026-12-21'),
      review('#2', Rating.Good, '2026-12-21', '2026-12-27'),
    ]
    expect(ids(reviews).due).toEqual([])
  })
})

describe('isUnlocked', () => {
  it('stays unlocked after one non-again Rating of the parent, even if a later one is again', () => {
    const reviews = [
      review('#1', Rating.Good, '2026-12-20', '2026-12-21'),
      review('#1', Rating.Again, '2026-12-21', '2026-12-22'),
    ]
    expect(isUnlocked(questions[1], reviews)).toBe(true)
  })
})
