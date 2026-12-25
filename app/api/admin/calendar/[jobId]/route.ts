import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { parseAmount, parseLeadSource, type CalendarJobType } from '@/lib/types'

const VALID_JOB_TYPES: CalendarJobType[] = ['moving', 'junk_removal']

function normalizeDuration(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null
  const mins = Number(value)
  if (!Number.isFinite(mins) || mins <= 0 || mins > 960) return null
  return Math.round(mins)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const {
    job_type, event_date, event_time, is_subcontract, company_name,
    pickup_address, dropoff_address, customer_phone, customer_notes, size, customer_name, notes, lead_source, amount_paid, duration_minutes,
  } = body

  if (!VALID_JOB_TYPES.includes(job_type as CalendarJobType)) {
    return NextResponse.json({ error: 'Invalid job type' }, { status: 400 })
  }
  if (!event_date) {
    return NextResponse.json({ error: 'Missing required field: event_date' }, { status: 400 })
  }

  const supabase = createServiceClient()
  // Crews are set per day (Dispatch); a job moved to another day leaves its crew there
  const { data: before } = await supabase.from('calendar_jobs').select('event_date').eq('id', jobId).maybeSingle()
  const movedDay = !!before && before.event_date !== event_date

  const { error } = await supabase
    .from('calendar_jobs')
    .update({
      ...(movedDay ? { previous_job_id: null, truck_time: null } : {}),
      job_type,
      event_date,
      event_time: event_time || null,
      is_subcontract: !!is_subcontract,
      company_name: company_name || null,
      pickup_address: pickup_address || null,
      dropoff_address: job_type === 'moving' ? (dropoff_address || null) : null,
      customer_phone: customer_phone || null,
      customer_notes: typeof customer_notes === 'string' && customer_notes.trim() ? customer_notes.trim() : null,
      size: size || null,
      customer_name: customer_name || null,
      notes: notes || null,
      lead_source: parseLeadSource(lead_source),
      amount_paid: parseAmount(amount_paid),
      duration_minutes: normalizeDuration(duration_minutes),
    })
    .eq('id', jobId)

  if (error) {
    console.error('Calendar job update error:', error)
    return NextResponse.json({ error: 'Failed to update calendar job' }, { status: 500 })
  }
  if (movedDay) {
    const { error: unlink } = await supabase.from('calendar_jobs').update({ previous_job_id: null }).eq('previous_job_id', jobId)
    if (unlink) console.error('Crew unlink error:', unlink)
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params
  const supabase = createServiceClient()

  const { error } = await supabase
    .from('calendar_jobs')
    .delete()
    .eq('id', jobId)

  if (error) {
    console.error('Calendar job delete error:', error)
    return NextResponse.json({ error: 'Failed to delete calendar job' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
