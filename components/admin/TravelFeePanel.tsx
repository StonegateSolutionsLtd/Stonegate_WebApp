'use client'

import { useState } from 'react'
import { DEFAULT_START, DEPOT, isManualTravelFee, type TravelEstimate } from '@/lib/travel-fee-info'

const clock = (departAt: string) =>
  new Date(`1970-01-01T${departAt.slice(-5)}`).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit', hour12: true })
const duration = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`)

/**
 * The truck's drive from the parking spot to the pickup and back from the drop-off, as time and money.
 * Shows the estimate saved with the order and recalculates it with a start time and the job hours.
 * The fee can also be set by hand; recalculating keeps a hand-set fee until "Use calculated fee".
 */
export default function TravelFeePanel({ orderId, initial, initialFee, initialStart, jobHours, onEstimate, onFee }: {
  orderId: string
  initial: TravelEstimate | null
  /** The order's travel fee (orders.travel_fee): the calculated one, or one set by hand */
  initialFee: number | string | null
  /** The order's start time, if it has one */
  initialStart?: string | null
  jobHours: number
  /** Called with the new estimate after a recalculation */
  onEstimate?: (estimate: TravelEstimate) => void
  /** Called with the fee that will be charged whenever it changes */
  onFee?: (fee: number | null) => void
}) {
  const [travel, setTravel] = useState<TravelEstimate | null>(initial)
  const [fee, setFeeState] = useState<number | null>(initialFee == null ? null : Number(initialFee))
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const manual = isManualTravelFee(fee, travel)

  function setFee(value: number | null) {
    setFeeState(value)
    onFee?.(value)
  }

  async function saveFee(value: number | null) {
    setError('')
    setBusy(true)
    const res = await fetch(`/api/admin/orders/${orderId}/travel`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fee: value }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) { setError(data.error ?? 'Could not save. Try again.'); return }
    setFee(data.fee ?? null)
    setEditing(false)
  }
  const [start, onStart] = useState((initialStart ?? initial?.startTime ?? DEFAULT_START).slice(0, 5))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onRecalc() {
    setError('')
    setBusy(true)
    const res = await fetch(`/api/admin/orders/${orderId}/travel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startTime: start, jobHours }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.estimate) { setTravel(data.estimate); onEstimate?.(data.estimate); setFee(data.fee ?? data.estimate.fee) }
    else setError(data.error ?? 'Could not calculate. Try again.')
    setBusy(false)
  }

  const label: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px' }
  const line: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '13px', color: '#2A1023', marginBottom: '6px' }
  const muted: React.CSSProperties = { color: '#958690', fontSize: '12px' }
  return (
    <div style={{ marginTop: '20px', padding: '16px', background: '#F7EFDD', border: '1px solid #EBE2D6', borderRadius: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <div style={label}>TRAVEL FEE</div>
        <div style={muted}>From {DEPOT.label}</div>
      </div>

      {travel ? (
        <>
          <div style={line}>
            <span>To pickup <span style={muted}>· leaves {clock(travel.out.departAt)} · {travel.out.km} km</span></span>
            <strong>{duration(travel.out.minutes)}</strong>
          </div>
          <div style={line}>
            <span>Back from drop-off <span style={muted}>· leaves {clock(travel.back.departAt)} · {travel.back.km} km</span></span>
            <strong>{duration(travel.back.minutes)}</strong>
          </div>
          <div style={{ ...line, borderTop: '1px solid #EBE2D6', paddingTop: '8px', marginTop: '4px', fontSize: '14px', fontWeight: 700, color: manual ? '#958690' : '#431858', textDecoration: manual ? 'line-through' : 'none' }}>
            <span>{duration(travel.totalMinutes)} × ${travel.rate}/hr</span>
            <span>${travel.fee.toFixed(0)}</span>
          </div>
          <div style={{ ...muted, marginTop: '8px', lineHeight: 1.5 }}>
            Pickup matched as: {travel.pickupMatch}<br />
            Drop-off matched as: {travel.dropoffMatch}<br />
            Based on a {clock(`T${travel.startTime}`)} start and {travel.jobHours} h of work, with typical traffic for that day and time.
          </div>
        </>
      ) : (
        <div style={{ ...muted, marginBottom: '8px' }}>Not calculated yet.</div>
      )}

      {manual && fee != null && (
        <div style={{ ...line, marginTop: '10px', padding: '8px 10px', background: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: 700, color: '#431858' }}>
          <span>Travel fee, set by hand</span>
          <span>${fee.toFixed(fee % 1 ? 2 : 0)}</span>
        </div>
      )}

      {editing ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '12px', color: '#655560', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Travel fee $
            <input type="number" min="0" step="1" autoFocus value={draft} onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (draft !== '') saveFee(Number(draft)) } }}
              style={{ width: '90px', padding: '6px 8px', border: '1.5px solid #EBE2D6', borderRadius: '8px', fontSize: '13px' }} />
          </label>
          <button type="button" disabled={busy || draft === ''} onClick={() => saveFee(Number(draft))}
            style={{ padding: '7px 12px', background: '#431858', color: 'white', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: busy ? 'wait' : 'pointer' }}>
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)}
            style={{ padding: '6px 12px', background: 'white', color: '#655560', border: '1.5px solid #EBE2D6', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '14px', marginTop: '10px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => { setDraft(fee != null ? String(fee) : ''); setEditing(true) }}
            style={{ background: 'none', border: 'none', padding: 0, color: '#431858', fontSize: '12px', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>
            {manual ? 'Change amount' : 'Set fee manually'}
          </button>
          {manual && (
            <button type="button" disabled={busy} onClick={() => saveFee(null)}
              style={{ background: 'none', border: 'none', padding: 0, color: '#655560', fontSize: '12px', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>
              {travel ? `Use calculated fee ($${travel.fee.toFixed(0)})` : 'Remove manual fee'}
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
        <label style={{ fontSize: '12px', color: '#655560', display: 'flex', alignItems: 'center', gap: '6px' }}>
          Start
          <input type="time" value={start} onChange={e => onStart(e.target.value)}
            style={{ padding: '6px 8px', border: '1.5px solid #EBE2D6', borderRadius: '8px', fontSize: '13px' }} />
        </label>
        <span style={{ fontSize: '12px', color: '#655560' }}>· {jobHours} h of work</span>
        <button type="button" onClick={onRecalc} disabled={busy}
          style={{ marginLeft: 'auto', padding: '7px 12px', background: '#431858', color: 'white', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: busy ? 'wait' : 'pointer' }}>
          {busy ? 'Calculating…' : 'Recalculate'}
        </button>
      </div>
      <div style={{ ...muted, marginTop: '6px' }}>Hours come from Estimated Hours; change it there and recalculate.</div>
      {error && <p style={{ color: '#ef4444', fontSize: '12px', margin: '8px 0 0' }}>{error}</p>}
    </div>
  )
}

