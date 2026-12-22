import { app } from '@/lib/server'
import { MAX_ATTEMPT_LENGTH, type ResultView } from '@/lib/view'

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/** Stops other web sites from sending Attempts to this local server and using the API key. */
function isLocal(request: Request) {
  const host = request.headers.get('host') ?? ''
  const origin = request.headers.get('origin')
  return (
    LOCAL_HOSTS.includes(host.replace(/:\d+$/, '')) &&
    (!origin || origin === `http://${host}`) &&
    (request.headers.get('content-type') ?? '').startsWith('application/json')
  )
}

const fail = (status: number, error: string) => Response.json({ error }, { status })

export async function POST(request: Request) {
  if (!isLocal(request)) return fail(403, 'Only the local app can send Attempts.')

  const body = await request.json().catch(() => null)
  const { questionId, attempt } = body ?? {}
  if (typeof questionId !== 'string' || typeof attempt !== 'string' || !attempt.trim()) {
    return fail(400, 'Write an Attempt first.')
  }
  if (attempt.length > MAX_ATTEMPT_LENGTH) return fail(400, `The Attempt is longer than ${MAX_ATTEMPT_LENGTH} characters.`)

  try {
    const { study, questions } = app()
    const review = await study.submit(questionId, attempt)
    const question = questions.find((q) => q.id === questionId)!
    return Response.json({
      attempt: review.attempt,
      result: review.result,
      rating: review.rating,
      nextDue: review.nextDue,
      keyPoints: question.keyPoints,
      referenceAnswer: question.referenceAnswer,
    } satisfies ResultView)
  } catch (error) {
    // By name, not `instanceof`: the study instance can come from another server bundle.
    const { name, message } = error as Error
    if (name === 'NotInQueueError') return fail(409, message)
    console.error(message)
    return fail(502, name === 'GraderError' ? message : 'The Attempt could not be graded. See the server log.')
  }
}
