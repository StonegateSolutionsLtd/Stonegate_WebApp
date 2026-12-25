import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { TRUCK_SIZES } from '@/lib/move-confirmation'
import { parseAmount, parseLeadSource, type CalendarJobType } from '@/lib/types'

const VALID_JOB_TYPES: CalendarJobType[] = ['moving', 'junk_removal']
const TRUCKS: readonly string[] = TRUCK_SIZES

function normalizeDuration(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null
  const mins = Number(value)
  if (!Number.isFinite(mins) || mins <= 0 || mins > 960) return null
  return Math.round(mins)
}

/** "HH:MM" or "HH:MM:SS", else null */
function normalizeTime(value: unknown): string | null {
  return typeof value === 'string' && /^\d{2}:\d{2}(:\d{2})?$/.test(value) ? value.slice(0, 5) : null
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
    pickup_address, dropoff_address, customer_phone, truck_time, truck, previous_job_id, customer_notes, size, customer_name, notes, lead_source, amount_paid, duration_minutes,
  } = body

  if (!VALID_JOB_TYPES.includes(job_type as CalendarJobType)) {
    return NextResponse.json({ error: 'Invalid job type' }, { status: 400 })
  }
  if (!event_date) {
    return NextResponse.json({ error: 'Missing required field: event_date' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { error } = await supabase
    .from('calendar_jobs')
    .update({
      job_type,
      event_date,
      event_time: event_time || null,
      is_subcontract: !!is_subcontract,
      company_name: company_name || null,
      pickup_address: pickup_address || null,
      dropoff_address: job_type === 'moving' ? (dropoff_address || null) : null,
      customer_phone: customer_phone || null,
      customer_notes: typeof customer_notes === 'string' && customer_notes.trim() ? customer_notes.trim() : null,
      truck_time: normalizeTime(truck_time),
      truck: TRUCKS.includes(truck as string) ? truck : null,
      previous_job_id: typeof previous_job_id === 'string' && previous_job_id && previous_job_id !== jobId ? previous_job_id : null,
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
