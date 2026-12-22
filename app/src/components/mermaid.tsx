'use client'

import { useEffect, useId, useState } from 'react'

export function Mermaid({ chart }: { chart: string }) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [svg, setSvg] = useState<string>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let stale = false
    // Loaded here: Mermaid is large and needs the browser.
    void import('mermaid').then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: {
          darkMode: true,
          background: '#16190c',
          primaryColor: '#1e2210',
          primaryTextColor: '#ffffff',
          primaryBorderColor: '#676960',
          lineColor: '#8f9188',
          edgeLabelBackground: '#16190c',
          fontFamily: "'Public Sans Variable', sans-serif",
          fontSize: '13px',
        },
      })
      try {
        const rendered = await mermaid.render(id, chart)
        if (!stale) setSvg(rendered.svg)
      } catch {
        if (!stale) setFailed(true)
      }
    })
    return () => {
      stale = true
    }
  }, [chart, id])

  if (failed) return <pre>{chart}</pre>
  if (!svg) return <div className="diagram">Drawing the diagram…</div>
  return <div className="diagram" dangerouslySetInnerHTML={{ __html: svg }} />
}
