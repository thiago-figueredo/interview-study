import { describe, expect, it } from 'vitest'
import { loadQuestions } from '@/lib/content'
import { repoRoot } from '@/lib/paths'
import { computeRating } from '@/lib/rating'
import type { GraderResult } from '@/lib/types'
import { loadCases, type EvalCase } from '@/eval/cases'
import { summarize, type Run } from '@/eval/score'

const cases = loadCases(repoRoot())
const questions = new Map(loadQuestions(repoRoot()).map((q) => [q.id, q]))

describe('evals/cases.yaml', () => {
  it('has 40 cases: 4 for each of 10 Questions, one per Rating', () => {
    expect(cases).toHaveLength(40)
    expect(new Set(cases.map((c) => c.id)).size).toBe(40)
    expect(new Set(cases.map((c) => `${c.q} ${c.rating}`)).size).toBe(40)
  })
  it.each(cases.map((c) => [c.id, c] as const))('%s: missing ids exist and the label follows the Rating rule', (_, c) => {
    const { keyPoints } = questions.get(c.q)!
    const ids = keyPoints.map((p) => p.id)
    expect(ids).toEqual(expect.arrayContaining(c.missing))
    const labelled: GraderResult = {
      present: Object.fromEntries(ids.map((id) => [id, !c.missing.includes(id)])),
      falseStatements: c.false_statements,
      clear: c.clear,
      short: c.short,
    }
    expect(computeRating(keyPoints, labelled)).toBe(c.rating)
  })
})

describe('summarize', () => {
  const labelled = (id: string, rating: EvalCase['rating']): EvalCase => ({
    id, q: '#1', kind: 'k', attempt: '', missing: [], false_statements: [], clear: true, short: true, rating,
  })
  const run = (caseId: string, rating: Run['rating'], extra: Partial<Run> = {}): Run => ({
    caseId, run: 1, rating, missing: [], severities: [], clear: true, short: true, ...extra,
  })

  it('fails a case when one run crosses between {again, hard} and {good, easy}', () => {
    const s = summarize([labelled('x', 'hard')], [run('x', 'hard'), run('x', 'good'), run('x', 'hard')])
    expect(s.crossed).toEqual(['x'])
    expect(s.passed).toBe(false)
  })
  it('passes with no crossing and at least 90% exact Ratings', () => {
    const runs = [...Array.from({ length: 9 }, () => run('x', 'easy')), run('x', 'good')]
    expect(summarize([labelled('x', 'easy')], runs)).toMatchObject({ exact: 9, total: 10, crossed: [], passed: true })
    expect(summarize([labelled('x', 'easy')], [...runs, run('x', 'good')]).passed).toBe(false)
  })
  it('fails a case with a run that gave no result', () => {
    const s = summarize([labelled('x', 'easy')], [run('x', undefined, { error: 'refusal' })])
    expect(s).toMatchObject({ exact: 0, crossed: ['x'], passed: false })
  })
  it('counts the mismatches that do not gate', () => {
    const s = summarize([labelled('x', 'easy')], [run('x', 'easy', { missing: ['a'], severities: ['minor'], clear: false })])
    expect(s.mismatches).toEqual({ missing: 1, severities: 1, clear: 1, short: 0 })
  })
})
