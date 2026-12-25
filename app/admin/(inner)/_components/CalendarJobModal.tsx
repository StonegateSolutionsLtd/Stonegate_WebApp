'use client'
import { useEffect, useState } from 'react'
import type { CalendarJob, CalendarJobType, LeadSource, Mover } from '@/lib/types'
import LeadSourcePicker from './LeadSourcePicker'
import { DEFAULT_DURATION_MIN, DURATION_OPTIONS_MIN, UNSCHEDULED_JOB_BLOCK_MIN, formatDuration, nowInBusinessZone } from '@/lib/scheduling'
import { CHAIN_ARRIVE_EARLY_MIN, TRUCK_PREP_MIN, jobWord, timeLabel, type TruckTime } from '@/lib/dispatch'
import { TRUCK_SIZES } from '@/lib/move-confirmation'
import CrewMessage, { type DispatchInfo } from './CrewMessage'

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
  truckTime: string
  truck: string
  previousJobId: string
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
    truckTime: '',
    truck: '',
    previousJobId: '',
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
    truckTime: job.truck_time ? job.truck_time.slice(0, 5) : '',
    truck: job.truck ?? '',
    previousJobId: job.previous_job_id ?? '',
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
  const [movers, setMovers] = useState<Mover[]>([])
  const [selectedMoverIds, setSelectedMoverIds] = useState<string[]>([])
  const [leadMoverId, setLeadMoverId] = useState<string>('')
  const [dispatch, setDispatch] = useState<DispatchInfo | null>(null)
  const [dispatchError, setDispatchError] = useState('')
  const [dayJobs, setDayJobs] = useState<DayJob[]>([])

  // The other jobs that day: a crew can come straight from one of them
  useEffect(() => {
    if (!open || !form.eventDate) return
    let cancelled = false
    fetch(`/api/admin/calendar?date=${form.eventDate}`)
      .then(res => res.json())
      .then(data => { if (!cancelled) setDayJobs(((data.jobs ?? []) as DayJob[]).filter(j => j.id !== job?.id)) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [open, form.eventDate, job?.id])

  useEffect(() => {
    if (!open) return
    fetch('/api/admin/movers?active=true')
      .then(res => res.json())
      .then(data => setMovers(data.movers ?? []))
      .catch(() => {})

    if (job) {
      fetch(`/api/admin/calendar/${job.id}/movers`)
        .then(res => res.json())
        .then(data => {
          setSelectedMoverIds(data.moverIds ?? [])
          setLeadMoverId(data.leadMoverId ?? '')
        })
        .catch(() => {})
    }
  }, [open, job])

  // The crew message follows the form as it is edited, saved or not. Waits for typing to pause; a newer edit wins.
  const previewKey = JSON.stringify([
    job?.id, form.jobType, form.eventDate, form.eventTime, form.pickupAddress, form.dropoffAddress,
    form.customerName, form.customerPhone, form.truckTime, form.truck, form.previousJobId, form.size, form.notes, form.customerNotes, selectedMoverIds, leadMoverId,
  ])
  useEffect(() => {
    if (!open || !form.eventDate) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetch('/api/admin/dispatch-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          job_id: job?.id ?? null,
          job_type: form.jobType,
          event_date: form.eventDate,
          event_time: form.eventTime || null,
          pickup_address: form.pickupAddress,
          dropoff_address: form.jobType === 'moving' ? form.dropoffAddress : '',
          customer_name: form.customerName,
          customer_phone: form.customerPhone,
          truck_time: form.truckTime || null,
          truck: form.truck || null,
          previous_job_id: form.previousJobId || null,
          customer_notes: form.customerNotes,
          size: form.jobType === 'moving' ? form.size : '',
          notes: form.notes,
          mover_ids: selectedMoverIds,
          lead_mover_id: leadMoverId || null,
        }),
      })
        .then(async res => {
          const data = await res.json()
          if (!res.ok) throw new Error(data.error)
          setDispatch(data)
          setDispatchError('')
        })
        .catch(e => {
          if (controller.signal.aborted) return
          setDispatchError(e instanceof Error && e.message ? e.message : 'Could not build the crew message')
        })
    }, 600)
    return () => { clearTimeout(timer); controller.abort() }
    // previewKey stands for every field the message uses
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, previewKey])

  if (!open) return null

  function toggleMover(id: string) {
    const removing = selectedMoverIds.includes(id)
    setSelectedMoverIds(ids => removing ? ids.filter(m => m !== id) : [...ids, id])
    if (removing && leadMoverId === id) setLeadMoverId('')
  }

  /** Same crew as an earlier job: copies its movers, lead and truck when this job has none yet */
  async function chooseEarlierJob(id: string) {
    set('truckTime', '')
    set('previousJobId', id)
    if (!id) return
    const earlier = dayJobs.find(j => j.id === id)
    if (earlier?.truck && !form.truck) set('truck', earlier.truck)
    if (selectedMoverIds.length) return
    const data = await fetch(`/api/admin/calendar/${id}/movers`).then(res => res.json()).catch(() => null)
    if (data?.moverIds?.length) {
      setSelectedMoverIds(data.moverIds)
      setLeadMoverId(data.leadMoverId ?? '')
    }
  }

  function set<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.eventDate) { setError('Select a date'); return }
    if (form.amountPaid && !(Number(form.amountPaid) >= 0)) { setError('Enter a valid amount paid'); return }
    // Upcoming jobs need a lead, named in the crew message. Past jobs are only logged for payroll.
    if (selectedMoverIds.length && !leadMoverId && form.eventDate >= nowInBusinessZone().date) {
      setError('Choose the team lead')
      return
    }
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
      truck_time: form.truckTime || null,
      truck: form.truck || null,
      previous_job_id: form.previousJobId || null,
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

    const savedJobId = job ? job.id : (await res.json().catch(() => ({} as { jobId?: string }))).jobId
    if (savedJobId) {
      const crewRes = await fetch(`/api/admin/calendar/${savedJobId}/movers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mover_ids: selectedMoverIds, lead_mover_id: leadMoverId || null }),
      }).catch(() => null)
      if (!crewRes?.ok) {
        const data = await crewRes?.json().catch(() => ({})) ?? {}
        crewProblem(`The job was saved, but not the movers: ${data.error || 'try again'}.`)
        return
      }
      const crew = await crewRes.json().catch(() => ({})) as { emailFailed?: string[] }
      if (crew.emailFailed?.length) {
        crewProblem(`Saved, but the email to ${crew.emailFailed.join(', ')} could not be sent.`)
        return
      }
    }

    setSaving(false)
    onSaved()
    onClose()
  }

  // The job itself is saved. An edited job stays open so saving again retries; a new one closes, since saving it
  // again would add it twice, and is retried by opening it from the calendar.
  function crewProblem(message: string) {
    setSaving(false)
    onSaved()
    if (job) {
      setError(`${message} Save again to retry.`)
    } else {
      alert(`${message} Open the job from the calendar and save it to retry.`)
      onClose()
    }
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

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Crew Comes From</label>
            <select style={inp} value={form.previousJobId} onChange={e => chooseEarlierJob(e.target.value)}>
              <option value="">The truck at Ajay Parking</option>
              {dayJobs.map(j => (
                <option key={j.id} value={j.id}>
                  Same crew as the {j.event_time ? `${timeLabel(j.event_time)} ` : ''}{jobWord(j.job_type)}{j.customer_name ? ` (${j.customer_name})` : ''}
                </option>
              ))}
              {form.previousJobId && !dayJobs.some(j => j.id === form.previousJobId) && (
                <option value={form.previousJobId}>An earlier job not on this day</option>
              )}
            </select>
            {form.previousJobId && (
              <p style={{ fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }}>
                The crew goes straight from that job&apos;s drop-off, to be at this pickup {CHAIN_ARRIVE_EARLY_MIN} min before the start.
              </p>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Assigned Movers</label>
            {movers.length === 0 ? (
              <p style={{ fontSize: '12px', color: '#958690', margin: '4px 0 0' }}>
                No active movers yet — add them from the Movers tab.
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {movers.map(m => {
                  const on = selectedMoverIds.includes(m.id)
                  return (
                    <button key={m.id} type="button"
                      onClick={() => toggleMover(m.id)}
                      style={{ padding: '6px 12px', border: '1.5px solid', borderColor: on ? '#431858' : '#EBE2D6', borderRadius: '20px', background: on ? '#431858' : 'white', color: on ? 'white' : '#655560', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600 }}
                    >{on ? '✓ ' : ''}{m.name}</button>
                  )
                })}
              </div>
            )}
            {selectedMoverIds.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <label style={lbl}>Team Lead</label>
                <select style={inp} value={leadMoverId} onChange={e => setLeadMoverId(e.target.value)}>
                  <option value="">Choose the team lead</option>
                  {movers.filter(m => selectedMoverIds.includes(m.id)).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <p style={{ fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }}>
                  On saving, movers with an email get the crew message below, and a reminder at 9 AM the day before.
                </p>
              </div>
            )}
          </div>

          <div style={{ ...row, marginBottom: '16px' }}>
            <div>
              <label style={lbl}>Truck</label>
              <select style={inp} value={form.truck} onChange={e => set('truck', e.target.value)}>
                <option value="">Not set</option>
                {TRUCK_SIZES.map(t => <option key={t} value={t}>{t} truck</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>{form.previousJobId ? 'Leave Earlier Job At' : 'Truck Time'}</label>
              <input style={inp} type="time" step={300} value={form.truckTime} onChange={e => set('truckTime', e.target.value)} />
            </div>
          </div>
          <p style={{ fontSize: '11.5px', color: '#958690', margin: '-10px 0 16px' }}>{truckHint(form.truckTime, dispatch?.truck ?? null, !!form.previousJobId)}</p>

          {form.eventDate && (
            <CrewMessage info={dispatch} error={dispatchError} saved={!!job} />
          )}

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

/** A job on the same day, from GET /api/admin/calendar?date= */
interface DayJob {
  id: string
  job_type: CalendarJobType
  event_time: string | null
  customer_name: string | null
  truck: string | null
}

function truckHint(manual: string, saved: TruckTime | null, chained: boolean): string {
  if (chained) {
    const rule = `the drive from the earlier job's drop-off, to arrive ${CHAIN_ARRIVE_EARLY_MIN} min before the start`
    if (manual) return `Leave time set by hand. Clear it to work it out from ${rule}.`
    if (saved && !saved.manual) return `Leave at ${timeLabel(saved.time)}: ${saved.driveMinutes} min drive, arriving ${CHAIN_ARRIVE_EARLY_MIN} min early. Leave blank to keep it automatic.`
    return `Leave blank to work it out from ${rule}.`
  }
  const rule = `the drive from Ajay Parking to the pickup, plus ${TRUCK_PREP_MIN} min`
  if (manual) return `Set by hand. Clear it to work it out from ${rule}.`
  if (saved && !saved.manual) return `Worked out: ${timeLabel(saved.time)} (${saved.driveMinutes} min drive + ${TRUCK_PREP_MIN} min). Leave blank to keep it automatic.`
  return `Leave blank to work it out from ${rule}, before the start time.`
}
