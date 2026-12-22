import { Rating } from 'spaced-repetition'
import type { GraderResult, KeyPoint } from './types'

/** The Rating rule. Code decides the Rating from the Grader result; see docs/adr/0001. */
export function computeRating(keyPoints: KeyPoint[], result: GraderResult): Rating {
  const missing = keyPoints.filter((point) => !result.present[point.id])
  const has = (severity: 'serious' | 'minor') => result.falseStatements.some((s) => s.severity === severity)

  if (missing.some((point) => point.core) || has('serious')) return Rating.Again
  if (missing.length > 0 || has('minor')) return Rating.Hard
  return result.clear && result.short ? Rating.Easy : Rating.Good
}
