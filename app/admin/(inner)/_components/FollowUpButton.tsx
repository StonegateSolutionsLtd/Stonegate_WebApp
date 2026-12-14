'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  orderId: string
  /** YYYY-MM-DD, or null when the lead is not marked for follow-up */
  current: string | null
  /** Today in Vancouver (YYYY-MM-DD), from the server, so the default date matches the reminders' clock */
  today: string
}

function shortDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
}

/** Marks a pending lead for follow-up from a date; orders@ is reminded every second day until it is confirmed, completed or cancelled */
export default function FollowUpButton({ orderId, current, today }: Props) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(current ?? today)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  async function save(value: string | null) {
    setSaving(true)
    setError('')
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ follow_up_date: value }),
    })
    setSaving(false)
    if (!res.ok) {
      setError('Could not save. Try again.')
      return
    }
    setOpen(false)
    router.refresh()
  }

  const overdue = current !== null && current < today
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => { setDate(current ?? today); setError(''); setOpen(o => !o) }}
        style={current ? {
          background: overdue ? '#FDE2C4' : '#FDF1D6', color: '#8A5A00', border: 'none', borderRadius: '20px',
          padding: '4px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
        } : {
          background: 'white', color: '#431858', border: '1.5px dashed #C9B8C2', borderRadius: '20px',
          padding: '3px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
        }}
      >
        {current ? `Follow up ${current <= today ? 'due' : shortDate(current)}` : '+ Follow up'}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 50, width: '240px',
          background: 'white', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', border: '1px solid #EBE2D6',
          padding: '14px', boxSizing: 'border-box', whiteSpace: 'normal',
        }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#2A1023', marginBottom: '6px' }}>
            Start follow-up on
          </label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', padding: '7px 9px', borderRadius: '8px', border: '1.5px solid #EBE2D6', fontSize: '13px', color: '#2A1023' }}
          />
          <p style={{ fontSize: '11.5px', color: '#958690', margin: '8px 0 12px', lineHeight: 1.4 }}>
            orders@ gets a reminder from this day, then every second day until the order is confirmed, completed or cancelled.
          </p>
          {error && <p style={{ fontSize: '12px', color: '#991B1B', margin: '0 0 8px' }}>{error}</p>}
          <div style={{ display: 'flex', gap: '8px' }}>
            {current && (
              <button
                type="button"
                disabled={saving}
                onClick={() => save(null)}
                style={{ flex: 1, padding: '7px', borderRadius: '8px', border: '1.5px solid #EBE2D6', background: 'white', color: '#991B1B', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Remove
              </button>
            )}
            <button
              type="button"
              disabled={saving || !date}
              onClick={() => save(date)}
              style={{ flex: 1, padding: '7px', borderRadius: '8px', border: 'none', background: '#431858', color: 'white', fontSize: '12.5px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
