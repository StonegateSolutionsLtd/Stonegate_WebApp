import { createServiceClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Suspense } from 'react'
import StatusSelect from '../_components/StatusSelect'
import DeleteButton from '../_components/DeleteButton'
import AddMovingOrderModal from '../_components/AddMovingOrderModal'
import AddToCalendarButton from '../_components/AddToCalendarButton'
import CopyConfirmationButton from '../_components/CopyConfirmationButton'
import StatusFilter from '../_components/StatusFilter'
import DurationSelect from '../_components/DurationSelect'
import TravelFeeCell from '../_components/TravelFeeCell'
import FollowUpButton from '../_components/FollowUpButton'
import { moveDateShort, moveSummary } from '@/lib/types'
import { durationFor } from '@/lib/scheduling'
import { localDate } from '@/lib/reminders'

export const dynamic = 'force-dynamic'

export default async function MovingOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const supabase = createServiceClient()
  let query = supabase.from('orders').select('*').order('created_at', { ascending: false })
  if (status) query = query.eq('status', status)
  const [{ data: orders }, { data: calendarLinks }] = await Promise.all([
    query,
    supabase.from('calendar_jobs').select('order_id').not('order_id', 'is', null),
  ])
  const onCalendar = new Set((calendarLinks ?? []).map(c => c.order_id))
  const today = localDate(new Date())

  return (
    <div className="mo-wrap" style={{ padding: '24px 20px', maxWidth: '1340px', margin: '0 auto' }}>
      <style>{`
        .mo-table { display: block; }
        .mo-cards { display: none; }
        @media (max-width: 768px) {
          .mo-wrap { padding: 16px 12px !important; }
          .mo-table { display: none; }
          .mo-cards { display: flex; flex-direction: column; gap: 12px; }
        }
      `}</style>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ color: '#431858', fontSize: '20px', fontWeight: 700, margin: 0 }}>
          Moving Orders
          <span style={{ fontSize: '13px', fontWeight: 500, color: '#958690', marginLeft: '8px' }}>
            ({orders?.length ?? 0} total)
          </span>
        </h1>
        <AddMovingOrderModal />
      </div>
      <div style={{ marginBottom: '16px' }}>
        <Suspense><StatusFilter /></Suspense>
      </div>

      {/* Desktop Table */}
      <div className="mo-table" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #F7EFDD', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#431858' }}>
              {['Order #', 'Submitted', 'Customer', 'Move Date', 'Size', 'Duration', 'Status', 'Travel', 'Quote', ''].map((h, i) => (
                <th key={h || i} style={{ padding: '12px 12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'white', letterSpacing: '0.5px', whiteSpace: 'nowrap', borderRadius: i === 0 ? '11px 0 0 0' : i === 9 ? '0 11px 0 0' : undefined }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders?.map((order, i) => {
              const year = new Date(order.created_at).getFullYear()
              const num = String(order.order_number ?? (i + 1)).padStart(4, '0')
              const orderNum = `SG-${year}-${num}`
              const sizeLabel = moveSummary(order.move_type, order.move_size, order.apartment_size)
              return (
                <tr key={order.id} style={{ borderBottom: '1px solid #F7EFDD' }}>
                  <td style={{ padding: '14px 12px', fontSize: '13px', fontWeight: 700, color: '#431858', whiteSpace: 'nowrap' }}>{orderNum}</td>
                  <td style={{ padding: '14px 12px', fontSize: '13px', color: '#655560', whiteSpace: 'nowrap' }}>{new Date(order.created_at).toLocaleDateString('en-CA')}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#2A1023' }}>{order.customer_name}</div>
                    <div style={{ fontSize: '12px', color: '#958690' }}>{order.customer_email}</div>
                    <div style={{ fontSize: '12px', color: '#958690' }}>{order.phone}</div>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: '13px', color: '#2A1023', whiteSpace: 'nowrap' }}>{moveDateShort(order.date_flexibility, order.moving_date)}</td>
                  <td style={{ padding: '14px 12px', fontSize: '13px', color: '#655560', whiteSpace: 'nowrap' }}>{sizeLabel}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <DurationSelect orderId={order.id} current={durationFor('moving', order.duration_minutes)} apiPath="/api/admin/orders" />
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                      <StatusSelect orderId={order.id} current={order.status} apiPath="/api/admin/orders" emailsOnConfirm={!order.confirmation_sent_at} />
                      {order.status === 'pending' && <FollowUpButton orderId={order.id} current={order.follow_up_date ?? null} today={today} />}
                    </div>
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <TravelFeeCell orderId={order.id} estimate={order.travel_estimate ?? null} fee={order.travel_fee ?? null} />
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    {order.estimated_price != null ? (
                      <span style={{ background: '#EDE0C6', color: '#431858', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>${Number(order.estimated_price).toFixed(2)}</span>
                    ) : (
                      <span style={{ background: '#F7EFDD', color: '#958690', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>Pending</span>
                    )}
                  </td>
                  <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '96px 96px auto', gap: '8px', alignItems: 'center' }}>
                        {order.estimated_price != null && (
                          <Link href={`/admin/quote/${order.id}/print`} target="_blank" style={{ background: 'white', color: '#431858', padding: '7px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', border: '1.5px solid #431858', textAlign: 'center', boxSizing: 'border-box' }}>
                            View PDF
                          </Link>
                        )}
                        <Link href={`/admin/quote/${order.id}`} style={{ background: '#431858', color: 'white', padding: '7px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', textAlign: 'center', boxSizing: 'border-box', gridColumn: order.estimated_price != null ? undefined : '1 / 3' }}>
                          {order.estimated_price != null ? 'Edit' : 'Generate Quote'}
                        </Link>
                        <DeleteButton orderId={order.id} customerName={order.customer_name} apiPath="/api/admin/orders" />
                        <Link href={`/admin/orders/${order.id}`} style={{ gridColumn: '1 / 3', background: 'white', color: '#431858', padding: '7px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', border: '1.5px solid #EBE2D6', textAlign: 'center', boxSizing: 'border-box' }}>
                          Details
                        </Link>
                      </div>
                      {order.status === 'confirmed' && (
                        <AddToCalendarButton
                          alreadyAdded={onCalendar.has(order.id)}
                          payload={{
                            job_type: 'moving',
                            event_date: order.moving_date,
                            event_time: order.moving_time,
                            pickup_address: order.pickup_address,
                            dropoff_address: order.dropoff_address,
                            customer_phone: order.phone,
                            customer_notes: order.special_notes,
                            size: order.apartment_size,
                            notes: order.move_type && !order.apartment_size ? sizeLabel : undefined,
                            customer_name: order.customer_name,
                            duration_minutes: order.duration_minutes,
                            lead_source: order.lead_source,
                            order_id: order.id,
                          }}
                        />
                      )}
                      {order.status === 'confirmed' && <CopyConfirmationButton order={order} />}
                    </div>
                  </td>
                </tr>
              )
            })}
            {(!orders || orders.length === 0) && (
              <tr><td colSpan={10} style={{ padding: '48px', textAlign: 'center', color: '#958690', fontSize: '14px' }}>No moving orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mo-cards">
        {(!orders || orders.length === 0) && (
          <p style={{ textAlign: 'center', color: '#958690', fontSize: '14px', padding: '32px 0' }}>No moving orders yet.</p>
        )}
        {orders?.map((order, i) => {
          const year = new Date(order.created_at).getFullYear()
          const num = String(order.order_number ?? (i + 1)).padStart(4, '0')
          const orderNum = `SG-${year}-${num}`
          const sizeLabel = moveSummary(order.move_type, order.move_size, order.apartment_size)
          return (
            <div key={order.id} style={{ background: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #F7EFDD' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#431858' }}>{orderNum}</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <DurationSelect orderId={order.id} current={durationFor('moving', order.duration_minutes)} apiPath="/api/admin/orders" />
                  <StatusSelect orderId={order.id} current={order.status} apiPath="/api/admin/orders" emailsOnConfirm={!order.confirmation_sent_at} />
                  {order.status === 'pending' && <FollowUpButton orderId={order.id} current={order.follow_up_date ?? null} today={today} />}
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: '#2A1023' }}>{order.customer_name}</div>
                <div style={{ fontSize: '12px', color: '#958690' }}>{order.customer_email}</div>
                <div style={{ fontSize: '12px', color: '#958690' }}>{order.phone}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#958690', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '2px' }}>MOVE DATE</div>
                  <div style={{ fontSize: '13px', color: '#2A1023' }}>{moveDateShort(order.date_flexibility, order.moving_date)}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#958690', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '2px' }}>SIZE</div>
                  <div style={{ fontSize: '13px', color: '#2A1023' }}>{sizeLabel}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#958690', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '2px' }}>SUBMITTED</div>
                  <div style={{ fontSize: '13px', color: '#2A1023' }}>{new Date(order.created_at).toLocaleDateString('en-CA')}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#958690', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '2px' }}>QUOTE</div>
                  {order.estimated_price != null ? (
                    <span style={{ background: '#EDE0C6', color: '#431858', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>${Number(order.estimated_price).toFixed(2)}</span>
                  ) : (
                    <span style={{ background: '#F7EFDD', color: '#958690', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>Pending</span>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#958690', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '2px' }}>TRAVEL</div>
                  <TravelFeeCell orderId={order.id} estimate={order.travel_estimate ?? null} fee={order.travel_fee ?? null} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #F7EFDD', paddingTop: '12px' }}>
                <Link href={`/admin/orders/${order.id}`} style={{ flex: 1, background: 'white', color: '#431858', padding: '9px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', textAlign: 'center', border: '1.5px solid #EBE2D6' }}>
                  Details
                </Link>
                {order.estimated_price != null && (
                  <Link href={`/admin/quote/${order.id}/print`} target="_blank" style={{ flex: 1, background: 'white', color: '#431858', padding: '9px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', textAlign: 'center', border: '1.5px solid #431858' }}>
                    View PDF
                  </Link>
                )}
                <Link href={`/admin/quote/${order.id}`} style={{ flex: 1, background: '#431858', color: 'white', padding: '9px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', textAlign: 'center' }}>
                  {order.estimated_price != null ? 'Edit' : 'Generate Quote'}
                </Link>
                <DeleteButton orderId={order.id} customerName={order.customer_name} apiPath="/api/admin/orders" />
              </div>
              {order.status === 'confirmed' && (
                <div style={{ marginTop: '8px' }}>
                  <AddToCalendarButton
                    alreadyAdded={onCalendar.has(order.id)}
                    payload={{
                      job_type: 'moving',
                      event_date: order.moving_date,
                      event_time: order.moving_time,
                      pickup_address: order.pickup_address,
                      dropoff_address: order.dropoff_address,
                      customer_phone: order.phone,
                      customer_notes: order.special_notes,
                      size: order.apartment_size,
                      notes: order.move_type && !order.apartment_size ? sizeLabel : undefined,
                      customer_name: order.customer_name,
                      duration_minutes: order.duration_minutes,
                      lead_source: order.lead_source,
                      order_id: order.id,
                    }}
                  />
                  <div style={{ marginTop: '8px' }}>
                    <CopyConfirmationButton order={order} fullWidth />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
