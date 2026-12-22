import { describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/reviews/route'

const submit = vi.fn()
vi.mock('@/lib/server', () => ({ app: () => ({ study: { submit }, questions: [] }) }))

const send = (headers: Record<string, string> = {}) =>
  POST(
    new Request('http://127.0.0.1:3000/api/reviews', {
      method: 'POST',
      headers: { host: '127.0.0.1:3000', 'content-type': 'application/json', ...headers },
      body: JSON.stringify({ questionId: '#1', attempt: 'x' }),
    }),
  )

// The study instance can come from another server bundle, with its own copy of the error classes.
const fromAnotherBundle = (name: string, message: string) => Object.assign(new Error(message), { name })

describe('POST /api/reviews', () => {
  it.each([
    ['GraderError', 502],
    ['NotInQueueError', 409],
  ])('shows the message of a %s from another bundle', async (name, status) => {
    submit.mockRejectedValueOnce(fromAnotherBundle(name, 'the reason'))
    const response = await send()
    expect([response.status, await response.json()]).toEqual([status, { error: 'the reason' }])
  })

  it('refuses a request from another web site', async () => {
    submit.mockClear()
    expect((await send({ origin: 'http://evil.example' })).status).toBe(403)
    expect((await send({ host: 'evil.example' })).status).toBe(403)
    expect(submit).not.toHaveBeenCalled()
  })
})
