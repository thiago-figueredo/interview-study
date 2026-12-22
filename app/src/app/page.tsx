import { Study } from '@/components/study'
import { app } from '@/lib/server'
import { toQuestionView } from '@/lib/view'

export const dynamic = 'force-dynamic'

export default function StudyPage() {
  const { next } = app().study.overview()
  // Study stays mounted when the queue gets empty, so that the last result stays on screen.
  return <Study next={next ? toQuestionView(next) : null} />
}
