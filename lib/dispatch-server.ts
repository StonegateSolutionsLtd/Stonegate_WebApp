import type { createServiceClient } from '@/lib/supabase/server'
import { APARTMENT_SIZE_LABELS, moveSummary, type ApartmentSize, type CalendarJob } from '@/lib/types'
import { arriveByFor, jobWord, leaveByFor, timeLabel, truckTimeFor, type CrewChain, type DispatchDetails, type TruckTime } from '@/lib/dispatch'
import { driveFromDepot, driveTo } from '@/lib/travel-fee'
import { sendMoverJobEmail } from '@/lib/email'
import { localDate } from '@/lib/reminders'

type Supabase = ReturnType<typeof createServiceClient>

/** A mover on the job, with where their emails stand */
export interface DispatchMover {
  assignmentId: string
  moverId: string
  name: string
  email: string | null
  isLead: boolean
  assignedEmailSentAt: string | null
  reminderEmailSentAt: string | null
}

export interface Dispatch {
  job: CalendarJob
  details: DispatchDetails
  movers: DispatchMover[]
}

interface JobRow extends CalendarJob {
  dropoff_address: string | null
  customer_phone: string | null
  truck_time: string | null
  dispatch_reminder_sent_at: string | null
  orders: {
    pickup_address: string | null; dropoff_address: string | null; phone: string | null; moving_time: string | null
    move_type: string | null; move_size: string | null; apartment_size: string | null; special_notes: string | null
  } | null
  service_orders: { address: string | null; phone: string | null; service_time: string | null; notes: string | null } | null
}

interface AssignmentRow {
  id: string
  mover_id: string
  is_lead: boolean
  assigned_email_sent_at: string | null
  reminder_email_sent_at: string | null
  created_at: string
  movers: { name: string; email: string | null } | null
}

const JOB_COLUMNS = '*, orders(pickup_address, dropoff_address, phone, moving_time, move_type, move_size, apartment_size, special_notes), service_orders(address, phone, service_time, notes)'

async function truckTime(manualTime: string | null, date: string, startTime: string | null, pickup: string | null): Promise<TruckTime | null> {
  if (manualTime) return { time: manualTime.slice(0, 5), manual: true, driveMinutes: null }
  if (!startTime || !pickup) return null
  const minutes = await driveFromDepot(pickup, date, startTime).catch(e => {
    console.error('Truck time drive lookup failed:', e)
    return null
  })
  return minutes == null ? null : { time: truckTimeFor(startTime, minutes), manual: false, driveMinutes: minutes }
}

/** A job's fields as the message needs them: saved in calendar_jobs, or still being edited in admin */
export interface DispatchInput {
  job_type: CalendarJob['job_type']
  event_date: string
  event_time: string | null
  pickup_address: string | null
  dropoff_address: string | null
  customer_name: string | null
  customer_phone: string | null
  truck_time: string | null
  /** calendar_jobs.size: studio, 1br ... 4br+ */
  size: string | null
  notes: string | null
  truck: string | null
  previous_job_id: string | null
  customer_notes: string | null
}

/** Where the crew leaves an earlier job from, and how to name it in the message */
async function loadChain(supabase: Supabase, previousJobId: string, date: string): Promise<{ chain: CrewChain | null; issue: string | null }> {
  const { data, error } = await supabase.from('calendar_jobs').select(JOB_COLUMNS).eq('id', previousJobId).maybeSingle()
  if (error) throw error
  const prev = data as unknown as JobRow | null
  if (!prev) return { chain: null, issue: 'The earlier job this crew comes from was removed. Choose it again or clear it' }
  if (prev.event_date !== date) return { chain: null, issue: 'The earlier job this crew comes from is on another day. Choose one on the same day' }
  const prevStart = (prev.event_time || prev.orders?.moving_time || prev.service_orders?.service_time || null)?.slice(0, 5) ?? null
  const fromAddress = prev.job_type === 'moving'
    ? prev.dropoff_address || prev.orders?.dropoff_address || null
    : prev.pickup_address || prev.orders?.pickup_address || prev.service_orders?.address || null
  const label = `the ${prevStart ? `${timeLabel(prevStart)} ` : ''}${jobWord(prev.job_type)}${prev.customer_name ? ` (${prev.customer_name})` : ''}`
  return {
    chain: { fromAddress, fromLabel: label, arriveBy: null },
    issue: fromAddress ? null : `The earlier job has no ${prev.job_type === 'moving' ? 'drop-off ' : ''}address to leave from`,
  }
}

/** Leaving an earlier job: aim to be at this pickup CHAIN_ARRIVE_EARLY_MIN before the start */
async function leaveTime(manualTime: string | null, chain: CrewChain, date: string, startTime: string | null, pickup: string | null): Promise<TruckTime | null> {
  if (manualTime) return { time: manualTime.slice(0, 5), manual: true, driveMinutes: null }
  if (!startTime || !pickup || !chain.fromAddress || !chain.arriveBy) return null
  const minutes = await driveTo(chain.fromAddress, pickup, date, chain.arriveBy).catch(e => {
    console.error('Leave time drive lookup failed:', e)
    return null
  })
  return minutes == null ? null : { time: leaveByFor(startTime, minutes), manual: false, driveMinutes: minutes }
}

type OrderFallback = Pick<JobRow, 'orders' | 'service_orders'>

/** The message details. The job's own fields come first; a job added from an order falls back to the order. */
export async function buildDetails(supabase: Supabase, input: DispatchInput, crew: DispatchDetails['crew'], from: OrderFallback | null): Promise<DispatchDetails> {
  const startTime = (input.event_time || from?.orders?.moving_time || from?.service_orders?.service_time || null)?.slice(0, 5) ?? null
  const pickup = input.pickup_address || from?.orders?.pickup_address || from?.service_orders?.address || null
  const size = sizeOf(input, from)
  const notes = input.notes?.trim() || null
  // The job's own copy, editable in admin; the order's notes are copied onto the job when it is added
  const customerNotes = input.customer_notes?.trim() || null
  const { chain, issue: chainIssue } = input.previous_job_id
    ? await loadChain(supabase, input.previous_job_id, input.event_date)
    : { chain: null, issue: null }
  if (chain && startTime) chain.arriveBy = arriveByFor(startTime)
  return {
    jobType: input.job_type,
    date: input.event_date,
    startTime,
    pickupAddress: pickup,
    dropoffAddress: input.job_type === 'moving' ? (input.dropoff_address || from?.orders?.dropoff_address || null) : null,
    customerName: input.customer_name,
    customerPhone: input.customer_phone || from?.orders?.phone || from?.service_orders?.phone || null,
    size,
    // A job added from an order may carry the size in its notes; no need to say it twice
    notes: notes && notes !== size && !size?.endsWith(notes) ? notes : null,
    customerNotes: customerNotes && customerNotes !== notes ? customerNotes : null,
    crew,
    truckName: input.truck || null,
    chain,
    chainIssue,
    truck: chain
      ? await leaveTime(input.truck_time, chain, input.event_date, startTime, pickup)
      : await truckTime(input.truck_time, input.event_date, startTime, pickup),
  }
}

/** The job's size as set in admin, else the size of the order it came from; junk removal has none */
function sizeOf(input: DispatchInput, from: OrderFallback | null): string | null {
  if (input.job_type !== 'moving') return null
  if (input.size) return APARTMENT_SIZE_LABELS[input.size as ApartmentSize] ?? input.size
  const o = from?.orders
  if (!o) return null
  const summary = moveSummary(o.move_type, o.move_size, o.apartment_size)
  return summary === 'Not set' ? null : summary
}

/** The order a saved job was added from, for the fields the job itself leaves empty */
export async function loadOrderFallback(supabase: Supabase, jobId: string): Promise<OrderFallback | null> {
  const { data } = await supabase.from('calendar_jobs').select(JOB_COLUMNS).eq('id', jobId).maybeSingle()
  return (data as unknown as JobRow | null) ?? null
}

/** The movers on a saved job, lead first, with where their emails stand */
export async function loadDispatchMovers(supabase: Supabase, jobId: string): Promise<DispatchMover[]> {
  const { data: rows, error } = await supabase.from('mover_assignments')
    .select('id, mover_id, is_lead, assigned_email_sent_at, reminder_email_sent_at, created_at, movers(name, email)')
    .eq('calendar_job_id', jobId)
  if (error) throw error
  return ((rows ?? []) as unknown as AssignmentRow[])
    .sort((a, b) => Number(b.is_lead) - Number(a.is_lead) || a.created_at.localeCompare(b.created_at))
    .map(r => ({
      assignmentId: r.id,
      moverId: r.mover_id,
      name: r.movers?.name ?? 'Mover',
      email: r.movers?.email?.trim() || null,
      isLead: r.is_lead,
      assignedEmailSentAt: r.assigned_email_sent_at,
      reminderEmailSentAt: r.reminder_email_sent_at,
    }))
}

/** The saved job's message details and crew */
export async function loadDispatch(supabase: Supabase, jobId: string): Promise<Dispatch | null> {
  const [{ data: job, error }, movers] = await Promise.all([
    supabase.from('calendar_jobs').select(JOB_COLUMNS).eq('id', jobId).maybeSingle(),
    loadDispatchMovers(supabase, jobId),
  ])
  if (error) throw error
  if (!job) return null
  const j = job as unknown as JobRow
  const details = await buildDetails(supabase, j, movers.map(m => ({ name: m.name, isLead: m.isLead })), j)
  return { job: j, details, movers }
}

/**
 * Emails each mover on the job who has not been told yet (a new lead counts, since their email carries the customer's
 * contact). Nothing goes out for a job that already happened, e.g. when movers are added afterwards for payroll.
 * Each email is claimed before it is sent, so two saves at once never send it twice; a failed send gives the claim back.
 */
export async function sendAssignmentEmails(supabase: Supabase, jobId: string): Promise<{ sent: string[]; failed: string[] }> {
  const result = { sent: [] as string[], failed: [] as string[] }
  const dispatch = await loadDispatch(supabase, jobId)
  if (!dispatch) return result
  const today = localDate(new Date())
  if (dispatch.details.date < today) return result

  for (const m of dispatch.movers) {
    if (!m.email || m.assignedEmailSentAt) continue
    const { data } = await supabase.from('mover_assignments').update({ assigned_email_sent_at: new Date().toISOString() })
      .eq('id', m.assignmentId).is('assigned_email_sent_at', null).select('id')
    if (!data?.length) continue
    const { error } = await sendMoverJobEmail({ to: m.email, name: m.name, details: dispatch.details, isLead: m.isLead, kind: 'assigned', today })
      .catch(e => ({ error: e }))
    if (error) {
      console.error(`Assignment email failed for ${m.name} on job ${jobId}:`, error)
      await supabase.from('mover_assignments').update({ assigned_email_sent_at: null }).eq('id', m.assignmentId)
      result.failed.push(m.name)
    } else {
      result.sent.push(m.name)
    }
  }
  return result
}
