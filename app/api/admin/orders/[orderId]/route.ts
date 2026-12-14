import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendMoveConfirmation, type MoveEmailOrder } from '@/lib/email'

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  const { status, duration_minutes, follow_up_date } = await request.json()

  const update: { status?: string; duration_minutes?: number; follow_up_date?: string | null; follow_up_last_sent_at?: null } = {}

  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    update.status = status
  }

  if (duration_minutes !== undefined) {
    const mins = Number(duration_minutes)
    if (!Number.isFinite(mins) || mins <= 0 || mins > 960) {
      return NextResponse.json({ error: 'Invalid duration' }, { status: 400 })
    }
    update.duration_minutes = Math.round(mins)
  }

  // A date marks the lead for follow-up (reminders restart from it); null removes the mark
  if (follow_up_date !== undefined) {
    if (follow_up_date !== null && !(typeof follow_up_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(follow_up_date) && !isNaN(Date.parse(follow_up_date)))) {
      return NextResponse.json({ error: 'Invalid follow-up date' }, { status: 400 })
    }
    update.follow_up_date = follow_up_date
    update.follow_up_last_sent_at = null
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { error } = await supabase
    .from('orders')
    .update(update)
    .eq('id', orderId)

  if (error) {
    console.error('Status update error:', error)
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
  }

  const confirmationEmailed = update.status === 'confirmed' ? await emailConfirmation(supabase, orderId) : undefined
  return NextResponse.json({ ok: true, confirmationEmailed })
}

/**
 * The first time an order is confirmed, email the customer. The send is claimed first so a double click
 * cannot send it twice; if Resend fails the claim is given back and confirming again retries.
 */
async function emailConfirmation(supabase: ReturnType<typeof createServiceClient>, orderId: string): Promise<boolean> {
  const sentAt = new Date().toISOString()
  const { data } = await supabase
    .from('orders')
    .update({ confirmation_sent_at: sentAt })
    .eq('id', orderId)
    .is('confirmation_sent_at', null)
    .select('*')
  const order = data?.[0] as MoveEmailOrder | undefined
  if (!order) return false
  if (!order.customer_email) return false

  const { error } = await sendMoveConfirmation(order).catch(e => ({ error: e }))
  if (error) {
    console.error(`Confirmation email failed for ${orderId}:`, error)
    await supabase.from('orders').update({ confirmation_sent_at: null }).eq('id', orderId)
    return false
  }
  return true
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  const supabase = createServiceClient()

  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', orderId)

  if (error) {
    console.error('Order delete error:', error)
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
