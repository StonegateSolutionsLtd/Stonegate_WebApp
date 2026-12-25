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

/** The jobs on one day (`?date=YYYY-MM-DD`), earliest first: the choices for "same crew as an earlier job" */
export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get('date') ?? ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('calendar_jobs')
    .select('id, job_type, event_time, customer_name, pickup_address, dropoff_address, truck')
    .eq('event_date', date)
    .order('event_time', { ascending: true, nullsFirst: false })
  if (error) {
    console.error('Calendar day list error:', error)
    return NextResponse.json({ error: 'Failed to load the day' }, { status: 500 })
  }
  return NextResponse.json({ jobs: data ?? [] })
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const {
    job_type, event_date, event_time, is_subcontract, company_name,
    pickup_address, dropoff_address, customer_phone, truck_time, truck, previous_job_id, customer_notes, size, customer_name, notes, lead_source, amount_paid, order_id, service_order_id, duration_minutes,
  } = body

  if (!VALID_JOB_TYPES.includes(job_type as CalendarJobType)) {
    return NextResponse.json({ error: 'Invalid job type' }, { status: 400 })
  }
  if (!event_date) {
    return NextResponse.json({ error: 'Missing required field: event_date' }, { status: 400 })
  }

  const supabase = createServiceClient()

  const { data: job, error } = await supabase
    .from('calendar_jobs')
    .insert({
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
      previous_job_id: typeof previous_job_id === 'string' && previous_job_id ? previous_job_id : null,
      size: size || null,
      customer_name: customer_name || null,
      notes: notes || null,
      lead_source: parseLeadSource(lead_source),
      amount_paid: parseAmount(amount_paid),
      duration_minutes: normalizeDuration(duration_minutes),
      order_id: order_id || null,
      service_order_id: service_order_id || null,
    })
    .select('id')
    .single()

  if (error || !job) {
    console.error('Calendar job insert error:', error)
    return NextResponse.json({ error: 'Failed to save calendar job' }, { status: 500 })
  }

  return NextResponse.json({ jobId: job.id }, { status: 201 })
}
