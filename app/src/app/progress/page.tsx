import { ProgressTable } from '@/components/progress-table'
import { app } from '@/lib/server'

export const dynamic = 'force-dynamic'

export default function ProgressPage() {
  const rows = app().study.progress()
  return (
    <div className="progress">
      <h2>Progress</h2>
      <p className="total">{rows.length} Questions</p>
      <ProgressTable rows={rows} />
    </div>
  )
}
