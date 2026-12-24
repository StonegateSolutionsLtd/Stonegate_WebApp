import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { estimateTravel } from '@/lib/travel-fee'
import { isManualTravelFee } from '@/lib/travel-fee-info'

/** Recalculates and saves an order's travel fee; the body may override the start time and the job hours */
export async function POST(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const body: { startTime?: string; jobHours?: number } = await request.json().catch(() => ({}))
  const supabase = createServiceClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select('pickup_address, dropoff_address, moving_date, moving_time, estimated_hours, duration_minutes, travel_fee, travel_estimate')
    .eq('id', orderId)
    .single()
  if (error || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  const startTime = body.startTime && /^\d{2}:\d{2}$/.test(body.startTime) ? body.startTime : order.moving_time
  const jobHours = typeof body.jobHours === 'number' && body.jobHours > 0 && body.jobHours <= 24
    ? body.jobHours
    : order.estimated_hours ?? (order.duration_minutes ? order.duration_minutes / 60 : null)

  const estimate = await estimateTravel({
    pickup: order.pickup_address,
    dropoff: order.dropoff_address,
    date: order.moving_date,
    startTime,
    jobHours,
  })
  if (!estimate) {
    return NextResponse.json({ error: 'Could not calculate the drive. Check both addresses.' }, { status: 422 })
  }

  // A fee the admin set by hand stays; only the drive details are refreshed
  const manual = isManualTravelFee(order.travel_fee, order.travel_estimate)
  const fee = manual ? Number(order.travel_fee) : estimate.fee
  const { error: updateError } = await supabase
    .from('orders')
    .update({ travel_fee: fee, travel_estimate: estimate })
    .eq('id', orderId)
  if (updateError) {
    console.error('Travel fee update error:', updateError)
    return NextResponse.json({ error: 'Failed to save the travel fee' }, { status: 500 })
  }
  return NextResponse.json({ estimate, fee })
}

/**
 * Sets the travel fee by hand. `{ fee: 120 }` overrides the calculated amount;
 * `{ fee: null }` goes back to the calculated one (none if the drive was never calculated).
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const body: { fee?: unknown } = await request.json().catch(() => ({}))
  const supabase = createServiceClient()

  const { data: order } = await supabase.from('orders').select('travel_estimate').eq('id', orderId).single()
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  let fee: number | null
  if (body.fee === null) {
    fee = typeof order.travel_estimate?.fee === 'number' ? order.travel_estimate.fee : null
  } else {
    const n = Number(body.fee)
    if (!Number.isFinite(n) || n < 0 || n > 10000) return NextResponse.json({ error: 'Enter an amount from $0 to $10,000' }, { status: 400 })
    fee = Math.round(n * 100) / 100
  }

  const { error } = await supabase.from('orders').update({ travel_fee: fee }).eq('id', orderId)
  if (error) {
    console.error('Manual travel fee error:', error)
    return NextResponse.json({ error: 'Failed to save the travel fee' }, { status: 500 })
  }
  return NextResponse.json({ fee })
}
