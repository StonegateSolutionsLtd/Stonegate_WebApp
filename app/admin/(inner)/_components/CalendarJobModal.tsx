'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { CalendarJob, CalendarJobType, LeadSource } from '@/lib/types'
import LeadSourcePicker from './LeadSourcePicker'
import { DEFAULT_DURATION_MIN, DURATION_OPTIONS_MIN, UNSCHEDULED_JOB_BLOCK_MIN, formatDuration } from '@/lib/scheduling'

const SIZES = [
  { value: '', label: 'Not set' },
  { value: 'studio', label: 'Studio' },
  { value: '1br', label: '1 Bedroom' },
  { value: '2br', label: '2 Bedrooms' },
  { value: '3br', label: '3 Bedrooms' },
  { value: '4br+', label: '4+ Bedrooms' },
]

const TIMES = Array.from({ length: 33 }, (_, i) => {
  const totalMins = 6 * 60 + i * 30
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  const label = `${h > 12 ? h - 12 : h}:${m === 0 ? '00' : m} ${h >= 12 ? 'PM' : 'AM'}`
  const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  return { value, label }
})

const JOB_TYPES: { value: CalendarJobType; label: string; icon: string }[] = [
  { value: 'moving', label: 'Moving', icon: '🚛' },
  { value: 'junk_removal', label: 'Junk Removal', icon: '🗑️' },
]

interface FormState {
  jobType: CalendarJobType
  eventDate: string
  eventTime: string
  durationMinutes: string
  isSubcontract: boolean
  companyName: string
  pickupAddress: string
  dropoffAddress: string
  customerPhone: string
  customerNotes: string
  size: string
  customerName: string
  notes: string
  leadSource: LeadSource | ''
  amountPaid: string
}

function emptyForm(defaultDate?: string): FormState {
  return {
    jobType: 'moving',
    eventDate: defaultDate || '',
    eventTime: '',
    durationMinutes: '',
    isSubcontract: false,
    companyName: '',
    pickupAddress: '',
    dropoffAddress: '',
    customerPhone: '',
    customerNotes: '',
    size: '',
    customerName: '',
    notes: '',
    leadSource: '',
    amountPaid: '',
  }
}

function formFromJob(job: CalendarJob): FormState {
  return {
    jobType: job.job_type,
    eventDate: job.event_date,
    // Postgres returns TIME columns as "HH:MM:SS"; the dropdown's values are "HH:MM".
    eventTime: job.event_time ? job.event_time.slice(0, 5) : '',
    durationMinutes: job.duration_minutes != null ? String(job.duration_minutes) : '',
    isSubcontract: job.is_subcontract,
    companyName: job.company_name ?? '',
    pickupAddress: job.pickup_address ?? '',
    dropoffAddress: job.dropoff_address ?? '',
    customerPhone: job.customer_phone ?? '',
    customerNotes: job.customer_notes ?? '',
    size: job.size ?? '',
    customerName: job.customer_name ?? '',
    notes: job.notes ?? '',
    leadSource: job.lead_source ?? '',
    // NUMERIC columns can come back as strings from PostgREST
    amountPaid: job.amount_paid != null ? String(Number(job.amount_paid)) : '',
  }
}

interface Props {
  open: boolean
  job?: CalendarJob | null
  defaultDate?: string
  onClose: () => void
  onSaved: () => void
}

export default function CalendarJobModal({ open, job, defaultDate, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() => (job ? formFromJob(job) : emptyForm(defaultDate)))
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  if (!open) return null

  function set<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.eventDate) { setError('Select a date'); return }
    if (form.amountPaid && !(Number(form.amountPaid) >= 0)) { setError('Enter a valid amount paid'); return }
    setSaving(true)
    setError('')

    const payload = {
      job_type: form.jobType,
      event_date: form.eventDate,
      event_time: form.eventTime || null,
      duration_minutes: form.durationMinutes || null,
      is_subcontract: form.isSubcontract,
      company_name: form.isSubcontract ? form.companyName : '',
      pickup_address: form.pickupAddress,
      dropoff_address: form.jobType === 'moving' ? form.dropoffAddress : '',
      customer_phone: form.customerPhone,
      customer_notes: form.customerNotes,
      size: form.jobType === 'moving' ? form.size : '',
      customer_name: form.customerName,
      notes: form.notes,
      lead_source: form.leadSource,
      amount_paid: form.amountPaid,
    }

    const res = job
      ? await fetch(`/api/admin/calendar/${job.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/admin/calendar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

    if (!res.ok) {
      setSaving(false)
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Failed to save. Try again.')
      return
    }

    setSaving(false)
    onSaved()
    onClose()
  }

  async function handleDelete() {
    if (!job) return
    if (!confirm('Remove this job from the calendar?')) return
    setDeleting(true)
    const res = await fetch(`/api/admin/calendar/${job.id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      onSaved()
      onClose()
    } else {
      alert('Failed to delete. Try again.')
    }
  }

  const inp: React.CSSProperties = {
    width: '100%', padding: '9px 12px', border: '1.5px solid #EBE2D6',
    borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
    background: 'white',
  }
  const lbl: React.CSSProperties = {
    display: 'block', fontSize: '12px', fontWeight: 600, color: '#655560', marginBottom: '4px',
  }
  const row: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 16px', overflowY: 'auto' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '560px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ background: '#431858', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'white', fontWeight: 700, fontSize: '15px' }}>{job ? 'Edit Calendar Job' : 'Add to Calendar'}</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: '20px', cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Job Type *</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {JOB_TYPES.map(t => (
                <button key={t.value} type="button"
                  onClick={() => set('jobType', t.value)}
                  style={{ flex: 1, padding: '9px', border: '1.5px solid', borderColor: form.jobType === t.value ? '#431858' : '#EBE2D6', borderRadius: '8px', background: form.jobType === t.value ? '#431858' : 'white', color: form.jobType === t.value ? 'white' : '#655560', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}
                >{t.icon} {t.label}</button>
              ))}
            </div>
          </div>

          <div style={{ ...row, marginBottom: '16px' }}>
            <div>
              <label style={lbl}>Date *</label>
              <input style={inp} type="date" required value={form.eventDate} onChange={e => set('eventDate', e.target.value)} />
            </div>
            <div>
              <label style={lbl}>Time</label>
              <select style={inp} value={form.eventTime} onChange={e => set('eventTime', e.target.value)}>
                <option value="">Not set</option>
                {TIMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Duration</label>
            <select style={inp} value={form.durationMinutes} onChange={e => set('durationMinutes', e.target.value)}>
              <option value="">
                Default ({formatDuration(form.eventTime ? DEFAULT_DURATION_MIN[form.jobType] : UNSCHEDULED_JOB_BLOCK_MIN)})
              </option>
              {DURATION_OPTIONS_MIN.map(m => (
                <option key={m} value={String(m)}>{formatDuration(m)}</option>
              ))}
            </select>
            <p style={{ fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }}>
              {form.eventTime
                ? 'Blocks this window from the public booking form.'
                : `With no time set, this blocks ${formatDuration(form.durationMinutes ? Number(form.durationMinutes) : UNSCHEDULED_JOB_BLOCK_MIN)} starting at opening, not the whole day.`}
            </p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Subcontracting Job?</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: form.isSubcontract ? '10px' : 0 }}>
              {[true, false].map(v => (
                <button key={String(v)} type="button"
                  onClick={() => set('isSubcontract', v)}
                  style={{ flex: 1, padding: '8px', border: '1.5px solid', borderColor: form.isSubcontract === v ? '#431858' : '#EBE2D6', borderRadius: '8px', background: form.isSubcontract === v ? '#431858' : 'white', color: form.isSubcontract === v ? 'white' : '#655560', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                >{v ? 'Yes' : 'No'}</button>
              ))}
            </div>
            {form.isSubcontract && (
              <input style={inp} value={form.companyName} onChange={e => set('companyName', e.target.value)} placeholder="Company we're subcontracting for" />
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Pickup Address</label>
            <input style={inp} value={form.pickupAddress} onChange={e => set('pickupAddress', e.target.value)} placeholder="123 Main St, Vancouver" />
          </div>

          {form.jobType === 'moving' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={lbl}>Drop-off Address</label>
              <input style={inp} value={form.dropoffAddress} onChange={e => set('dropoffAddress', e.target.value)} placeholder="456 Oak St, Burnaby" />
            </div>
          )}

          <div style={{ ...row, marginBottom: '16px' }}>
            {form.jobType === 'moving' && (
              <div>
                <label style={lbl}>Size</label>
                <select style={inp} value={form.size} onChange={e => set('size', e.target.value)}>
                  {SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            )}
            <div>
              <label style={lbl}>Customer Name</label>
              <input style={inp} value={form.customerName} onChange={e => set('customerName', e.target.value)} placeholder="Optional" />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Customer Phone</label>
            <input style={inp} type="tel" value={form.customerPhone} onChange={e => set('customerPhone', e.target.value)} placeholder="Shown to the crew in their message" />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Amount Paid</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#958690', fontSize: '14px', pointerEvents: 'none' }}>$</span>
              <input style={{ ...inp, paddingLeft: '24px' }} type="number" inputMode="decimal" min="0" step="0.01"
                value={form.amountPaid} onChange={e => set('amountPaid', e.target.value)} placeholder="Leave blank if not paid yet" />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Where did the client come from?</label>
            <LeadSourcePicker value={form.leadSource} onChange={v => set('leadSource', v)} />
          </div>

          <div style={{ marginBottom: '16px', padding: '12px', background: '#F7EFDD', borderRadius: '10px', fontSize: '13px', color: '#2A1023' }}>
            <strong>Crew, truck and the crew message</strong> are set for the whole day on the Dispatch screen.
            {form.eventDate && (
              <div style={{ marginTop: '6px' }}>
                <Link href={`/admin/dispatch/${form.eventDate}`} style={{ color: '#431858', fontWeight: 700 }}>Open Dispatch for this day</Link>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Notes</label>
            <textarea style={{ ...inp, minHeight: '64px', resize: 'vertical' }} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Stairs, heavy items, parking, anything the crew should know..." />
            <p style={{ fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }}>Goes to the movers in the crew message and emails.</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Customer Notes</label>
            <textarea style={{ ...inp, minHeight: '64px', resize: 'vertical' }} value={form.customerNotes} onChange={e => set('customerNotes', e.target.value)} placeholder="What the customer wrote when booking" />
            <p style={{ fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }}>
              Copied from the booking. Edit it to what the crew needs to know; clear it to leave it out of the crew message.
            </p>
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}

          <div style={{ display: 'flex', gap: '10px', justifyContent: job ? 'space-between' : 'flex-end' }}>
            {job && (
              <button type="button" onClick={handleDelete} disabled={deleting}
                style={{ padding: '10px 16px', border: '1.5px solid #ef4444', borderRadius: '8px', background: 'white', color: '#ef4444', fontSize: '13px', fontWeight: 600, cursor: deleting ? 'not-allowed' : 'pointer' }}
              >
                {deleting ? 'Removing…' : 'Remove'}
              </button>
            )}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={onClose}
                style={{ padding: '10px 20px', border: '1.5px solid #EBE2D6', borderRadius: '8px', background: 'white', color: '#655560', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving}
                style={{ padding: '10px 24px', background: saving ? '#958690' : '#431858', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}
              >
                {saving ? 'Saving…' : job ? 'Save Changes' : 'Add to Calendar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

