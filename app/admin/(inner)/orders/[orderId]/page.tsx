import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { LEAD_SOURCES, moveDateLabel, moveSummary } from '@/lib/types'
import { durationFor } from '@/lib/scheduling'
import { DEFAULT_JOB_HOURS } from '@/lib/travel-fee-info'
import TravelFeePanel from '@/components/admin/TravelFeePanel'
import FollowUpButton from '../../_components/FollowUpButton'
import EditOrderModal from '../../_components/EditOrderModal'
import ResendConfirmationButton from '../../_components/ResendConfirmationButton'
import { localDate, moveReminderAt, nextFollowUpDate, TIME_ZONE } from '@/lib/reminders'

export const dynamic = 'force-dynamic'

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  pending: { bg: '#FDF1D6', fg: '#8A5A00' },
  confirmed: { bg: '#D1FAE5', fg: '#065F46' },
  completed: { bg: '#E3EEF9', fg: '#1F4E79' },
  cancelled: { bg: '#F5E1E1', fg: '#8A1F1F' },
}

const card: React.CSSProperties = { background: 'white', borderRadius: '12px', padding: '20px 22px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }
const heading: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px', margin: '0 0 12px' }
const mapLink = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: '12px', padding: '6px 0', fontSize: '13.5px', borderBottom: '1px solid #F7EFDD' }}>
      <span style={{ color: '#958690', width: '110px', flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#2A1023', fontWeight: 500, minWidth: 0, overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  )
}

/** Everything about one moving request in one place, read-only; the quote is made on the quote page */
export default async function OrderDetailsPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const supabase = createServiceClient()
  const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).single()
  if (!order) notFound()

  const year = new Date(order.created_at).getFullYear()
  const orderNum = `SG-${year}-${String(order.order_number ?? '-').padStart(4, '0')}`
  const status = STATUS_COLORS[order.status] ?? { bg: '#F7EFDD', fg: '#655560' }
  const durationMin = durationFor('moving', order.duration_minutes)
  const jobHours = order.estimated_hours ?? (order.duration_minutes ? order.duration_minutes / 60 : DEFAULT_JOB_HOURS)
  const leadSource = LEAD_SOURCES.find(s => s.value === order.lead_source)?.label
  const hasQuote = order.estimated_price != null
  const now = new Date()
  const today = localDate(now)
  const when = (iso: string) => new Date(iso).toLocaleString('en-CA', { timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' })
  const nextFollowUp = nextFollowUpDate(order, now)
  const reminderAt = moveReminderAt(order)
  // The customer's confirmation shows details that were changed afterwards
  const confirmationOutdated = !!order.confirmation_sent_at && !!order.details_changed_at
    && new Date(order.details_changed_at) > new Date(order.confirmation_sent_at)

  return (
    <div style={{ padding: '24px 20px', maxWidth: '1100px', margin: '0 auto' }}>
      <style>{`
        .od-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
        @media (max-width: 768px) { .od-grid { grid-template-columns: 1fr; } }
      `}</style>

      <Link href="/admin/dashboard" style={{ color: '#655560', fontSize: '13px', textDecoration: 'none' }}>← Moving Orders</Link>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', margin: '10px 0 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <h1 style={{ color: '#431858', fontSize: '20px', fontWeight: 700, margin: 0 }}>{orderNum}</h1>
          <span style={{ background: status.bg, color: status.fg, padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, textTransform: 'capitalize' }}>{order.status}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <EditOrderModal order={order} />
          {hasQuote && (
            <Link href={`/admin/quote/${order.id}/print`} target="_blank" style={{ background: 'white', color: '#431858', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', border: '1.5px solid #431858' }}>
              View PDF
            </Link>
          )}
          <Link href={`/admin/quote/${order.id}`} style={{ background: '#431858', color: 'white', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>
            {hasQuote ? 'Edit Quote' : 'Generate Quote'}
          </Link>
        </div>
      </div>

      <div className="od-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section style={card}>
            <h2 style={heading}>CUSTOMER</h2>
            <Row label="Name">{order.customer_name}</Row>
            <Row label="Email"><a href={`mailto:${order.customer_email}`} style={{ color: '#431858' }}>{order.customer_email}</a></Row>
            <Row label="Phone"><a href={`tel:${order.phone}`} style={{ color: '#431858' }}>{order.phone}</a></Row>
            {leadSource && <Row label="Found us via">{leadSource}</Row>}
            <Row label="Submitted">{new Date(order.created_at).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Vancouver' })}</Row>
          </section>

          <section style={card}>
            <h2 style={heading}>MOVE</h2>
            <Row label="Move">{moveSummary(order.move_type, order.move_size, order.apartment_size)}</Row>
            <Row label="Date">{moveDateLabel(order.date_flexibility, order.moving_date, order.moving_time)}</Row>
            <Row label="Job length">{durationMin / 60} h (calendar)</Row>
            <Row label="From"><a href={mapLink(order.pickup_address)} target="_blank" rel="noreferrer" style={{ color: '#431858' }}>{order.pickup_address}</a></Row>
            {!order.move_type && <Row label="Pickup floor">{`${order.pickup_floor}${order.pickup_has_elevator ? ', elevator' : ', no elevator'}`}</Row>}
            <Row label="To"><a href={mapLink(order.dropoff_address)} target="_blank" rel="noreferrer" style={{ color: '#431858' }}>{order.dropoff_address}</a></Row>
            {!order.move_type && <Row label="Drop-off floor">{`${order.dropoff_floor}${order.dropoff_has_elevator ? ', elevator' : ', no elevator'}`}</Row>}
            {order.special_notes && (
              <div style={{ marginTop: '12px', padding: '10px 12px', background: '#F7EFDD', borderRadius: '8px', fontSize: '13px', color: '#655560', whiteSpace: 'pre-wrap' }}>
                <strong>Notes:</strong> {order.special_notes}
              </div>
            )}
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section style={card}>
            <h2 style={heading}>QUOTE</h2>
            {hasQuote ? (
              <>
                <Row label="Total">${Number(order.estimated_price).toFixed(2)}</Row>
                {order.quote_type !== 'detailed' && order.hourly_rate != null && <Row label="Rate">${Number(order.hourly_rate).toFixed(2)}/hr × {order.estimated_hours} h</Row>}
                {order.quote_type !== 'detailed' && Number(order.additional_fees) > 0 && <Row label="Extra fees">${Number(order.additional_fees).toFixed(2)}</Row>}
                {order.quote_type !== 'detailed' && <Row label="Travel">{order.quote_travel_fee != null ? `$${Number(order.quote_travel_fee).toFixed(2)} charged` : 'Included (not charged)'}</Row>}
                {order.quote_type === 'detailed' && <Row label="Type">Detailed quote</Row>}
              </>
            ) : (
              <p style={{ fontSize: '13px', color: '#958690', margin: 0 }}>No quote yet.</p>
            )}
          </section>

          <section style={card}>
            <h2 style={heading}>FOLLOW-UP &amp; EMAILS</h2>
            {order.status === 'pending' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 0 10px' }}>
                <FollowUpButton orderId={order.id} current={order.follow_up_date ?? null} today={today} />
                {nextFollowUp && <span style={{ fontSize: '12.5px', color: '#958690' }}>Next reminder to orders@: {nextFollowUp}</span>}
              </div>
            )}
            {order.follow_up_last_sent_at && <Row label="Last follow-up">{when(order.follow_up_last_sent_at)}</Row>}
            <Row label="Confirmation">{order.confirmation_sent_at ? `Emailed ${when(order.confirmation_sent_at)}` : 'Not sent (sent when the order is confirmed)'}</Row>
            {order.status === 'confirmed' && order.customer_email && (
              <div style={{ padding: '10px 0 6px' }}>
                {confirmationOutdated && (
                  <p style={{ margin: '0 0 10px', padding: '9px 12px', background: '#FDF1D6', color: '#8A5A00', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600 }}>
                    Details changed on {when(order.details_changed_at)}, after the confirmation was emailed. The customer still has the old details.
                  </p>
                )}
                <ResendConfirmationButton orderId={order.id} customerEmail={order.customer_email} updated={confirmationOutdated} label={confirmationOutdated ? 'Send updated confirmation' : 'Resend confirmation'} />
              </div>
            )}
            <Row label="Move reminder">
              {order.move_reminder_sent_at ? `Emailed ${when(order.move_reminder_sent_at)}`
                : !reminderAt ? 'No fixed move date'
                : order.status === 'confirmed' ? `Scheduled ${when(reminderAt.toISOString())}`
                : 'Sent once the order is confirmed'}
            </Row>
            {order.status === 'completed' && (
              <Row label="After move">{order.post_move_follow_up_sent_at ? `Reminder sent ${when(order.post_move_follow_up_sent_at)}` : 'Reminder the day after the move'}</Row>
            )}
          </section>

          <section style={{ ...card, paddingTop: '4px' }}>
            <TravelFeePanel orderId={order.id} initial={order.travel_estimate ?? null} initialFee={order.travel_fee ?? null} initialStart={order.moving_time} jobHours={jobHours} />
          </section>
        </div>
      </div>
    </div>
  )
}
