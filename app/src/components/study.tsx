'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { formatDay, MAX_ATTEMPT_LENGTH, type QuestionView, type ResultView } from '@/lib/view'
import { AlertIcon, ArrowIcon, CheckIcon, CrossIcon, StarIcon } from './icons'
import { Markdown } from './markdown'

const RATING_LABEL = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' }

function QuestionMeta({ question }: { question: QuestionView }) {
  return (
    <p className="meta">
      <span>Topic: {question.topic}</span>
      <span>·</span>
      <span>Question {question.id}</span>
      {question.parentId && (
        <>
          <span>·</span>
          <span>Follow-up of {question.parentId}</span>
        </>
      )}
      {question.essential && (
        <span className="essential">
          <StarIcon size={14} /> essential
        </span>
      )}
      {question.parentPrompt && <span className="parent">{question.parentPrompt}</span>}
    </p>
  )
}

export function Study({ next }: { next: QuestionView | null }) {
  const router = useRouter()
  const [attempt, setAttempt] = useState('')
  const [grading, setGrading] = useState(false)
  const [error, setError] = useState<{ title: string; message: string }>()
  // The graded Question is kept here: the server moves to the next one as soon as the Review is saved.
  const [graded, setGraded] = useState<{ question: QuestionView; view: ResultView }>()
  const [loading, startTransition] = useTransition()

  async function submit(question: QuestionView) {
    if (grading || !attempt.trim()) return
    setGrading(true)
    setError(undefined)
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, attempt }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError({ title: response.status === 409 ? 'Not saved.' : 'Grader error.', message: body.error })
        return
      }
      setGraded({ question, view: body })
      setAttempt('')
      router.refresh()
    } catch (e) {
      setError({ title: 'Grader error.', message: e instanceof Error ? e.message : String(e) })
    } finally {
      setGrading(false)
    }
  }

  if (graded) {
    const showNext = () => {
      startTransition(() => router.refresh())
      setGraded(undefined)
    }
    return <Result {...graded} onNext={showNext} />
  }

  if (loading) return <div className="empty">Loading…</div>

  if (!next) {
    return (
      <div className="empty">
        <h2>Nothing to study now</h2>
        <p>No Question is due, and today&apos;s new Questions are done. Come back tomorrow.</p>
        <Link href="/progress">See Progress</Link>
      </div>
    )
  }

  return (
    <form
      className="panes"
      onSubmit={(e) => {
        e.preventDefault()
        void submit(next)
      }}
    >
      <section className="pane">
        <QuestionMeta question={next} />
        <h2 className="prompt">{next.prompt}</h2>
      </section>
      <section className="pane attempt-pane">
        <label htmlFor="attempt" className="label">Your Attempt</label>
        <textarea
          id="attempt"
          key={next.id}
          autoFocus
          value={attempt}
          maxLength={MAX_ATTEMPT_LENGTH}
          readOnly={grading}
          placeholder="Type your answer in your own words."
          onChange={(e) => setAttempt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit()
          }}
        />
        {error && (
          <div role="alert" className="grader-error">
            <AlertIcon />
            <div>
              <strong>{error.title}</strong> {error.message}
              <br />
              Your Attempt is still here. No Review was saved.
            </div>
          </div>
        )}
        <div className="actions">
          <button type="submit" className="primary" disabled={grading || !attempt.trim()}>
            {grading ? 'Grading…' : 'Submit Attempt'}
          </button>
        </div>
      </section>
    </form>
  )
}

function Result({ question, view, onNext }: { question: QuestionView; view: ResultView; onNext: () => void }) {
  const { result, rating, keyPoints } = view
  return (
    <div className="result">
      <header className="result-header">
        <QuestionMeta question={question} />
        <h2>{question.prompt}</h2>
        <ul className="chips">
          <li className={`chip rating ${rating}`}>
            {rating === 'good' || rating === 'easy' ? <CheckIcon size={14} /> : <AlertIcon size={14} />} Rating: {RATING_LABEL[rating]} - set by the Grader
          </li>
          <li className="chip">Next Review: {formatDay(view.nextDue)}</li>
          <li className="chip">Clear: {result.clear ? 'Yes' : 'No'}</li>
          <li className="chip">Short: {result.short ? 'Yes' : 'No'}</li>
        </ul>
      </header>
      <div className="panes">
        <section className="pane">
          <h3 className="label">Your Attempt</h3>
          <p className="card attempt-text">{view.attempt}</p>

          <h3 className="label">Key Points</h3>
          <ul className="card key-points">
            {keyPoints.map((point) => {
              const present = result.present[point.id]
              return (
                <li key={point.id}>
                  <span className={present ? 'present' : 'missing'}>
                    {present ? <CheckIcon size={14} /> : <CrossIcon size={14} />} {present ? 'Present' : 'Missing'}
                  </span>
                  <span>
                    {point.core && <span className="tag">Core Point</span>}
                    {point.text}
                  </span>
                </li>
              )
            })}
          </ul>
          {keyPoints.some((p) => p.draft) && <p className="note">Draft Key Points: a person has not approved them yet.</p>}

          <h3 className="label">False Statements</h3>
          {result.falseStatements.length === 0 && <p className="note">None.</p>}
          {result.falseStatements.map((statement, i) => (
            <p key={i} className={`statement ${statement.severity}`}>
              <span className="tag">{statement.severity === 'serious' ? 'Serious' : 'Minor'}</span>
              <span>{statement.text}</span>
            </p>
          ))}
        </section>
        <section className="pane">
          <h3 className="label">Reference Answer</h3>
          <Markdown>{view.referenceAnswer}</Markdown>
          <div className="actions sticky">
            <button type="button" className="primary" autoFocus onClick={onNext}>
              Next Question <ArrowIcon />
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
