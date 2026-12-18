'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { APARTMENT_SIZE_LABELS, MOVE_TYPES, sizesFor, type ApartmentSize, type LeadSource, type MoveType } from '@/lib/types'
import type { OrderDetailsInput } from '@/app/api/admin/orders/[orderId]/details/route'
import LeadSourcePicker from './LeadSourcePicker'
import ResendConfirmationButton from './ResendConfirmationButton'
import { TIMES } from './AddMovingOrderModal'

/** The `orders` columns the form edits */
export interface EditableOrder {
  id: string
  status: string
  customer_name: string
  customer_email: string
  phone: string
  move_type: string | null
  move_size: string | null
  apartment_size: string | null
  date_flexibility: string | null
  moving_date: string
  moving_time: string | null
  pickup_address: string
  pickup_floor: number | null
  pickup_has_elevator: boolean | null
  dropoff_address: string
  dropoff_floor: number | null
  dropoff_has_elevator: boolean | null
  special_notes: string | null
  lead_source: string | null
}

const DATE_OPTIONS = [
  { value: 'date', label: 'Exact date' },
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'Some day that week' },
  { value: 'not_sure', label: 'Not sure yet' },
] as const

/** Older orders have no move type: they are sized by bedrooms only */
const BEDROOM_SIZES = (Object.keys(APARTMENT_SIZE_LABELS) as ApartmentSize[]).map(v => ({ value: v, label: APARTMENT_SIZE_LABELS[v] }))

function toForm(o: EditableOrder): OrderDetailsInput {
  return {
    customerName: o.customer_name ?? '',
    customerEmail: o.customer_email ?? '',
    phone: o.phone ?? '',
    moveType: (o.move_type ?? '') as MoveType | '',
    moveSize: (o.move_type ? o.move_size : o.apartment_size) ?? '',
    dateFlex: (o.date_flexibility ?? 'date') as OrderDetailsInput['dateFlex'],
    movingDate: o.moving_date ?? '',
    movingTime: o.moving_time ? o.moving_time.slice(0, 5) : '',
    pickupAddress: o.pickup_address ?? '',
    pickupFloor: o.pickup_floor ?? 1,
    pickupHasElevator: !!o.pickup_has_elevator,
    dropoffAddress: o.dropoff_address ?? '',
    dropoffFloor: o.dropoff_floor ?? 1,
    dropoffHasElevator: !!o.dropoff_has_elevator,
    specialNotes: o.special_notes ?? '',
    leadSource: o.lead_source ?? '',
  }
}

function timeLabel(value: string) {
  const [h, m] = value.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

/** "Edit details" on the order page: every field of a moving order, then an offer to resend the confirmation if the customer has old details */
export default function EditOrderModal({ order }: { order: EditableOrder }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<OrderDetailsInput>(() => toForm(order))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [resendStep, setResendStep] = useState(false)
  const router = useRouter()

  function set<K extends keyof OrderDetailsInput>(field: K, value: OrderDetailsInput[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function openForm() {
    setForm(toForm(order))
    setError('')
    setResendStep(false)
    setOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch(`/api/admin/orders/${order.id}/details`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) {
      setError(data.error || 'Failed to save. Try again.')
      return
    }
    router.refresh()
    if (data.needsResend) setResendStep(true)
    else setOpen(false)
  }

  const sizes = form.moveType ? sizesFor(form.moveType) : BEDROOM_SIZES
  const times = form.movingTime && !TIMES.some(t => t.value === form.movingTime)
    ? [{ value: form.movingTime, label: timeLabel(form.movingTime) }, ...TIMES]
    : TIMES
  const legacy = !order.move_type

  const inp: React.CSSProperties = { width: '100%', padding: '9px 12px', border: '1.5px solid #EBE2D6', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', background: 'white', color: '#2A1023' }
  const lbl: React.CSSProperties = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#655560', marginBottom: '4px' }
  const group: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: '#958690', letterSpacing: '1px', marginBottom: '10px' }
  const row: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }
  const chip = (on: boolean): React.CSSProperties => ({ padding: '7px 12px', border: '1.5px solid', borderColor: on ? '#431858' : '#EBE2D6', borderRadius: '8px', background: on ? '#431858' : 'white', color: on ? 'white' : '#655560', fontSize: '12.5px', cursor: 'pointer', fontWeight: 500 })

  function floorFields(prefix: 'pickup' | 'dropoff') {
    const floorKey = prefix === 'pickup' ? 'pickupFloor' : 'dropoffFloor'
    const elevKey = prefix === 'pickup' ? 'pickupHasElevator' : 'dropoffHasElevator'
    return (
      <div style={{ ...row, marginTop: '10px' }}>
        <div>
          <label style={lbl}>Floor</label>
          <input style={inp} type="number" min="1" max="99" value={form[floorKey]} onChange={e => set(floorKey, Number(e.target.value))} />
        </div>
        <div>
          <label style={lbl}>Elevator</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[true, false].map(v => (
              <button key={String(v)} type="button" onClick={() => set(elevKey, v)} style={{ ...chip(form[elevKey] === v), flex: 1 }}>{v ? 'Yes' : 'No'}</button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={openForm}
        style={{ background: 'white', color: '#431858', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, border: '1.5px solid #431858', cursor: 'pointer' }}
      >
        Edit details
      </button>

      {open && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 16px', overflowY: 'auto' }}
          onClick={e => e.target === e.currentTarget && !saving && setOpen(false)}
        >
          <div style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '680px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ background: '#431858', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'white', fontWeight: 700, fontSize: '15px' }}>{resendStep ? 'Changes saved' : 'Edit Order Details'}</span>
              <button type="button" onClick={() => setOpen(false)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: '20px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>

            {resendStep ? (
              <div style={{ padding: '22px 20px' }}>
                <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#2A1023', lineHeight: 1.5 }}>
                  {form.customerName} already has a confirmation email with the old details. Send them the updated details now?
                </p>
                <ResendConfirmationButton orderId={order.id} customerEmail={form.customerEmail} updated label="Resend confirmation" onSent={() => setTimeout(() => setOpen(false), 1200)} />
                <button type="button" onClick={() => setOpen(false)} style={{ marginTop: '14px', background: 'transparent', border: 'none', color: '#655560', fontSize: '13px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                  Not now (you can resend it later from this page)
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
                <div style={{ marginBottom: '18px' }}>
                  <div style={group}>CUSTOMER</div>
                  <div style={row}>
                    <div>
                      <label style={lbl}>Full Name *</label>
                      <input style={inp} required value={form.customerName} onChange={e => set('customerName', e.target.value)} />
                    </div>
                    <div>
                      <label style={lbl}>Phone *</label>
                      <input style={inp} required value={form.phone} onChange={e => set('phone', e.target.value)} />
                    </div>
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <label style={lbl}>Email *</label>
                    <input style={inp} type="email" required value={form.customerEmail} onChange={e => set('customerEmail', e.target.value)} />
                  </div>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={group}>MOVE</div>
                  {!legacy && (
                    <div style={{ marginBottom: '10px' }}>
                      <label style={lbl}>Type *</label>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {MOVE_TYPES.map(t => (
                          <button key={t.value} type="button" style={chip(form.moveType === t.value)}
                            onClick={() => { if (form.moveType !== t.value) setForm(f => ({ ...f, moveType: t.value, moveSize: '' })) }}
                          >{t.label}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {sizes.length > 0 && (
                    <div style={{ marginBottom: '10px' }}>
                      <label style={lbl}>Size *</label>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {sizes.map(s => (
                          <button key={s.value} type="button" style={chip(form.moveSize === s.value)} onClick={() => set('moveSize', s.value)}>{s.label}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ ...row, gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div>
                      <label style={lbl}>Date *</label>
                      <select style={inp} value={form.dateFlex} onChange={e => set('dateFlex', e.target.value as OrderDetailsInput['dateFlex'])}>
                        {DATE_OPTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={lbl}>{form.dateFlex === 'this_week' ? 'Week starting' : 'Moving date'} *</label>
                      <input style={inp} type="date" required value={form.movingDate} onChange={e => set('movingDate', e.target.value)} />
                    </div>
                    <div>
                      <label style={lbl}>Start time</label>
                      <select style={inp} value={form.movingTime} onChange={e => set('movingTime', e.target.value)}>
                        <option value="">No time set</option>
                        {times.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                  </div>
                  {form.dateFlex !== 'date' && (
                    <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#8A5A00' }}>
                      Only an exact date gets the customer&apos;s day-before reminder.
                    </p>
                  )}
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={group}>PICKUP</div>
                  <label style={lbl}>Address *</label>
                  <input style={inp} required value={form.pickupAddress} onChange={e => set('pickupAddress', e.target.value)} />
                  {legacy && floorFields('pickup')}
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={group}>DROP-OFF</div>
                  <label style={lbl}>Address *</label>
                  <input style={inp} required value={form.dropoffAddress} onChange={e => set('dropoffAddress', e.target.value)} />
                  {legacy && floorFields('dropoff')}
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label style={lbl}>Notes</label>
                  <textarea style={{ ...inp, minHeight: '64px', resize: 'vertical' }} value={form.specialNotes} onChange={e => set('specialNotes', e.target.value)} />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={group}>WHERE DID THE CLIENT COME FROM?</div>
                  <LeadSourcePicker value={form.leadSource as LeadSource | ''} onChange={v => set('leadSource', v)} />
                </div>

                {order.status === 'confirmed' && (
                  <p style={{ margin: '0 0 12px', fontSize: '12.5px', color: '#655560' }}>
                    Changing the date or time also moves this order&apos;s calendar job and its day-before reminder.
                  </p>
                )}
                {error && <p style={{ color: '#991B1B', fontSize: '13px', margin: '0 0 12px' }}>{error}</p>}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setOpen(false)} style={{ padding: '10px 20px', border: '1.5px solid #EBE2D6', borderRadius: '8px', background: 'white', color: '#655560', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} style={{ padding: '10px 24px', background: saving ? '#958690' : '#431858', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
