'use client'

import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Mermaid } from './mermaid'

const components: Components = {
  pre({ node, children }) {
    const code = node?.children[0]
    if (code?.type === 'element' && String(code.properties.className).includes('language-mermaid')) {
      return <Mermaid chart={code.children.map((c) => (c.type === 'text' ? c.value : '')).join('')} />
    }
    return <pre>{children}</pre>
  },
}

export const Markdown = ({ children }: { children: string }) => (
  <div className="markdown">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  </div>
)
