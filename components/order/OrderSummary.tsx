import { moveDateLabel, moveSizeLabel, moveTypeLabel, type OrderFormData } from '@/lib/types'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-4 py-2 text-sm">
      <span className="w-32 shrink-0" style={{ color: '#958690' }}>{label}</span>
      <span className="font-medium text-right" style={{ color: '#2A1023' }}>{value}</span>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest pt-4 pb-1" style={{ color: '#351247' }}>{children}</p>
  )
}

export default function OrderSummary({ order }: { order: OrderFormData }) {
  return (
    <div className="rounded-xl p-6" style={{ backgroundColor: '#EDE0C6', border: '1px solid #EBE2D6' }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold" style={{ color: '#2A1023' }}>Estimate request</h2>
        <span
          className="text-xs font-semibold uppercase tracking-widest border rounded-full px-3 py-1"
          style={{ color: '#351247', borderColor: '#DCCBB5' }}
        >
          Free
        </span>
      </div>

      <div style={{ borderTop: '1px solid #E5DACB', marginTop: '8px' }} />

      <SectionTitle>Move details</SectionTitle>
      <Row label="Type" value={moveTypeLabel(order.moveType)} />
      {order.moveType !== 'small' && <Row label="Size" value={moveSizeLabel(order.moveType, order.moveSize, order.apartmentSize)} />}
      <Row label="Moving date" value={moveDateLabel(order.dateFlex, order.movingDate, order.movingTime)} />

      <SectionTitle>Addresses</SectionTitle>
      <Row label="Pickup" value={order.pickupAddress} />
      <Row label="Drop-off" value={order.dropoffAddress} />

      <SectionTitle>Contact</SectionTitle>
      <Row label="Name" value={order.customerName} />
      <Row label="Email" value={order.customerEmail} />
      <Row label="Phone" value={order.phone} />

      {order.specialNotes && (
        <>
          <SectionTitle>Notes</SectionTitle>
          <p className="text-sm py-1" style={{ color: '#655560' }}>{order.specialNotes}</p>
        </>
      )}
    </div>
  )
}
