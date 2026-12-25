/**
 * Day dispatch: all of a day's jobs on one screen, split into crews. A crew is a set of movers with a lead and a truck
 * doing one or more jobs in order; in the database that is each job's mover_assignments, truck, and previous_job_id
 * pointing at the crew's job before it. Each crew gets one message (WhatsApp, and email when the admin sends it).
 * Server only.
 */

import type { createServiceClient } from '@/lib/supabase/server'
import { TRUCK_SIZES } from '@/lib/move-confirmation'
import { dispatchText, runIssues, type DispatchDetails, type TruckTime } from '@/lib/dispatch'
import { buildDetails, groupRuns, JOB_COLUMNS, loadDispatch, orderRun, type JobRow } from '@/lib/dispatch-server'
import { sendMoverJobEmail } from '@/lib/email'
import { localDate } from '@/lib/reminders'
import { APARTMENT_SIZE_LABELS, moveSummary, type ApartmentSize } from '@/lib/types'

type Supabase = ReturnType<typeof createServiceClient>

/** A crew as the day screen edits it */
export interface Crew {
  /** In the order the crew does them; the server orders them by start time */
  jobIds: string[]
  moverIds: string[]
  leadId: string | null
  truck: string | null
  /** Times set by hand, by job: at the truck for the crew's first job, leaving the job before for the others */
  times: Record<string, string | null>
}

/** A job as the day screen lists it */
export interface DayJob {
  id: string
  jobType: 'moving' | 'junk_removal'
  startTime: string | null
  customerName: string | null
  pickupAddress: string | null
  dropoffAddress: string | null
  size: string | null
  isSubcontract: boolean
  companyName: string | null
}

/** Where a mover's emails stand on a job */
export interface MoverStatus {
  moverId: string
  name: string
  hasEmail: boolean
  /** When they were last emailed their day; null when not yet, or a job was added to them since */
  sentAt: string | null
}

export interface DayState {
  date: string
  jobs: DayJob[]
  crews: Crew[]
  /** By job id: the movers saved on it */
  status: Record<string, MoverStatus[]>
}

interface AssignmentRow {
  id: string
  mover_id: string
  calendar_job_id: string
  is_lead: boolean
  assigned_email_sent_at: string | null
  movers: { name: string; email: string | null } | null
}

function startOf(j: JobRow): string | null {
  return (j.event_time || j.orders?.moving_time || j.service_orders?.service_time || null)?.slice(0, 5) ?? null
}

async function loadRows(supabase: Supabase, date: string) {
  const { data: jobs, error } = await supabase.from('calendar_jobs').select(JOB_COLUMNS).eq('event_date', date)
  if (error) throw error
  const rows = (jobs ?? []) as unknown as JobRow[]
  const ids = rows.map(j => j.id)
  const { data: assignments, error: aError } = ids.length
    ? await supabase.from('mover_assignments')
      .select('id, mover_id, calendar_job_id, is_lead, assigned_email_sent_at, movers(name, email)')
      .in('calendar_job_id', ids)
    : { data: [], error: null }
  if (aError) throw aError
  const byTime = (a: JobRow, b: JobRow) => (startOf(a) ?? '99:99').localeCompare(startOf(b) ?? '99:99')
  return { rows: rows.sort(byTime), assignments: (assignments ?? []) as unknown as AssignmentRow[] }
}

/** The day as saved: its jobs, and its crews from the jobs' movers and links */
export async function loadDay(supabase: Supabase, date: string): Promise<DayState> {
  const { rows, assignments } = await loadRows(supabase, date)
  const byId = new Map(rows.map(r => [r.id, r]))

  const crews: Crew[] = []
  for (const ids of groupRuns(rows.map(r => ({ id: r.id, previous_job_id: r.previous_job_id })))) {
    const mine = assignments.filter(a => ids.includes(a.calendar_job_id))
    // A lone job with nobody on it is not a crew yet
    if (ids.length === 1 && !mine.length) continue
    const ordered = [...ids].sort((a, b) =>
      Number(b === ids[0]) - Number(a === ids[0]) || (startOf(byId.get(a)!) ?? '99:99').localeCompare(startOf(byId.get(b)!) ?? '99:99'))
    crews.push({
      jobIds: ordered,
      moverIds: [...new Set(mine.map(a => a.mover_id))],
      leadId: mine.find(a => a.is_lead)?.mover_id ?? null,
      truck: ordered.map(id => byId.get(id)!.truck).find(Boolean) ?? null,
      times: Object.fromEntries(ordered.map(id => [id, byId.get(id)!.truck_time?.slice(0, 5) ?? null])),
    })
  }

  return {
    date,
    jobs: rows.map(j => ({
      id: j.id,
      jobType: j.job_type,
      startTime: startOf(j),
      customerName: j.customer_name,
      pickupAddress: j.pickup_address || j.orders?.pickup_address || j.service_orders?.address || null,
      dropoffAddress: j.job_type === 'moving' ? (j.dropoff_address || j.orders?.dropoff_address || null) : null,
      size: j.job_type !== 'moving' ? null
        : j.size ? APARTMENT_SIZE_LABELS[j.size as ApartmentSize] ?? j.size
        : j.orders ? moveSummary(j.orders.move_type, j.orders.move_size, j.orders.apartment_size).replace(/^Not set$/, '') || null
        : null,
      isSubcontract: j.is_subcontract,
      companyName: j.company_name,
    })),
    crews,
    status: Object.fromEntries(rows.map(r => [r.id, assignments.filter(a => a.calendar_job_id === r.id).map(a => ({
      moverId: a.mover_id,
      name: a.movers?.name ?? 'Mover',
      hasEmail: !!a.movers?.email?.trim(),
      sentAt: a.assigned_email_sent_at,
    }))])),
  }
}

/** Keeps only well-formed crews of jobs on the day, each job in one crew at most, each crew's jobs by start time */
function cleanCrews(input: unknown, rows: JobRow[]): Crew[] {
  const byId = new Map(rows.map(r => [r.id, r]))
  const taken = new Set<string>()
  const str = (v: unknown) => (typeof v === 'string' && v ? v : null)
  const crews: Crew[] = []
  for (const raw of Array.isArray(input) ? input : []) {
    const c = raw as Record<string, unknown>
    const jobIds = (Array.isArray(c.jobIds) ? c.jobIds : []).filter((id): id is string => typeof id === 'string' && byId.has(id) && !taken.has(id))
    jobIds.forEach(id => taken.add(id))
    if (!jobIds.length) continue
    jobIds.sort((a, b) => (startOf(byId.get(a)!) ?? '99:99').localeCompare(startOf(byId.get(b)!) ?? '99:99'))
    const moverIds = [...new Set((Array.isArray(c.moverIds) ? c.moverIds : []).filter((id): id is string => typeof id === 'string'))]
    const leadId = str(c.leadId)
    const times = (c.times && typeof c.times === 'object' ? c.times : {}) as Record<string, unknown>
    crews.push({
      jobIds,
      moverIds,
      leadId: leadId && moverIds.includes(leadId) ? leadId : null,
      truck: (TRUCK_SIZES as readonly string[]).includes(c.truck as string) ? c.truck as string : null,
      times: Object.fromEntries(jobIds.map(id => {
        const t = times[id]
        return [id, typeof t === 'string' && /^\d{2}:\d{2}/.test(t) ? t.slice(0, 5) : null]
      })),
    })
  }
  return crews
}

export interface CrewPreview {
  text: string
  issues: string[]
  /** By job id: the worked-out (or hand-set) time at the truck, or to leave the job before */
  truck: Record<string, TruckTime | null>
}

/** Each crew's message as the screen has it, saved or not */
export async function previewDay(supabase: Supabase, date: string, input: unknown): Promise<CrewPreview[]> {
  const { rows } = await loadRows(supabase, date)
  const byId = new Map(rows.map(r => [r.id, r]))
  const crews = cleanCrews(input, rows)
  const ids = [...new Set(crews.flatMap(c => c.moverIds))]
  const { data: movers } = ids.length ? await supabase.from('movers').select('id, name').in('id', ids) : { data: [] }
  const nameOf = (id: string) => movers?.find(m => m.id === id)?.name ?? 'Mover'

  return Promise.all(crews.map(async c => {
    // Lead first, then in the order they were picked
    const crew = [...c.moverIds]
      .sort((a, b) => Number(b === c.leadId) - Number(a === c.leadId))
      .map(id => ({ name: nameOf(id), isLead: id === c.leadId }))
    const run: DispatchDetails[] = await Promise.all(c.jobIds.map((id, i) => {
      const j = byId.get(id)!
      return buildDetails(supabase, {
        ...j,
        previous_job_id: i > 0 ? c.jobIds[i - 1] : null,
        truck: c.truck,
        truck_time: c.times[id] ?? null,
      }, crew, j)
    }))
    return {
      text: dispatchText(run, { today: localDate(new Date()) }),
      issues: runIssues(run),
      truck: Object.fromEntries(c.jobIds.map((id, i) => [id, run[i].truck])),
    }
  }))
}

/**
 * Saves the day's crews: for every job on the day, its movers and lead, truck, hand-set time, and the crew's job before
 * it. Jobs in no crew lose their movers and links. Movers who stay on a job keep their logged hours and email status.
 * Nothing is emailed.
 */
export async function saveDay(supabase: Supabase, date: string, input: unknown): Promise<void> {
  const { rows, assignments } = await loadRows(supabase, date)
  const crews = cleanCrews(input, rows)

  for (const job of rows) {
    const crew = crews.find(c => c.jobIds.includes(job.id))
    const at = crew ? crew.jobIds.indexOf(job.id) : -1
    const { error } = await supabase.from('calendar_jobs').update({
      previous_job_id: crew && at > 0 ? crew.jobIds[at - 1] : null,
      truck: crew?.truck ?? null,
      truck_time: crew?.times[job.id] ?? null,
    }).eq('id', job.id)
    if (error) throw error

    const want = new Set(crew?.moverIds ?? [])
    const have = assignments.filter(a => a.calendar_job_id === job.id)
    const remove = have.filter(a => !want.has(a.mover_id)).map(a => a.id)
    const add = [...want].filter(id => !have.some(a => a.mover_id === id))
    if (remove.length) {
      const { error: e } = await supabase.from('mover_assignments').delete().in('id', remove)
      if (e) throw e
    }
    if (add.length) {
      const { error: e } = await supabase.from('mover_assignments').insert(add.map(mover_id => ({ mover_id, calendar_job_id: job.id })))
      if (e) throw e
    }
    // One lead per job: clear the others before setting it
    const { error: clear } = await supabase.from('mover_assignments').update({ is_lead: false })
      .eq('calendar_job_id', job.id).neq('mover_id', crew?.leadId ?? '00000000-0000-0000-0000-000000000000').eq('is_lead', true)
    if (clear) throw clear
    if (crew?.leadId) {
      const { error: lead } = await supabase.from('mover_assignments').update({ is_lead: true })
        .eq('calendar_job_id', job.id).eq('mover_id', crew.leadId)
      if (lead) throw lead
    }
  }
}

/**
 * Emails a saved crew their day, one email per mover with every job of the crew. `resend`: everyone again (after a change);
 * otherwise only movers not emailed yet. Each mover is claimed before sending; a failed send gives the claim back.
 */
export async function sendCrew(supabase: Supabase, date: string, jobIds: string[], resend: boolean) {
  const result = { sent: [] as string[], failed: [] as string[], noEmail: [] as string[] }
  const dispatches = (await Promise.all(jobIds.map(id => loadDispatch(supabase, id)))).filter(d => d && d.job.event_date === date)
  if (!dispatches.length) return result
  const run = orderRun(dispatches.map(d => ({ id: d!.job.id, details: d!.details, dispatch: d! })),
    dispatches.find(d => !jobIds.includes(d!.job.previous_job_id ?? ''))?.job.id ?? dispatches[0]!.job.id)
  const details = run.map(j => j.details)
  const today = localDate(new Date())

  const moverIds = [...new Set(run.flatMap(j => j.dispatch.movers.map(m => m.moverId)))]
  for (const moverId of moverIds) {
    const mine = run.flatMap(j => j.dispatch.movers.filter(m => m.moverId === moverId))
    const mover = mine[0]
    if (!mover.email) { result.noEmail.push(mover.name); continue }
    const targets = mine.filter(m => resend || !m.assignedEmailSentAt).map(m => m.assignmentId)
    if (!targets.length) continue
    const now = new Date().toISOString()
    let claim = supabase.from('mover_assignments').update({ assigned_email_sent_at: now }).in('id', targets)
    if (!resend) claim = claim.is('assigned_email_sent_at', null)
    const { data } = await claim.select('id')
    const claimed = (data ?? []).map(r => r.id)
    if (!claimed.length) continue
    const { error } = await sendMoverJobEmail({
      to: mover.email, name: mover.name, run: details, isLead: mine.some(m => m.isLead), kind: 'assigned', today,
    }).catch(e => ({ error: e }))
    if (error) {
      console.error(`Crew email failed for ${mover.name} on ${date}:`, error)
      // Back to how it was: unsent, or (resending) the earlier send time
      for (const m of mine.filter(x => claimed.includes(x.assignmentId))) {
        await supabase.from('mover_assignments').update({ assigned_email_sent_at: m.assignedEmailSentAt }).eq('id', m.assignmentId)
      }
      result.failed.push(mover.name)
    } else {
      result.sent.push(mover.name)
    }
  }
  return result
}
