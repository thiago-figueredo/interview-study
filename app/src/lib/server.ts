import 'server-only'
import path from 'node:path'
import { loadQuestions } from './content'
import { fakeGrader } from './fake-grader'
import { anthropicGrader, toGraderError, type Grader } from './grader'
import { repoRoot } from './paths'
import { fileStore } from './store'
import { createStudy } from './study'

export const isFakeGrader = process.env.GRADER === 'fake'

let real: Grader | undefined

function claude(): Grader {
  const grader = (real ??= anthropicGrader())
  return {
    model: grader.model,
    grade: (question, attempt) => grader.grade(question, attempt).catch((error) => Promise.reject(toGraderError(error))),
  }
}

function build() {
  const root = repoRoot()
  // Reviews from the fake Grader go to their own folder, so they cannot change the real schedule.
  const dataDir = process.env.DATA_DIR ?? path.join(/*turbopackIgnore: true*/ root, 'data', ...(isFakeGrader ? ['fake'] : []))
  const questions = loadQuestions(root)
  const study = createStudy({
    questions,
    store: fileStore(path.join(/*turbopackIgnore: true*/ dataDir, 'reviews.jsonl')),
    grader: () => (isFakeGrader ? fakeGrader : claude()),
  })
  return { questions, study }
}

// One instance for the whole server, also across reloads in development: it holds the lock on Questions in grading.
const globals = globalThis as { interviewStudy?: ReturnType<typeof build> }

export const app = () => (globals.interviewStudy ??= build())
