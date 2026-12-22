import { existsSync } from 'node:fs'
import path from 'node:path'

/** The repository root: the guides and `data/` are there, one level above `app/`. */
export function repoRoot(): string {
  const cwd = process.cwd()
  return existsSync(path.join(/*turbopackIgnore: true*/ cwd, 'llm-fundamentals')) ? cwd : path.dirname(cwd)
}
