'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CalendarJob, Mover } from '@/lib/types'
import type { Crew, CrewPreview, DayState } from '@/lib/day-dispatch'
import { TRUCK_SIZES } from '@/lib/move-confirmation'
import { CHAIN_ARRIVE_EARLY_MIN, TRUCK_PREP_MIN, jobWord, timeLabel } from '@/lib/dispatch'
import CopyBlock from './CopyBlock'
import CalendarJobModal from './CalendarJobModal'
import { TYPE_STYLE } from './calendarJobDisplay'

const PURPLE = '#431858'
const card: React.CSSProperties = { background: 'white', border: '1px solid #EDE0C6', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }
const inp: React.CSSProperties = { padding: '8px 10px', border: '1.5px solid #EBE2D6', borderRadius: '8px', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box', background: 'white' }
const lbl: React.CSSProperties = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#655560', marginBottom: '4px' }
const hint: React.CSSProperties = { fontSize: '11.5px', color: '#958690', margin: '5px 0 0' }

function dayTitle(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function shiftDay(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return t.toISOString().slice(0, 10)
}

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { timeZone: 'America/Vancouver', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

interface Props {
  initial: DayState
  movers: Mover[]
  calendarJobs: CalendarJob[]
}

export default function DayDispatch({ initial, movers, calendarJobs }: Props) {
  const router = useRouter()
  const [day, setDay] = useState(initial)
  const [crews, setCrews] = useState<Crew[]>(initial.crews)
  const [dirty, setDirty] = useState(false)
  const [previews, setPreviews] = useState<CrewPreview[]>([])
  const [previewError, setPreviewError] = useState('')
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState<number | null>(null)
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null)
  const [editing, setEditing] = useState<CalendarJob | null>(null)

  const jobById = useMemo(() => new Map(day.jobs.map(j => [j.id, j])), [day.jobs])
  const moverName = (id: string) => movers.find(m => m.id === id)?.name ?? 'Mover'
  const crewOfJob = (id: string) => crews.findIndex(c => c.jobIds.includes(id))
  const byStart = (a: string, b: string) => (jobById.get(a)?.startTime ?? '99:99').localeCompare(jobById.get(b)?.startTime ?? '99:99')

  function update(next: Crew[]) {
    setCrews(next.filter(c => c.jobIds.length))
    setDirty(true)
    setNotice(null)
  }

  function editCrew(i: number, change: Partial<Crew>) {
    update(crews.map((c, k) => (k === i ? { ...c, ...change } : c)))
  }

  /** Moves a job into a crew ('new' starts one), or out of every crew ('') */
  function moveJob(jobId: string, target: string) {
    const next = crews.map(c => ({ ...c, jobIds: c.jobIds.filter(id => id !== jobId) }))
    if (target === 'new') next.push({ jobIds: [jobId], moverIds: [], leadId: null, truck: null, times: {} })
    else if (target !== '') {
      const c = next[Number(target)]
      c.jobIds = [...c.jobIds, jobId].sort(byStart)
    }
    update(next)
  }

  function toggleMover(i: number, moverId: string) {
    const c = crews[i]
    const on = c.moverIds.includes(moverId)
    editCrew(i, {
      moverIds: on ? c.moverIds.filter(id => id !== moverId) : [...c.moverIds, moverId],
      leadId: on && c.leadId === moverId ? null : c.leadId,
    })
  }

  // Each crew's message follows the screen, saved or not. Waits for edits to pause; a newer edit wins.
  const previewKey = JSON.stringify(crews)
  useEffect(() => {
    if (!crews.length) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetch(`/api/admin/dispatch/${day.date}/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crews }),
        signal: controller.signal,
      })
        .then(async res => {
          const data = await res.json()
          if (!res.ok) throw new Error(data.error)
          setPreviews(data.crews)
          setPreviewError('')
        })
        .catch(e => { if (!controller.signal.aborted) setPreviewError(e instanceof Error && e.message ? e.message : 'Could not build the crew messages') })
    }, 600)
    return () => { clearTimeout(timer); controller.abort() }
    // previewKey stands for the crews
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey, day.date])

  // Unsaved crews: ask before leaving the page
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function save(): Promise<DayState | null> {
    setSaving(true)
    setNotice(null)
    const res = await fetch(`/api/admin/dispatch/${day.date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crews }),
    }).catch(() => null)
    const data = await res?.json().catch(() => null)
    setSaving(false)
    if (!res?.ok || !data) {
      setNotice({ text: data?.error || 'Could not save the crews. Try again.', bad: true })
      return null
    }
    setDay(data)
    setCrews(data.crews)
    setDirty(false)
    return data
  }

  async function send(i: number, resend: boolean) {
    const firstJob = crews[i].jobIds[0]
    let state = day
    if (dirty) {
      const saved = await save()
      if (!saved) return
      state = saved
    }
    const crew = state.crews.find(c => c.jobIds.includes(firstJob))
    if (!crew) return
    setSending(i)
    const res = await fetch(`/api/admin/dispatch/${day.date}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobIds: crew.jobIds, resend }),
    }).catch(() => null)
    const data = await res?.json().catch(() => null)
    setSending(null)
    if (!res?.ok || !data) {
      setNotice({ text: data?.error || 'Could not send. Try again.', bad: true })
      return
    }
    setDay(data.day)
    const parts = [
      data.sent.length ? `Emailed ${data.sent.join(', ')}.`
        : !data.failed.length && !data.noEmail.length ? 'Everyone already has it. Use Resend to everyone to send it again.' : '',
      data.failed.length ? `Could not email ${data.failed.join(', ')}. Try again.` : '',
      data.noEmail.length ? `No email on file for ${data.noEmail.join(', ')}: send them the WhatsApp message.` : '',
    ]
    setNotice({ text: parts.filter(Boolean).join(' '), bad: data.failed.length > 0 })
  }

  async function reloadDay() {
    router.refresh()
    const res = await fetch(`/api/admin/dispatch/${day.date}`).catch(() => null)
    const data = await res?.json().catch(() => null)
    if (res?.ok && data) {
      setDay(data)
      if (!dirty) setCrews(data.crews)
    }
  }

  /** Where each mover of a crew stands: emailed (on every job of the crew), not yet, or no email on file */
  function emailStatus(c: Crew) {
    return c.moverIds.map(id => {
      const rows = c.jobIds.flatMap(j => (day.status[j] ?? []).filter(s => s.moverId === id))
      const saved = rows.length === c.jobIds.length
      const hasEmail = rows[0]?.hasEmail ?? !!movers.find(m => m.id === id)?.email
      const sent = saved && rows.every(r => r.sentAt) ? rows.map(r => r.sentAt!).sort()[0] : null
      return { id, name: moverName(id), text: !hasEmail ? 'no email on file' : !saved ? 'not saved yet' : sent ? `emailed ${when(sent)}` : 'not emailed yet' }
    })
  }

  const unassigned = day.jobs.filter(j => crewOfJob(j.id) < 0)

  return (
    <div style={{ padding: '24px 20px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <Link href={`/admin/calendar?month=${day.date.slice(0, 7)}`} style={{ fontSize: '13px', color: PURPLE, fontWeight: 600, textDecoration: 'none' }}>Back to calendar</Link>
          <h1 style={{ color: PURPLE, fontSize: '20px', fontWeight: 700, margin: '4px 0 0' }}>Dispatch: {dayTitle(day.date)}</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Link href={`/admin/dispatch/${shiftDay(day.date, -1)}`} style={{ ...inp, textDecoration: 'none', color: PURPLE, fontWeight: 600 }}>Previous day</Link>
          <Link href={`/admin/dispatch/${shiftDay(day.date, 1)}`} style={{ ...inp, textDecoration: 'none', color: PURPLE, fontWeight: 600 }}>Next day</Link>
          <button type="button" onClick={save} disabled={!dirty || saving}
            style={{ padding: '9px 20px', background: dirty ? PURPLE : '#958690', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: dirty && !saving ? 'pointer' : 'default' }}
          >{saving ? 'Saving…' : dirty ? 'Save Crews' : 'Saved'}</button>
        </div>
      </div>

      {notice && (
        <p style={{ margin: '0 0 16px', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', background: notice.bad ? '#FDF2F2' : '#F7EFDD', color: notice.bad ? '#991B1B' : '#2A1023' }}>{notice.text}</p>
      )}

      {/* The day's jobs, each put in a crew */}
      <div style={{ ...card, marginBottom: '20px' }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#2A1023', marginBottom: '10px' }}>
          Jobs ({day.jobs.length}){unassigned.length > 0 && <span style={{ fontWeight: 500, color: '#991B1B', fontSize: '12.5px' }}> &nbsp;{unassigned.length} not in a crew</span>}
        </div>
        {day.jobs.length === 0 && <p style={{ color: '#958690', fontSize: '13.5px', margin: 0 }}>No jobs on this day. Add them from the calendar.</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {day.jobs.map(j => {
            const style = TYPE_STYLE[j.jobType]
            const at = crewOfJob(j.id)
            return (
              <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '10px 12px', background: '#FBF7F0', borderRadius: '10px', borderLeft: `4px solid ${style.color}` }}>
                <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: style.color }}>
                    {style.icon} {j.startTime ? timeLabel(j.startTime) : 'No time'} &nbsp;
                    <span style={{ color: '#2A1023' }}>{j.isSubcontract ? (j.companyName || 'Subcontract') : (j.customerName || 'No name')}</span>
                    {j.size && <span style={{ fontWeight: 500, color: '#655560', fontSize: '12.5px' }}> &nbsp;{j.size}</span>}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#655560', marginTop: '2px' }}>
                    {j.pickupAddress || 'No address'}{j.dropoffAddress ? ` → ${j.dropoffAddress}` : ''}
                  </div>
                </div>
                <select style={{ ...inp, minWidth: '150px' }} value={at < 0 ? '' : String(at)} onChange={e => moveJob(j.id, e.target.value)}>
                  <option value="">Not in a crew</option>
                  {crews.map((_, i) => <option key={i} value={String(i)}>Crew {i + 1}</option>)}
                  <option value="new">New crew</option>
                </select>
                <button type="button" onClick={() => setEditing(calendarJobs.find(c => c.id === j.id) ?? null)}
                  style={{ ...inp, color: PURPLE, fontWeight: 600, cursor: 'pointer' }}>Edit job</button>
              </div>
            )
          })}
        </div>
        <p style={hint}>Put jobs one crew does back to back in the same crew: they go out as one message, and the crew drives straight from each job&apos;s drop-off to the next pickup.</p>
      </div>

      {previewError && <p style={{ color: '#ef4444', fontSize: '13px' }}>{previewError}</p>}

      <div style={{ display: 'grid', gap: '20px' }}>
        {crews.map((c, i) => {
          const preview = previews[i]
          return (
            <div key={i} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: PURPLE }}>Crew {i + 1}
                  <span style={{ fontSize: '13px', fontWeight: 500, color: '#958690' }}> &nbsp;{c.jobIds.length} job{c.jobIds.length === 1 ? '' : 's'}</span>
                </div>
                <button type="button" onClick={() => update(crews.filter((_, k) => k !== i))}
                  style={{ background: 'transparent', border: 'none', color: '#958690', fontSize: '12.5px', cursor: 'pointer' }}>Remove crew</button>
              </div>

              {/* The crew's jobs in order, with the times to be at the truck or to leave the job before */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                {c.jobIds.map((id, k) => {
                  const j = jobById.get(id)
                  const worked = preview?.truck[id]
                  return (
                    <div key={id} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ flex: '1 1 260px', fontSize: '13.5px', color: '#2A1023' }}>
                        <strong>Job {k + 1}:</strong> {j?.startTime ? timeLabel(j.startTime) : 'No time'}, {j ? jobWord(j.jobType) : ''} {j?.customerName ? `(${j.customerName})` : ''}
                      </span>
                      <label style={{ fontSize: '12px', color: '#655560', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {k === 0 ? 'At the truck' : 'Leave job before'}
                        <input type="time" step={300} style={{ ...inp, width: '130px' }} value={c.times[id] ?? ''}
                          onChange={e => editCrew(i, { times: { ...c.times, [id]: e.target.value || null } })} />
                      </label>
                      <span style={{ fontSize: '11.5px', color: '#958690', flex: '1 1 100%' }}>
                        {c.times[id]
                          ? 'Set by hand. Clear it to work it out.'
                          : worked
                            ? `Worked out: ${timeLabel(worked.time)} (${worked.driveMinutes} min drive + ${k === 0 ? TRUCK_PREP_MIN : CHAIN_ARRIVE_EARLY_MIN} min)`
                            : 'Worked out from the drive once the job has a time and address'}
                      </span>
                    </div>
                  )
                })}
              </div>

              <label style={lbl}>Movers</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {movers.map(m => {
                  const on = c.moverIds.includes(m.id)
                  const elsewhere = crews.findIndex((o, k) => k !== i && o.moverIds.includes(m.id))
                  return (
                    <button key={m.id} type="button" onClick={() => toggleMover(i, m.id)}
                      style={{ padding: '6px 12px', border: '1.5px solid', borderColor: on ? PURPLE : '#EBE2D6', borderRadius: '20px', background: on ? PURPLE : 'white', color: on ? 'white' : elsewhere >= 0 ? '#B8AAB3' : '#655560', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600 }}
                    >{m.name}{elsewhere >= 0 && !on ? ` (Crew ${elsewhere + 1})` : ''}</button>
                  )
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '12px' }}>
                <div>
                  <label style={lbl}>Team Lead</label>
                  <select style={{ ...inp, width: '100%' }} value={c.leadId ?? ''} onChange={e => editCrew(i, { leadId: e.target.value || null })}>
                    <option value="">Choose the team lead</option>
                    {c.moverIds.map(id => <option key={id} value={id}>{moverName(id)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Truck</label>
                  <select style={{ ...inp, width: '100%' }} value={c.truck ?? ''} onChange={e => editCrew(i, { truck: e.target.value || null })}>
                    <option value="">Not set</option>
                    {TRUCK_SIZES.map(t => <option key={t} value={t}>{t} truck</option>)}
                  </select>
                </div>
              </div>

              {preview && preview.issues.length > 0 && (
                <p style={{ margin: '14px 0 0', padding: '8px 10px', background: '#FDF2F2', color: '#991B1B', borderRadius: '8px', fontSize: '12.5px' }}>Missing: {preview.issues.join('. ')}.</p>
              )}
              {preview ? <CopyBlock title="Message for the crew group" text={preview.text} /> : <p style={hint}>Building the message…</p>}

              {c.moverIds.length > 0 && (
                <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '12px', color: '#655560' }}>
                    {emailStatus(c).map(s => <div key={s.id} style={{ padding: '2px 0' }}><strong style={{ color: '#2A1023' }}>{s.name}</strong>: {s.text}</div>)}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" disabled={sending !== null || saving} onClick={() => send(i, true)}
                      style={{ padding: '9px 14px', border: `1.5px solid ${PURPLE}`, borderRadius: '8px', background: 'white', color: PURPLE, fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                    >Resend to everyone</button>
                    <button type="button" disabled={sending !== null || saving} onClick={() => send(i, false)}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '8px', background: PURPLE, color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                    >{sending === i ? 'Sending…' : dirty ? 'Save and Send to Crew' : 'Send to Crew'}</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {day.jobs.length > 0 && (
        <p style={{ ...hint, marginTop: '16px' }}>
          Saving never emails anyone. Send to Crew emails each mover their whole day once; the 9 AM reminder the day before goes out on its own.
        </p>
      )}

      <CalendarJobModal
        key={editing?.id ?? 'closed'}
        open={editing !== null}
        job={editing}
        onClose={() => setEditing(null)}
        onSaved={reloadDay}
      />
    </div>
  )
}
