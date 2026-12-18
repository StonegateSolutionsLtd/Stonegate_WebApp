'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  orderId: string
  customerEmail: string
  /** The details changed since the last confirmation: the email will say they were updated */
  updated: boolean
  /** Called after a successful send, instead of only refreshing the page */
  onSent?: () => void
  label?: string
}

/** Emails the customer their confirmed move again, after asking which address it goes to */
export default function ResendConfirmationButton({ orderId, customerEmail, updated, onSent, label = 'Resend confirmation' }: Props) {
  const [asking, setAsking] = useState(false)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const router = useRouter()

  async function send() {
    setSending(true)
    setMessage(null)
    const res = await fetch(`/api/admin/orders/${orderId}/confirmation`, { method: 'POST' })
    const data = await res.json().catch(() => ({}))
    setSending(false)
    setAsking(false)
    if (!res.ok) {
      setMessage({ ok: false, text: data.error || 'The email could not be sent. Try again.' })
      return
    }
    setMessage({ ok: true, text: `Sent to ${customerEmail}` })
    router.refresh()
    onSent?.()
  }

  const primary: React.CSSProperties = { background: '#431858', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', fontWeight: 600, cursor: sending ? 'not-allowed' : 'pointer', opacity: sending ? 0.6 : 1 }
  const secondary: React.CSSProperties = { background: 'white', color: '#431858', border: '1.5px solid #431858', borderRadius: '8px', padding: '7px 14px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }

  return (
    <div>
      {!asking ? (
        <button type="button" onClick={() => { setMessage(null); setAsking(true) }} style={secondary}>{label}</button>
      ) : (
        <div style={{ background: '#F7EFDD', borderRadius: '10px', padding: '12px 14px' }}>
          <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#2A1023', lineHeight: 1.45 }}>
            Email <strong>{customerEmail}</strong> {updated ? 'the updated move details' : 'their move confirmation again'}?
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" disabled={sending} onClick={send} style={primary}>{sending ? 'Sending…' : 'Send email'}</button>
            <button type="button" disabled={sending} onClick={() => setAsking(false)} style={{ ...secondary, borderColor: '#EBE2D6', color: '#655560' }}>Cancel</button>
          </div>
        </div>
      )}
      {message && (
        <p style={{ margin: '8px 0 0', fontSize: '12.5px', fontWeight: 600, color: message.ok ? '#065F46' : '#991B1B' }}>{message.text}</p>
      )}
    </div>
  )
}
