import { appendFileSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Review } from './types'

export type Store = { read(): Review[]; append(review: Review): void }

/** Append-only JSON Lines file: one Review per line. */
export function fileStore(file: string): Store {
  return {
    read() {
      let text: string
      try {
        text = readFileSync(/*turbopackIgnore: true*/ file, 'utf8')
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
        throw error
      }
      // A write that stopped half way leaves one bad line; it must not hide the other Reviews.
      return text.split('\n').flatMap((line, i) => {
        if (!line.trim()) return []
        try {
          return [JSON.parse(line) as Review]
        } catch {
          console.warn(`Skipped bad line ${i + 1} of ${file}`)
          return []
        }
      })
    },
    append(review) {
      mkdirSync(path.dirname(file), { recursive: true })
      let start = ''
      try {
        const text = readFileSync(/*turbopackIgnore: true*/ file, 'utf8')
        if (text && !text.endsWith('\n')) start = '\n'
      } catch {}
      appendFileSync(file, `${start}${JSON.stringify(review)}\n`)
    },
  }
}
