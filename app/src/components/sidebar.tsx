'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ProgressIcon, StudyIcon } from './icons'

type Props = { topics: { topic: string; due: number; new: number }[]; fake: boolean }

const LINKS = [
  { href: '/', label: 'Study', Icon: StudyIcon },
  { href: '/progress', label: 'Progress', Icon: ProgressIcon },
]

export function Sidebar({ topics, fake }: Props) {
  const path = usePathname()
  return (
    <aside className="sidebar">
      <h1 className="app-name">Interview Study</h1>
      <nav>
        {LINKS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="nav-link" aria-current={path === href ? 'page' : undefined}>
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>
      {topics.map((t) => (
        <div key={t.topic} className="topic-box">
          <strong>{t.topic}</strong>
          <div>
            <span>Due <b>{t.due}</b></span>
            <span>New <b>{t.new}</b></span>
          </div>
        </div>
      ))}
      {fake && <p className="fake-badge">Fake Grader: Ratings are not real.</p>}
    </aside>
  )
}
