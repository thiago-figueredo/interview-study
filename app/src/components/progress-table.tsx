'use client'

import { Fragment, useState } from 'react'
import type { createStudy } from '@/lib/study'
import { formatDay } from '@/lib/view'
import { ChevronIcon, LockIcon, StarIcon } from './icons'

type Row = ReturnType<ReturnType<typeof createStudy>['progress']>[number]

const RATING_LABEL = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' }

function QuestionRow({ row }: { row: Row }) {
  return (
    <tr className={[row.parentId && 'follow-up', row.locked && 'locked'].filter(Boolean).join(' ')}>
      <td className="number">{row.id}</td>
      <td className="title">{row.title}</td>
      <td className="star">{row.essential && <StarIcon />}</td>
      <td className="mono">
        {row.locked ? (
          <span className="lock">
            <LockIcon size={13} /> Locked
          </span>
        ) : row.rating ? (
          <span className={row.rating}>{RATING_LABEL[row.rating]}</span>
        ) : (
          <span className="muted">Not yet</span>
        )}
      </td>
      <td className={row.due ? 'mono hard' : 'mono'}>
        {row.locked ? '-' : row.nextDue ? `${formatDay(row.nextDue)}${row.due ? ' (due)' : ''}` : 'New'}
      </td>
    </tr>
  )
}

export function ProgressTable({ rows }: { rows: Row[] }) {
  const [closed, setClosed] = useState<Set<string>>(new Set())
  const topics = [...new Set(rows.map((r) => r.topic))]

  const toggle = (topic: string) =>
    setClosed((now) => {
      const next = new Set(now)
      if (!next.delete(topic)) next.add(topic)
      return next
    })

  return (
    <table>
      <thead>
        <tr>
          <th>Number</th>
          <th>Title</th>
          <th>Essential</th>
          <th>Last Rating</th>
          <th>Next Review</th>
        </tr>
      </thead>
      <tbody>
        {topics.map((topic) => {
          const own = rows.filter((r) => r.topic === topic)
          const open = !closed.has(topic)
          return (
            <Fragment key={topic}>
              <tr className="topic-row">
                <td colSpan={5}>
                  <button type="button" aria-expanded={open} onClick={() => toggle(topic)}>
                    <span className="chevron">
                      <ChevronIcon />
                    </span>
                    <span className="label">Topic</span>
                    <span>{topic}</span>
                    <span className="count">{own.length} Questions</span>
                  </button>
                </td>
              </tr>
              {open && own.map((row) => <QuestionRow key={row.id} row={row} />)}
            </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}
