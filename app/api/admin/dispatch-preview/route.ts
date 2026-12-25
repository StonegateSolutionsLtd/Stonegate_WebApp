import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { buildDetails, loadDispatchMovers, loadOrderFallback, type DispatchMover } from '@/lib/dispatch-server'
import { dispatchIssues, dispatchText } from '@/lib/dispatch'
import { localDate } from '@/lib/reminders'
import type { CalendarJobType } from '@/lib/types'

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)

/**
 * The crew messages for a calendar job as it is on screen in admin, saved or not, so they follow every edit.
 * Body: the job form's fields, `mover_ids`, `lead_mover_id`, and `job_id` when the job is already saved
 * (for the order it came from, and which movers were emailed).
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
  const date = str(body.event_date)
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: 'Select a date' }, { status: 400 })
  const jobType: CalendarJobType = body.job_type === 'junk_removal' ? 'junk_removal' : 'moving'
  const moverIds = Array.isArray(body.mover_ids) ? body.mover_ids.filter((id): id is string => typeof id === 'string') : []
  const leadId = str(body.lead_mover_id)
  const jobId = str(body.job_id)

  const supabase = createServiceClient()
  try {
    const [{ data: movers, error }, saved, fallback] = await Promise.all([
      moverIds.length
        ? supabase.from('movers').select('id, name, email').in('id', moverIds)
        : Promise.resolve({ data: [] as { id: string; name: string; email: string | null }[], error: null }),
      jobId ? loadDispatchMovers(supabase, jobId) : Promise.resolve([] as DispatchMover[]),
      jobId ? loadOrderFallback(supabase, jobId) : Promise.resolve(null),
    ])
    if (error) throw error

    // Lead first, then in the order they were picked
    const crew = moverIds
      .map(id => (movers ?? []).find(m => m.id === id))
      .filter((m): m is { id: string; name: string; email: string | null } => !!m)
      .sort((a, b) => Number(b.id === leadId) - Number(a.id === leadId))

    const details = await buildDetails(supabase, {
      job_type: jobType,
      event_date: date,
      event_time: str(body.event_time),
      pickup_address: str(body.pickup_address),
      dropoff_address: str(body.dropoff_address),
      customer_name: str(body.customer_name),
      customer_phone: str(body.customer_phone),
      truck_time: str(body.truck_time),
      size: str(body.size),
      notes: str(body.notes),
      truck: str(body.truck),
      customer_notes: str(body.customer_notes),
      previous_job_id: jobId && str(body.previous_job_id) === jobId ? null : str(body.previous_job_id),
    }, crew.map(m => ({ name: m.name, isLead: m.id === leadId })), fallback)

    const today = localDate(new Date())
    return NextResponse.json({
      crewText: dispatchText(details, { today }),
      truck: details.truck,
      startTime: details.startTime,
      issues: dispatchIssues(details),
      movers: crew.map(m => {
        const s = saved.find(x => x.moverId === m.id)
        return {
          name: m.name,
          isLead: m.id === leadId,
          hasEmail: !!m.email?.trim(),
          assignedEmailSentAt: s?.assignedEmailSentAt ?? null,
          reminderEmailSentAt: s?.reminderEmailSentAt ?? null,
        }
      }),
    })
  } catch (e) {
    console.error('Dispatch preview error:', e)
    return NextResponse.json({ error: 'Could not build the crew message' }, { status: 500 })
  }
}
