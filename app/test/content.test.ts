import { describe, expect, it } from 'vitest'
import { loadQuestions } from '@/lib/content'
import { repoRoot } from '@/lib/paths'

const questions = loadQuestions(repoRoot())
const byId = new Map(questions.map((q) => [q.id, q]))

describe('loadQuestions', () => {
  it('has 22 main Questions, 16 essential, and 41 follow-ups', () => {
    const main = questions.filter((q) => !q.parentId)
    expect(main).toHaveLength(22)
    expect(main.filter((q) => q.essential)).toHaveLength(16)
    expect(questions.filter((q) => q.parentId)).toHaveLength(41)
  })
  it('keeps guide order, with follow-ups after their parent', () => {
    expect(questions.slice(0, 4).map((q) => q.id)).toEqual(['#17', '#17.1', '#17.2', '#52'])
  })
  it('reads title, prompt and Reference Answer', () => {
    const q = byId.get('#17')!
    expect(q.title).toBe('In-context learning vs. fine-tuning')
    expect(q.prompt).toBe('What is in-context learning, and how do you decide between it and fine-tuning?')
    expect(q.referenceAnswer).toContain('```mermaid')
    expect(q.referenceAnswer).not.toContain('Follow-ups')
    expect(byId.get('#16')!.referenceAnswer).not.toContain('## ')
    expect(byId.get('#17.1')!.prompt).toBe('How would you choose few-shot examples?')
    expect(byId.get('#17.1')!.referenceAnswer).toContain('varied')
    expect(byId.get('#17.1')!.topic).toBe('AI Engineering')
  })
  it('gives every Question Key Points with a Core Point and unique ids', () => {
    for (const q of questions) {
      expect(q.keyPoints.some((p) => p.core), q.id).toBe(true)
      expect(new Set(q.keyPoints.map((p) => p.id)).size, q.id).toBe(q.keyPoints.length)
    }
  })
  it('marks only the drafted Key Points as draft', () => {
    expect(questions.filter((q) => q.keyPoints.every((p) => !p.draft))).toHaveLength(10)
    expect(questions.filter((q) => q.keyPoints.every((p) => p.draft))).toHaveLength(53)
  })
})
