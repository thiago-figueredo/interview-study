import { readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import type { KeyPoint, Question } from './types'

/** Each study guide belongs to one Topic. Add a guide here to add a Topic. */
const GUIDES = [{ dir: 'llm-fundamentals', topic: 'AI Engineering' }]

/** Splits Markdown at the lines that match `heading`; returns each match with the text below it. */
function sections(markdown: string, heading: RegExp) {
  const found: { match: RegExpMatchArray; body: string[] }[] = []
  let fenced = false
  let open = false
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced
    const match = fenced ? null : line.match(heading)
    if (match) {
      found.push({ match, body: [] })
      open = true
    } else if (!fenced && /^(##? |---$)/.test(line)) open = false
    else if (open) found.at(-1)!.body.push(line)
  }
  return found.map(({ match, body }) => ({ match, body: body.join('\n').trim() }))
}

function loadGuide(root: string, { dir, topic }: (typeof GUIDES)[number]): Question[] {
  const read = (file: string) => readFileSync(path.join(/*turbopackIgnore: true*/ root, dir, file), 'utf8').replaceAll('\r\n', '\n')
  const guide = read('questions.md')
  const keyPoints: Record<string, KeyPoint[]> = parse(read('key-points.yaml'))
  const followUps = new Map(sections(read('follow-ups.md'), /^## (#\d+\.\d+) /).map((s) => [s.match[1], s.body]))
  // The table of contents gives the short titles.
  const titles = new Map([...guide.matchAll(/^- \[.\] (?:⭐ )?\d+\. (.+) \((#\d+)\)$/gm)].map((m) => [m[2], m[1]]))

  const question = (q: Omit<Question, 'topic' | 'keyPoints'>): Question => {
    const points = keyPoints[q.id]
    if (!points?.length) throw new Error(`${q.id} has no Key Points`)
    return { ...q, topic, keyPoints: points }
  }

  return sections(guide, /^### (⭐ )?\d+\. (.+) \((#\d+)\)$/).flatMap(({ match, body }) => {
    const [, star, prompt, id] = match
    const [referenceAnswer, followUpLine = ''] = body.split('**Follow-ups:**')
    const essential = Boolean(star)
    const prompts = followUpLine.match(/[^?]+\?/g)?.map((p) => p.trim()) ?? []

    return [
      question({ id, title: titles.get(id) ?? prompt, prompt, essential, referenceAnswer: referenceAnswer.trim() }),
      ...prompts.map((text, i) => {
        const followUpId = `${id}.${i + 1}`
        const answer = followUps.get(followUpId)
        if (!answer) throw new Error(`${followUpId} has no Reference Answer`)
        return question({ id: followUpId, parentId: id, parentPrompt: prompt, title: text, prompt: text, essential: false, referenceAnswer: answer })
      }),
    ]
  })
}

/** All Questions in guide order (essential first), each follow-up after its parent. */
export const loadQuestions = (root: string): Question[] => GUIDES.flatMap((guide) => loadGuide(root, guide))
