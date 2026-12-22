/**
 * The eval runner. It calls the same Grader as the app.
 *
 *   npm run eval            one full run: every case 3 times
 *   npm run eval -- --rerun once, after a fix: only the failed cases of the full run, 3 times
 *
 * Each call is saved when it ends, so a run that stops continues where it stopped, and a finished
 * run is never repeated.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { loadQuestions } from '@/lib/content'
import { anthropicGrader, GraderError, MODEL } from '@/lib/grader'
import { repoRoot } from '@/lib/paths'
import { computeRating } from '@/lib/rating'
import { loadCases, type EvalCase } from './cases'
import { summarize, type Run } from './score'

const RUNS_PER_CASE = 3
const PARALLEL = 4

const root = repoRoot()
const dir = path.join(root, 'evals', 'results')
const rerun = process.argv.includes('--rerun')
const name = rerun ? 'rerun' : 'full'
const resultFile = path.join(dir, `${name}.json`)
const partialFile = path.join(dir, `${name}.partial.jsonl`)

function stop(message: string): never {
  console.error(message)
  process.exit(1)
}

async function main() {
  if (existsSync(resultFile)) stop(`${resultFile} exists. A finished run is not repeated.`)
  let cases = loadCases(root)
  if (rerun) {
    const fullFile = path.join(dir, 'full.json')
    if (!existsSync(fullFile)) stop('There is no full run yet.')
    const failed: string[] = JSON.parse(readFileSync(fullFile, 'utf8')).crossed
    cases = cases.filter((c) => failed.includes(c.id))
    if (cases.length === 0) stop('The full run has no failed case.')
  }

  const questions = new Map(loadQuestions(root).map((q) => [q.id, q]))
  const grader = anthropicGrader(5)
  mkdirSync(dir, { recursive: true })
  const runs: Run[] = existsSync(partialFile)
    ? readFileSync(partialFile, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))
    : []

  const jobs = cases.flatMap((c) =>
    Array.from({ length: RUNS_PER_CASE }, (_, i) => ({ c, run: i + 1 })).filter(
      ({ run }) => !runs.some((r) => r.caseId === c.id && r.run === run),
    ),
  )

  let calls = 0
  async function runOne({ c, run }: { c: EvalCase; run: number }) {
    const question = questions.get(c.q)!
    let outcome: Run
    calls++
    try {
      const result = await grader.grade(question, c.attempt)
      outcome = {
        caseId: c.id,
        run,
        rating: computeRating(question.keyPoints, result),
        missing: question.keyPoints.filter((p) => !result.present[p.id]).map((p) => p.id),
        severities: result.falseStatements.map((s) => s.severity),
        clear: result.clear,
        short: result.short,
      }
    } catch (error) {
      // An API error is not a Grader result: stop, and run this call again next time.
      if (!(error instanceof GraderError)) throw error
      outcome = { caseId: c.id, run, missing: [], severities: [], clear: false, short: false, error: error.message }
    }
    runs.push(outcome)
    appendFileSync(partialFile, `${JSON.stringify(outcome)}\n`)
    console.log(`${outcome.caseId} #${run}: ${outcome.rating ?? outcome.error} (expected ${c.rating})`)
  }

  let next = 0
  let failure: unknown
  async function worker() {
    while (next < jobs.length && !failure) await runOne(jobs[next++]).catch((error) => (failure ??= error))
  }
  // The first call goes alone, so that a bad key or an empty balance costs one call.
  if (jobs.length) await runOne(jobs[next++]).catch((error) => (failure = error))
  await Promise.all(Array.from({ length: PARALLEL }, worker))

  if (failure) {
    stop(`Stopped after ${calls} calls, ${runs.length} saved: ${failure instanceof Error ? failure.message : failure}
Run the same command again to continue.`)
  }

  const summary = summarize(cases, runs)
  const report = { run: name, date: new Date().toISOString(), model: MODEL, ...summary }
  writeFileSync(resultFile, `${JSON.stringify(report, null, 2)}\n`)
  rmSync(partialFile, { force: true })

  console.log(`\n${summary.passed ? 'PASS' : 'FAIL'}: ${summary.exact}/${summary.total} exact Ratings, ${summary.crossed.length} failed cases`)
  if (summary.crossed.length) console.log(`Failed: ${summary.crossed.join(', ')}`)
  console.log('Mismatches (not gating):', summary.mismatches)
  if (rerun) console.log('A re-run of failed cases does not prove that the other cases still pass.')
  console.log(`Saved ${path.relative(root, resultFile)}`)
  process.exitCode = summary.passed ? 0 : 1
}

void main().catch((error) => stop(error instanceof Error ? error.message : String(error)))
