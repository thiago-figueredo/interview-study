import '@fontsource-variable/public-sans'
import '@fontsource-variable/jetbrains-mono'
import './globals.css'
import type { Metadata } from 'next'
import { Sidebar } from '@/components/sidebar'
import { app, isFakeGrader } from '@/lib/server'

export const metadata: Metadata = { title: 'Interview Study' }

// Pages read the Reviews file and today's date on each request.
export const dynamic = 'force-dynamic'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Sidebar topics={app().study.overview().topics} fake={isFakeGrader} />
        <main>{children}</main>
      </body>
    </html>
  )
}
