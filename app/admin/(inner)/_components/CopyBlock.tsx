'use client'
import { useState } from 'react'

/** A message ready to send: open it in WhatsApp (pick the chat there) or copy it */
export default function CopyBlock({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: '#655560' }}>{title}</span>
        <span style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
            style={{ padding: '5px 12px', border: '1.5px solid #25D366', borderRadius: '8px', background: 'white', color: '#128C7E', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}
          >WhatsApp</a>
          <button type="button" onClick={copy}
            style={{ padding: '5px 12px', border: '1.5px solid #431858', borderRadius: '8px', background: copied ? '#431858' : 'white', color: copied ? 'white' : '#431858', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >{copied ? 'Copied' : 'Copy'}</button>
        </span>
      </div>
      <pre style={{ margin: 0, padding: '10px 12px', background: '#FBF7F0', border: '1px solid #EBE2D6', borderRadius: '8px', fontSize: '12.5px', lineHeight: 1.5, whiteSpace: 'pre-wrap', fontFamily: 'inherit', color: '#2A1023' }}>{text}</pre>
    </div>
  )
}
