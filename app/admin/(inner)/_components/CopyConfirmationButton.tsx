'use client'
import { useState } from 'react'
import {
  CREW_RATES, TRUCK_SIZES, confirmationDefaults, confirmationText,
  type ConfirmationFields, type ConfirmationOrder,
} from '@/lib/move-confirmation'

/** Opens the customer's move confirmation, with the crew and pricing lines adjustable, ready to copy */
export default function CopyConfirmationButton({ order, fullWidth = false }: { order: ConfirmationOrder; fullWidth?: boolean }) {
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState<ConfirmationFields>(() => confirmationDefaults(order))
  const [copied, setCopied] = useState(false)
  const text = confirmationText(order, fields)

  function set<K extends keyof ConfirmationFields>(key: K, value: ConfirmationFields[K]) {
    setFields(f => ({ ...f, [key]: value }))
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const inp: React.CSSProperties = {
    width: '100%', padding: '8px 10px', border: '1.5px solid #EBE2D6', borderRadius: '8px',
    fontSize: '13.5px', outline: 'none', boxSizing: 'border-box', background: 'white',
  }
  const lbl: React.CSSProperties = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#655560', marginBottom: '4px' }

  return (
    <>
      <button type="button" onClick={() => { setFields(confirmationDefaults(order)); setOpen(true) }}
        style={{ background: 'white', color: '#431858', border: '1.5px solid #431858', borderRadius: '8px', padding: '7px 14px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box', width: fullWidth ? '100%' : undefined }}
      >
        📋 Copy Confirmation
      </button>

      {open && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 16px', overflowY: 'auto' }}
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '560px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', textAlign: 'left' }}>
            <div style={{ background: '#431858', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'white', fontWeight: 700, fontSize: '15px' }}>Move Confirmation: {order.customer_name}</span>
              <button onClick={() => setOpen(false)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: '20px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={lbl}>Movers</label>
                  <select style={inp} value={fields.movers} onChange={e => setFields(f => ({ ...f, movers: e.target.value, rate: String(CREW_RATES[e.target.value]) }))}>
                    {Object.entries(CREW_RATES).map(([n, rate]) => <option key={n} value={n}>{n} movers (${rate}/hr)</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Rate ($/hr)</label>
                  <input style={inp} inputMode="decimal" value={fields.rate} onChange={e => set('rate', e.target.value)} />
                </div>
                <div>
                  <label style={lbl}>Truck</label>
                  <select style={inp} value={fields.truck} onChange={e => set('truck', e.target.value)}>
                    {TRUCK_SIZES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Travel fee ($)</label>
                  <input style={inp} value={fields.travelFee} onChange={e => set('travelFee', e.target.value)} placeholder="Not calculated" />
                </div>
                <div>
                  <label style={lbl}>Duration (hours)</label>
                  <input style={inp} value={fields.duration} onChange={e => set('duration', e.target.value)} placeholder="3-4" />
                </div>
                <div>
                  <label style={lbl}>Minimum (hours)</label>
                  <input style={inp} inputMode="decimal" value={fields.minimumHours} onChange={e => set('minimumHours', e.target.value)} />
                </div>
              </div>
              <p style={{ fontSize: '11.5px', color: '#958690', margin: '0 0 12px' }}>
                The travel fee is the one calculated for the order. Changes here only affect this copy; an empty field leaves its line out.
              </p>

              <pre style={{ margin: 0, padding: '12px 14px', background: '#FBF7F0', border: '1px solid #EBE2D6', borderRadius: '8px', fontSize: '13px', lineHeight: 1.5, whiteSpace: 'pre-wrap', fontFamily: 'inherit', color: '#2A1023', maxHeight: '46vh', overflowY: 'auto' }}>{text}</pre>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
                <button type="button" onClick={() => setOpen(false)}
                  style={{ padding: '10px 20px', border: '1.5px solid #EBE2D6', borderRadius: '8px', background: 'white', color: '#655560', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >Close</button>
                <button type="button" onClick={copy}
                  style={{ padding: '10px 24px', background: '#431858', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                >{copied ? 'Copied' : 'Copy Message'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
