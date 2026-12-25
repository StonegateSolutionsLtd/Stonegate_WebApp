import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { APARTMENT_SIZE_LABELS, MOVE_TYPES, parseLeadSource, sizesFor, type MoveType } from '@/lib/types'

/** What the admin's "Edit details" form sends */
export interface OrderDetailsInput {
  customerName: string
  customerEmail: string
  phone: string
  /** '' keeps an older order without a move type, sized by bedrooms only */
  moveType: MoveType | ''
  moveSize: string
  dateFlex: 'date' | 'today' | 'this_week' | 'not_sure'
  movingDate: string
  /** HH:MM, or '' for no start time */
  movingTime: string
  pickupAddress: string
  pickupFloor: number
  pickupHasElevator: boolean
  dropoffAddress: string
  dropoffFloor: number
  dropoffHasElevator: boolean
  specialNotes: string
  leadSource: string
}

const DATE_FLEX = ['date', 'today', 'this_week', 'not_sure'] as const
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function bad(error: string) {
  return NextResponse.json({ error }, { status: 400 })
}

function floor(value: unknown) {
  const n = Math.round(Number(value))
  return Number.isFinite(n) && n >= 1 && n <= 99 ? n : 1
}

/** Postgres returns TIME as HH:MM:SS; the form uses HH:MM */
const hhmm = (t: string | null | undefined) => (t ? t.slice(0, 5) : null)

/**
 * Saves the admin's edits to a moving order. A new date or time re-arms the customer's day-before reminder
 * and moves the linked calendar job. When the customer already has a confirmation with other details,
 * the response says so, and the admin is offered "Resend confirmation".
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  let body: OrderDetailsInput
  try {
    body = await request.json()
  } catch {
    return bad('Invalid request body')
  }

  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const name = text(body.customerName)
  const email = text(body.customerEmail)
  const phone = text(body.phone)
  const pickup = text(body.pickupAddress)
  const dropoff = text(body.dropoffAddress)
  if (!name) return bad('Enter the customer name')
  if (!EMAIL_RE.test(email)) return bad('Enter a valid email')
  if (!phone) return bad('Enter a phone number')
  if (!pickup) return bad('Enter the pickup address')
  if (!dropoff) return bad('Enter the drop-off address')

  const moveType = body.moveType ?? ''
  if (moveType && !MOVE_TYPES.some(t => t.value === moveType)) return bad('Invalid move type')
  const size = text(body.moveSize)
  if (moveType) {
    const sizes = sizesFor(moveType)
    if (sizes.length && !sizes.some(s => s.value === size)) return bad('Choose a size for the move')
  } else if (size && !(size in APARTMENT_SIZE_LABELS)) {
    return bad('Invalid size')
  }

  if (!DATE_FLEX.includes(body.dateFlex)) return bad('Invalid date option')
  const date = text(body.movingDate)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) return bad('Choose a moving date')
  const time = text(body.movingTime)
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return bad('Invalid start time')

  const supabase = createServiceClient()
  const { data: current } = await supabase.from('orders').select('*').eq('id', orderId).single()
  if (!current) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  const isHome = moveType === 'house' || moveType === 'apartment'
  const next = {
    customer_name: name,
    customer_email: email,
    phone,
    move_type: moveType || null,
    move_size: moveType && moveType !== 'small' ? size : null,
    apartment_size: moveType ? (isHome ? size : null) : (size || null),
    // Admin-entered orders have no date option; "exact date" keeps them that way
    date_flexibility: body.dateFlex === 'date' && current.date_flexibility === null ? null : body.dateFlex,
    moving_date: date,
    moving_time: time || null,
    pickup_address: pickup,
    pickup_floor: floor(body.pickupFloor),
    pickup_has_elevator: !!body.pickupHasElevator,
    dropoff_address: dropoff,
    dropoff_floor: floor(body.dropoffFloor),
    dropoff_has_elevator: !!body.dropoffHasElevator,
    special_notes: text(body.specialNotes) || null,
    lead_source: parseLeadSource(body.leadSource),
  }

  const changed = (k: keyof typeof next) =>
    k === 'moving_time' ? hhmm(current.moving_time) !== next.moving_time : (current[k] ?? null) !== next[k]
  const dateChanged = changed('moving_date') || changed('moving_time') || changed('date_flexibility')
  // Everything the confirmation email shows, and where it goes
  const customerFacing = dateChanged || (['customer_name', 'customer_email', 'move_type', 'move_size', 'apartment_size', 'pickup_address', 'dropoff_address'] as const).some(changed)

  const now = new Date().toISOString()
  const { error } = await supabase
    .from('orders')
    .update({
      ...next,
      ...(dateChanged ? { move_reminder_sent_at: null } : {}),
      ...(customerFacing ? { details_changed_at: now } : {}),
    })
    .eq('id', orderId)
  if (error) {
    console.error('Order details update error:', error)
    return NextResponse.json({ error: 'Failed to save the changes' }, { status: 500 })
  }

  // Keep the order's calendar job on the same day and time
  const jobUpdate: Record<string, string | null> = {}
  if (changed('moving_date')) jobUpdate.event_date = next.moving_date
  if (changed('moving_time') && next.moving_time) jobUpdate.event_time = next.moving_time
  if (changed('customer_name')) jobUpdate.customer_name = next.customer_name
  if (changed('pickup_address')) jobUpdate.pickup_address = next.pickup_address
  if (changed('dropoff_address')) jobUpdate.dropoff_address = next.dropoff_address
  if (changed('phone')) jobUpdate.customer_phone = next.phone
  if (Object.keys(jobUpdate).length) {
    // A move on another day leaves its crew (set per day in Dispatch) behind
    const moved = changed('moving_date') ? { previous_job_id: null, truck_time: null } : {}
    const { data: jobs, error: jobError } = await supabase.from('calendar_jobs').update({ ...jobUpdate, ...moved }).eq('order_id', orderId).select('id')
    if (jobError) console.error('Calendar sync error:', jobError)
    if (changed('moving_date') && jobs?.length) {
      const { error: unlink } = await supabase.from('calendar_jobs').update({ previous_job_id: null }).in('previous_job_id', jobs.map(j => j.id))
      if (unlink) console.error('Crew unlink error:', unlink)
    }
  }

  return NextResponse.json({
    ok: true,
    // The customer was emailed a confirmation that no longer matches
    needsResend: customerFacing && current.status === 'confirmed' && !!current.confirmation_sent_at,
  })
}
