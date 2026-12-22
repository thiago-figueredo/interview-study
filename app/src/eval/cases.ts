import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Rating } from 'spaced-repetition'
import { parse } from 'yaml'
import type { FalseStatement } from '@/lib/types'

export type EvalCase = {
  id: string
  q: string
  kind: string
  attempt: string
  /** Key Point ids that the Attempt does not say. */
  missing: string[]
  false_statements: FalseStatement[]
  clear: boolean
  short: boolean
  rating: `${Rating}`
}

export const loadCases = (root: string): EvalCase[] => parse(readFileSync(path.join(root, 'evals', 'cases.yaml'), 'utf8'))
