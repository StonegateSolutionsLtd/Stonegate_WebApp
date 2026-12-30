import React from 'react'
import { wrapFieldsWithMeta } from 'tinacms'
import { htmlToText } from './htmlToText'

/**
 * A big text box for a whole article (or part of one). Pasting from Word, Google Docs or a web page keeps the
 * headings, lists, links and bold by turning them into the site's text markup (see htmlToText.ts); typing works
 * like any text box. The site turns the markup into the article's headings, paragraphs and lists.
 */
export const PasteTextField = wrapFieldsWithMeta(({ input }: { input: { value?: string; onChange: (value: string) => void } }) => {
  const ref = React.useRef<HTMLTextAreaElement>(null)

  const onPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const html = e.clipboardData.getData('text/html')
    if (!html) return // plain text: paste as is
    e.preventDefault()
    const text = htmlToText(html)
    const el = e.currentTarget
    const value = input.value ?? ''
    const start = el.selectionStart ?? value.length
    const end = el.selectionEnd ?? value.length
    const before = value.slice(0, start)
    // Separate the pasted article from text already there
    const glue = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : ''
    const next = before + glue + text + value.slice(end)
    input.onChange(next)
    requestAnimationFrame(() => {
      const pos = (before + glue + text).length
      ref.current?.setSelectionRange(pos, pos)
    })
  }

  return (
    <textarea
      ref={ref}
      value={input.value ?? ''}
      onChange={e => input.onChange(e.target.value)}
      onPaste={onPaste}
      rows={24}
      spellCheck
      style={{
        width: '100%', minHeight: '420px', padding: '12px 14px', fontSize: '14px', lineHeight: 1.6,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', border: '1px solid #e1ddec', borderRadius: '6px',
        background: '#fff', resize: 'vertical',
      }}
    />
  )
})
