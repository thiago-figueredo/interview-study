import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Grader } from '@/lib/grader'
import { createStudy, NotInQueueError } from '@/lib/study'
import { fileStore, type Store } from '@/lib/store'
import type { Question } from '@/lib/types'

const question = (id: string, parentId?: string): Question => ({
  id, parentId, topic: 'T', title: id, prompt: id, essential: !parentId, referenceAnswer: 'ref',
  keyPoints: [{ id: 'a', core: true, text: 'p' }],
})
const questions = [question('#1'), question('#1.1', '#1'), question('#2')]
const answering = (present: boolean): Grader => ({
  model: 'test',
  grade: async () => ({ present: { a: present }, falseStatements: [], clear: true, short: true }),
})
const failing: Grader = { model: 'test', grade: async () => { throw new Error('down') } }

let store: Store
let file: string
const now = new Date(2026, 11, 22, 12)
const study = (grader: Grader) => createStudy({ questions, store, grader: () => grader, now: () => now })

beforeEach(() => {
  file = path.join(mkdtempSync(path.join(tmpdir(), 'study-')), 'data', 'reviews.jsonl')
  store = fileStore(file)
})

describe('submit', () => {
  it('saves the Review with the Attempt, result, Rating and next due day', async () => {
    const review = await study(answering(true)).submit('#1', 'my answer')
    expect(review).toMatchObject({ questionId: '#1', attempt: 'my answer', rating: 'easy', nextDue: '2026-12-23', day: '2026-12-22' })
    expect(JSON.parse(readFileSync(file, 'utf8').trim())).toEqual(review)
  })
  it('saves nothing when the Grader fails', async () => {
    await expect(study(failing).submit('#1', 'x')).rejects.toThrow('down')
    expect(store.read()).toEqual([])
  })
  it('rejects a Question that is locked or already done today', async () => {
    const app = study(answering(true))
    await expect(app.submit('#1.1', 'x')).rejects.toBeInstanceOf(NotInQueueError)
    await app.submit('#1', 'x')
    await expect(app.submit('#1', 'x')).rejects.toBeInstanceOf(NotInQueueError)
  })
  it('saves only one Review when the same Question is sent twice at once', async () => {
    const app = study(answering(true))
    await Promise.allSettled([app.submit('#1', 'x'), app.submit('#1', 'x')])
    expect(store.read()).toHaveLength(1)
  })
})

describe('overview and progress', () => {
  it('gives the next Question and the counts per Topic', async () => {
    const app = study(answering(true))
    expect(app.overview()).toMatchObject({ next: { id: '#1' }, topics: [{ topic: 'T', due: 0, new: 2 }] })
    await app.submit('#1', 'x')
    expect(app.overview().next?.id).toBe('#1.1')
  })
  it('gives last Rating, next due day and locked state for every Question', async () => {
    const app = study(answering(false))
    await app.submit('#1', 'x')
    expect(app.progress().map((r) => [r.id, r.rating, r.nextDue, r.locked])).toEqual([
      ['#1', 'again', '2026-12-23', false],
      ['#1.1', undefined, undefined, true],
      ['#2', undefined, undefined, false],
    ])
  })
})
