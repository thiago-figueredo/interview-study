import type { Rating } from 'spaced-repetition'
import type { EvalCase } from './cases'

export type Run = {
  caseId: string
  run: number
  /** Absent when the Grader gave no usable result. */
  rating?: `${Rating}`
  missing: string[]
  severities: string[]
  clear: boolean
  short: boolean
  error?: string
}

const passes = (rating: string) => rating === 'good' || rating === 'easy'
const sameList = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()

/** Compares Grader results with the labels. No model takes part. */
export function summarize(cases: EvalCase[], runs: Run[]) {
  const mismatches = { missing: 0, severities: 0, clear: 0, short: 0 }
  const crossed: string[] = []
  let exact = 0
  let total = 0

  const perCase = cases.map((c) => {
    const own = runs.filter((r) => r.caseId === c.id).sort((a, b) => a.run - b.run)
    for (const r of own) {
      total++
      if (r.rating === c.rating) exact++
      if (r.rating === undefined) continue
      if (!sameList(r.missing, c.missing)) mismatches.missing++
      if (!sameList(r.severities, c.false_statements.map((s) => s.severity))) mismatches.severities++
      if (r.clear !== c.clear) mismatches.clear++
      if (r.short !== c.short) mismatches.short++
    }
    const failed = own.length === 0 || own.some((r) => r.rating === undefined || passes(r.rating) !== passes(c.rating))
    if (failed) crossed.push(c.id)
    return { id: c.id, expected: c.rating, ratings: own.map((r) => r.rating ?? 'no result'), failed }
  })

  const passed = crossed.length === 0 && total > 0 && exact / total >= 0.9
  return { passed, exact, total, crossed, mismatches, cases: perCase }
}
