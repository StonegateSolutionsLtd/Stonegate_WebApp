import Link from 'next/link'
import { createServiceClient } from '@/lib/supabase/server'
import { moveDateLabel, moveDateShort, moveSummary, orderNumberLabel } from '@/lib/types'
import {
  addDays, FOLLOW_UP_EVERY_DAYS, localDate, moveReminderAt, nextFollowUpDate, OWNER_REMINDER_HOUR,
  POST_MOVE_CATCH_UP_DAYS, TIME_ZONE, type ReminderOrder,
} from '@/lib/reminders'
import FollowUpButton from '../_components/FollowUpButton'
import StatusSelect from '../_components/StatusSelect'

export const dynamic = 'force-dynamic'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Order = ReminderOrder & Record<string, any>

const card: React.CSSProperties = { background: 'white', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #F7EFDD', overflow: 'hidden' }
const sectionTitle: React.CSSProperties = { color: '#431858', fontSize: '15px', fontWeight: 700, margin: '28px 0 4px' }
const sectionNote: React.CSSProperties = { color: '#958690', fontSize: '12.5px', margin: '0 0 12px' }
const label: React.CSSProperties = { fontSize: '10px', color: '#958690', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '2px' }
const value: React.CSSProperties = { fontSize: '13px', color: '#2A1023' }

function dayLabel(date: string, today: string) {
  if (date === today) return 'Today'
  if (date === addDays(today, 1)) return 'Tomorrow'
  if (date === addDays(today, -1)) return 'Yesterday'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })
}

function when(iso: string) {
  return new Date(iso).toLocaleString('en-CA', { timeZone: TIME_ZONE, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function Customer({ order }: { order: Order }) {
  return (
    <div style={{ minWidth: 0 }}>
      <Link href={`/admin/orders/${order.id}`} style={{ fontSize: '14px', fontWeight: 700, color: '#2A1023', textDecoration: 'none' }}>
        {order.customer_name}
      </Link>
      <span style={{ fontSize: '12px', color: '#958690', marginLeft: '6px' }}>{orderNumberLabel(order.created_at, order.order_number)}</span>
      <div style={{ fontSize: '12.5px', marginTop: '2px' }}>
        <a href={`tel:${order.phone}`} style={{ color: '#431858' }}>{order.phone}</a>
        <span style={{ color: '#C9B8C2' }}> | </span>
        <a href={`mailto:${order.customer_email}`} style={{ color: '#431858', overflowWrap: 'anywhere' }}>{order.customer_email}</a>
      </div>
    </div>
  )
}

function Field({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={label}>{name}</div>
      <div style={value}>{children}</div>
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p style={{ padding: '24px', textAlign: 'center', color: '#958690', fontSize: '13.5px', margin: 0 }}>{children}</p>
}

export default async function FollowUpsPage() {
  const now = new Date()
  const today = localDate(now)
  const supabase = createServiceClient()

  const [{ data: leadRows }, { data: movedRows }, { data: upcomingRows }] = await Promise.all([
    supabase.from('orders').select('*').eq('status', 'pending').not('follow_up_date', 'is', null),
    supabase.from('orders').select('*').eq('status', 'completed')
      .gte('moving_date', addDays(today, -POST_MOVE_CATCH_UP_DAYS)).lt('moving_date', today)
      .order('moving_date', { ascending: false }),
    supabase.from('orders').select('*').eq('status', 'confirmed').gte('moving_date', today)
      .order('moving_date', { ascending: true }).order('moving_time', { ascending: true, nullsFirst: false }),
  ])

  const leads = ((leadRows ?? []) as Order[])
    .map(o => ({ order: o, next: nextFollowUpDate(o, now)! }))
    .sort((a, b) => a.next.localeCompare(b.next))
  const moved = (movedRows ?? []) as Order[]
  const upcoming = (upcomingRows ?? []) as Order[]

  return (
    <div className="fu-wrap" style={{ padding: '24px 20px', maxWidth: '1100px', margin: '0 auto' }}>
      <style>{`
        .fu-row { display: grid; grid-template-columns: minmax(220px, 1.4fr) repeat(3, minmax(110px, 1fr)) auto; gap: 16px; align-items: center; padding: 14px 18px; border-bottom: 1px solid #F7EFDD; }
        .fu-row:last-child { border-bottom: none; }
        .fu-actions { display: flex; gap: 8px; align-items: center; justify-content: flex-end; flex-wrap: wrap; }
        @media (max-width: 860px) {
          .fu-wrap { padding: 16px 12px !important; }
          .fu-row { grid-template-columns: 1fr 1fr; }
          .fu-row > :first-child { grid-column: 1 / -1; }
          .fu-actions { grid-column: 1 / -1; justify-content: flex-start; }
        }
      `}</style>

      <h1 style={{ color: '#431858', fontSize: '20px', fontWeight: 700, margin: 0 }}>Follow-ups</h1>
      <p style={{ color: '#655560', fontSize: '13px', margin: '6px 0 0', maxWidth: '640px', lineHeight: 1.5 }}>
        Reminders go to orders@stonegatemoving.com at {OWNER_REMINDER_HOUR}:00 AM. Mark a lead with <strong>+ Follow up</strong> on the Moving Orders page.
      </p>

      <h2 style={sectionTitle}>Leads to follow up ({leads.length})</h2>
      <p style={sectionNote}>A reminder from the follow-up date, then every {FOLLOW_UP_EVERY_DAYS} days until the order is confirmed, completed or cancelled.</p>
      <div style={card}>
        {leads.length === 0 && <Empty>No leads marked for follow-up.</Empty>}
        {leads.map(({ order, next }) => (
          <div key={order.id} className="fu-row">
            <Customer order={order} />
            <Field name="MOVE">{moveDateShort(order.date_flexibility, order.moving_date)}</Field>
            <Field name="QUOTE">{order.estimated_price != null ? `$${Number(order.estimated_price).toFixed(2)}` : 'No quote yet'}</Field>
            <Field name="NEXT REMINDER">
              <span style={{ fontWeight: next <= today ? 700 : 400, color: next < today ? '#8A5A00' : undefined }}>{dayLabel(next, today)}</span>
              {order.follow_up_last_sent_at && (
                <div style={{ fontSize: '11.5px', color: '#958690' }}>Last sent {when(order.follow_up_last_sent_at)}</div>
              )}
            </Field>
            <div className="fu-actions">
              <FollowUpButton orderId={order.id} current={order.follow_up_date} today={today} />
              <StatusSelect orderId={order.id} current={order.status} apiPath="/api/admin/orders" emailsOnConfirm={!order.confirmation_sent_at} />
            </div>
          </div>
        ))}
      </div>

      <h2 style={sectionTitle}>Follow up after the move ({moved.length})</h2>
      <p style={sectionNote}>Completed moves from the last {POST_MOVE_CATCH_UP_DAYS} days. One reminder goes out the day after each move.</p>
      <div style={card}>
        {moved.length === 0 && <Empty>No completed moves in the last {POST_MOVE_CATCH_UP_DAYS} days.</Empty>}
        {moved.map(order => (
          <div key={order.id} className="fu-row">
            <Customer order={order} />
            <Field name="MOVED">{dayLabel(order.moving_date!, today)}</Field>
            <Field name="MOVE">{moveSummary(order.move_type, order.move_size, order.apartment_size)}</Field>
            <Field name="REMINDER">{order.post_move_follow_up_sent_at ? `Sent ${when(order.post_move_follow_up_sent_at)}` : `Due at ${OWNER_REMINDER_HOUR}:00 AM`}</Field>
            <div className="fu-actions">
              <Link href={`/admin/orders/${order.id}`} style={{ color: '#431858', fontSize: '13px', fontWeight: 600 }}>Details</Link>
            </div>
          </div>
        ))}
      </div>

      <h2 style={sectionTitle}>Upcoming confirmed moves ({upcoming.length})</h2>
      <p style={sectionNote}>The customer is emailed when the move is confirmed, and again 24 hours before it starts.</p>
      <div style={card}>
        {upcoming.length === 0 && <Empty>No confirmed moves coming up.</Empty>}
        {upcoming.map(order => {
          const reminderAt = moveReminderAt(order)
          return (
            <div key={order.id} className="fu-row">
              <Customer order={order} />
              <Field name="MOVE">{moveDateLabel(order.date_flexibility, order.moving_date, order.moving_time)}</Field>
              <Field name="CONFIRMATION EMAIL">{order.confirmation_sent_at ? `Sent ${when(order.confirmation_sent_at)}` : 'Not sent'}</Field>
              <Field name="24H REMINDER">
                {order.move_reminder_sent_at ? `Sent ${when(order.move_reminder_sent_at)}`
                  : !reminderAt ? 'No fixed date'
                  : order.confirmation_sent_at && new Date(order.confirmation_sent_at) >= reminderAt ? 'Skipped (confirmed within 24h)'
                  : reminderAt <= now ? 'Sending shortly'
                  : `${when(reminderAt.toISOString())}${order.moving_time ? '' : ' (no start time)'}`}
              </Field>
              <div className="fu-actions">
                <StatusSelect orderId={order.id} current={order.status} apiPath="/api/admin/orders" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
