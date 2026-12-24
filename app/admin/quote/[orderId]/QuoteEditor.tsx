'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { moveDateLabel, moveSummary } from '@/lib/types'
import type { DetailedQuoteInputs } from '@/lib/quote-pricing'
import { useDetailedQuoteState } from '@/components/admin/useDetailedQuoteState'
import { DetailedQuoteForm } from '@/components/admin/DetailedQuoteForm'
import { DEFAULT_JOB_HOURS, isManualTravelFee, type TravelEstimate } from '@/lib/travel-fee-info'
import TravelFeePanel from '@/components/admin/TravelFeePanel'

interface Order {
  id: string
  order_number: number | null
  customer_name: string
  customer_email: string
  phone: string
  pickup_address: string
  pickup_floor: number
  pickup_has_elevator: boolean
  dropoff_address: string
  dropoff_floor: number
  dropoff_has_elevator: boolean
  apartment_size: string | null
  /** Set on free estimate requests; older and admin-entered orders have none */
  move_type: string | null
  move_size: string | null
  date_flexibility: string | null
  moving_date: string
  moving_time: string | null
  special_notes: string | null
  status: string
  hourly_rate: number | null
  estimated_hours: number | null
  additional_fees: number | null
  estimated_price: number | null
  quote_type: string | null
  quote_details: { inputs: DetailedQuoteInputs } | null
  duration_minutes: number | null
  travel_fee: number | null
  travel_estimate: TravelEstimate | null
  quote_travel_fee: number | null
  created_at: string
}

export default function QuoteEditor({ order }: { order: Order }) {
  const [tab, setTab] = useState<'standard' | 'detailed'>(order.quote_type === 'detailed' ? 'detailed' : 'standard')

  const [rate, setRate] = useState(order.hourly_rate?.toString() ?? '80')
  const [hours, setHours] = useState(order.estimated_hours?.toString() ?? '')
  const [fees, setFees] = useState(order.additional_fees?.toString() ?? '0')

  const { inputs: detailedInputs, result: detailedResult, formProps: detailedFormProps } =
    useDetailedQuoteState(order.quote_details?.inputs)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  // Travel fee: recalculated with the start time and the hours entered here
  const jobHoursForTravel = (parseFloat(hours) || 0) > 0
    ? parseFloat(hours)
    : order.estimated_hours ?? (order.duration_minutes ? order.duration_minutes / 60 : DEFAULT_JOB_HOURS)

  const year = new Date(order.created_at).getFullYear()
  const num = String(order.order_number ?? '-').padStart(4, '0')
  const orderNum = `SG-${year}-${num}`
  const sizeLabel = moveSummary(order.move_type, order.move_size, order.apartment_size)

  const parsedRate = parseFloat(rate) || 0
  const parsedHours = parseFloat(hours) || 0
  const parsedFees = parseFloat(fees) || 0

  // Travel is charged only when ticked; otherwise the quote shows it as included
  const [travelEstimate, setTravelEstimate] = useState<TravelEstimate | null>(order.travel_estimate ?? null)
  const [travelFee, setTravelFee] = useState<number | null>(order.travel_fee == null ? null : Number(order.travel_fee))
  const travelManual = isManualTravelFee(travelFee, travelEstimate)
  const [includeTravel, setIncludeTravel] = useState(order.quote_travel_fee != null)
  const travelCharge = includeTravel && travelFee != null ? travelFee : 0
  const total = Math.round((parsedRate * parsedHours + parsedFees + travelCharge) * 100) / 100

  async function handleSaveAndPrint() {
    setError('')

    if (tab === 'standard') {
      const r = parseFloat(rate)
      const h = parseFloat(hours)
      const f = parseFloat(fees)
      if (isNaN(r) || r <= 0) { setError('Enter a valid hourly rate'); return }
      if (isNaN(h) || h <= 0) { setError('Enter valid hours'); return }
      if (isNaN(f) || f < 0) { setError('Additional fees cannot be negative'); return }

      setSaving(true)
      const res = await fetch(`/api/admin/quote/${order.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote_type: 'standard', hourly_rate: r, estimated_hours: h, additional_fees: f, include_travel: includeTravel && travelFee != null }),
      })
      if (res.ok) {
        router.refresh()
        window.open(`/admin/quote/${order.id}/print`, '_blank')
      } else {
        setError('Failed to save. Try again.')
      }
      setSaving(false)
      return
    }

    if (detailedResult.total <= 0) { setError('Enter at least one quote detail'); return }

    setSaving(true)
    const res = await fetch(`/api/admin/quote/${order.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quote_type: 'detailed', detailed_inputs: detailedInputs }),
    })
    if (res.ok) {
      router.refresh()
      window.open(`/admin/quote/${order.id}/print`, '_blank')
    } else {
      setError('Failed to save. Try again.')
    }
    setSaving(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7EFDD' }}>
      <style>{`
        .qe-header { padding: 14px 20px; }
        .qe-title { font-size: 15px; }
        .qe-main { padding: 20px 16px; max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 360px; gap: 24px; align-items: start; }
        .qe-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        @media (max-width: 768px) {
          .qe-header { padding: 12px 16px; flex-wrap: wrap; gap: 8px; }
          .qe-title { font-size: 13px; }
          .qe-main { grid-template-columns: 1fr; padding: 16px 12px; gap: 16px; }
          .qe-detail-grid { grid-template-columns: 1fr; gap: 16px; }
        }
      `}</style>

      {/* Header */}
      <header className="qe-header" style={{ background: '#431858', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link href="/admin/dashboard" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            ← Dashboard
          </Link>
          <span style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
          <span className="qe-title" style={{ color: 'white', fontWeight: 700 }}>Quote - {orderNum}</span>
        </div>
        {order.estimated_price != null && (
          <a
            href={`/admin/quote/${order.id}/print`}
            target="_blank"
            rel="noreferrer"
            style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            Open PDF
          </a>
        )}
      </header>

      <main className="qe-main">
        {/* Order Details */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ color: '#431858', fontSize: '16px', fontWeight: 700, margin: '0 0 20px', borderBottom: '1px solid #F7EFDD', paddingBottom: '12px' }}>
            Order Details
          </h2>
          <div className="qe-detail-grid">
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px', marginBottom: '12px' }}>CUSTOMER</div>
              <Row label="Name" value={order.customer_name} />
              <Row label="Email" value={order.customer_email} />
              <Row label="Phone" value={order.phone} />
              <Row label="Move Date" value={moveDateLabel(order.date_flexibility, order.moving_date, order.moving_time)} />
              <Row label="Move" value={sizeLabel} />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px', marginBottom: '12px' }}>LOCATIONS</div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#431858', marginBottom: '6px' }}>FROM</div>
              <Row label="Address" value={order.pickup_address} />
              {/* The estimate form doesn't ask for floors or elevators, so only older orders have them */}
              {!order.move_type && <Row label="Floor" value={String(order.pickup_floor)} />}
              {!order.move_type && <Row label="Elevator" value={order.pickup_has_elevator ? 'Yes' : 'No'} />}
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#431858', margin: '12px 0 6px' }}>TO</div>
              <Row label="Address" value={order.dropoff_address} />
              {!order.move_type && <Row label="Floor" value={String(order.dropoff_floor)} />}
              {!order.move_type && <Row label="Elevator" value={order.dropoff_has_elevator ? 'Yes' : 'No'} />}
            </div>
          </div>
          {order.special_notes && (
            <div style={{ marginTop: '20px', padding: '12px 16px', background: '#F7EFDD', borderRadius: '8px', fontSize: '13px', color: '#655560' }}>
              <strong>Notes:</strong> {order.special_notes}
            </div>
          )}

          <TravelFeePanel
            orderId={order.id}
            initial={order.travel_estimate}
            initialFee={order.travel_fee}
            initialStart={order.moving_time}
            jobHours={jobHoursForTravel}
            onEstimate={setTravelEstimate}
            onFee={setTravelFee}
          />
        </div>

        {/* Quote Input Panel */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ color: '#431858', fontSize: '16px', fontWeight: 700, margin: '0 0 16px', borderBottom: '1px solid #F7EFDD', paddingBottom: '12px' }}>
            Quote Details
          </h2>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', background: '#F7EFDD', borderRadius: '10px', padding: '4px' }}>
            {(['standard', 'detailed'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                style={{
                  flex: 1, padding: '9px 10px', borderRadius: '8px', border: 'none',
                  background: tab === t ? '#431858' : 'transparent',
                  color: tab === t ? 'white' : '#655560',
                  fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                }}
              >
                {t === 'standard' ? 'Hourly Rate' : 'Detailed Quote'}
              </button>
            ))}
          </div>

          {tab === 'standard' && (
            <>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#2A1023', marginBottom: '8px' }}>
                  Hourly Rate (CAD)
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#958690', fontSize: '15px' }}>$</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={rate}
                    onChange={e => setRate(e.target.value)}
                    placeholder="80"
                    style={{ width: '100%', padding: '11px 14px 11px 26px', border: '1.5px solid #EBE2D6', borderRadius: '10px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#2A1023', marginBottom: '8px' }}>
                  Estimated Hours
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={hours}
                  onChange={e => setHours(e.target.value)}
                  placeholder="e.g. 5"
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #EBE2D6', borderRadius: '10px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#2A1023', marginBottom: '8px' }}>
                  Additional Fees (CAD)
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#958690', fontSize: '15px' }}>$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={fees}
                    onChange={e => setFees(e.target.value)}
                    placeholder="0.00"
                    style={{ width: '100%', padding: '11px 14px 11px 26px', border: '1.5px solid #EBE2D6', borderRadius: '10px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
                <p style={{ fontSize: '12px', color: '#958690', marginTop: '6px' }}>
                  Extra charges beyond hourly rate (stairs, long carry, etc.)
                </p>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px', padding: '12px', border: `1.5px solid ${includeTravel && travelFee != null ? '#431858' : '#EBE2D6'}`, borderRadius: '10px', cursor: travelFee != null ? 'pointer' : 'not-allowed', opacity: travelFee != null ? 1 : 0.6 }}>
                <input
                  type="checkbox"
                  checked={includeTravel && travelFee != null}
                  disabled={travelFee == null}
                  onChange={e => setIncludeTravel(e.target.checked)}
                  style={{ marginTop: '2px', accentColor: '#431858', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '13px', color: '#2A1023', lineHeight: 1.4 }}>
                  <strong>Include travel fee</strong>
                  {travelFee == null
                    ? <span style={{ color: '#958690' }}> · calculate or enter it in the Travel fee panel first</span>
                    : travelManual || !travelEstimate
                      ? <> · ${travelFee} <span style={{ color: '#958690' }}>(set by hand)</span></>
                      : <> · ${travelFee} <span style={{ color: '#958690' }}>({travelEstimate.totalMinutes} min drive × ${travelEstimate.rate}/hr)</span></>}
                  <span style={{ display: 'block', fontSize: '12px', color: '#958690', marginTop: '2px' }}>
                    Unticked, the quote shows travel time as included.
                  </span>
                </span>
              </label>
            </>
          )}

          {tab === 'detailed' && <DetailedQuoteForm {...detailedFormProps} showWeightOption={false} showStairsFee />}

          {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}

          <button
            onClick={handleSaveAndPrint}
            disabled={saving}
            style={{ width: '100%', padding: '12px', background: saving ? '#655560' : '#431858', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}
          >
            {saving ? 'Saving…' : 'Save & Open PDF Preview'}
          </button>

          {/* Pricing Summary */}
          <div style={{ marginTop: '20px', padding: '12px', background: '#F7EFDD', borderRadius: '8px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px', marginBottom: '8px' }}>PRICING SUMMARY</div>

            {tab === 'standard' ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                  <span>Rate</span><span>${parsedRate.toFixed(2)} / hr</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                  <span>Hours</span><span>{hours || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                  <span>Base ({hours || '0'} × ${parsedRate.toFixed(0)})</span>
                  <span>${(parsedRate * parsedHours).toFixed(2)}</span>
                </div>
                {parsedFees > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                    <span>Additional Fees</span><span>${parsedFees.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                  <span>Travel</span><span>{travelCharge > 0 ? `$${travelCharge.toFixed(2)}` : 'Included'}</span>
                </div>
                <div style={{ borderTop: '1px solid #EBE2D6', marginTop: '8px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 700, color: '#431858' }}>
                  <span>Total</span><span>${total.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <>
                {detailedResult.lineItems.length === 0 && (
                  <div style={{ fontSize: '12px', color: '#958690' }}>Enter quote details to see a breakdown.</div>
                )}
                {detailedResult.lineItems.map(li => (
                  <div key={li.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#655560', marginBottom: '4px' }}>
                    <span>{li.label}</span><span>${li.amount.toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid #EBE2D6', marginTop: '8px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 700, color: '#431858' }}>
                  <span>Total</span><span>${detailedResult.total.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '6px', fontSize: '13px' }}>
      <span style={{ color: '#958690', minWidth: '70px' }}>{label}:</span>
      <span style={{ color: '#2A1023', fontWeight: 500 }}>{value}</span>
    </div>
  )
}
