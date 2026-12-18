import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendMoveConfirmation, type MoveEmailOrder } from '@/lib/email'

/**
 * "Resend confirmation": emails the customer their confirmed move again. When the details changed since the
 * last confirmation, the email says they were updated.
 */
export async function POST(_request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const supabase = createServiceClient()
  const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).single()
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'confirmed') return NextResponse.json({ error: 'Only confirmed orders get a confirmation' }, { status: 400 })
  if (!order.customer_email) return NextResponse.json({ error: 'This order has no customer email' }, { status: 400 })

  const updated = !!order.confirmation_sent_at && !!order.details_changed_at
    && new Date(order.details_changed_at) > new Date(order.confirmation_sent_at)

  const { error } = await sendMoveConfirmation(order as MoveEmailOrder, { updated }).catch(e => ({ error: e }))
  if (error) {
    console.error(`Resend confirmation failed for ${orderId}:`, error)
    return NextResponse.json({ error: 'The email could not be sent. Try again.' }, { status: 502 })
  }

  const sentAt = new Date().toISOString()
  await supabase.from('orders').update({ confirmation_sent_at: sentAt }).eq('id', orderId)
  return NextResponse.json({ ok: true, updated, sentAt })
}
