/**
 * The move confirmation the admin copies and sends to the customer (text or WhatsApp), in the owner's own format.
 * Safe in the browser.
 */

export const MOVING_MANAGER = { name: 'Iaroslav Postolov', phone: '672-336-0022' }
export const TRUCK_SIZES = ['16 ft', '26 ft'] as const
export const DEFAULT_MINIMUM_HOURS = '3'
/** Hourly rate by crew size */
export const CREW_RATES: Record<string, number> = { '2': 130, '3': 170 }

/** The order columns the confirmation uses */
export interface ConfirmationOrder {
  customer_name: string
  phone: string
  moving_date: string | null
  moving_time: string | null
  pickup_address: string
  dropoff_address: string
  hourly_rate: number | string | null
  estimated_hours: number | string | null
  /** The travel fee calculated for the order (or set by hand on it) */
  travel_fee: number | string | null
}

/** What the admin can adjust before copying; prefilled by confirmationDefaults */
export interface ConfirmationFields {
  /** '2' or '3'; picking one sets the rate to that crew's (CREW_RATES) */
  movers: string
  /** $/hr, starts at the crew's rate and can be changed */
  rate: string
  truck: string
  travelFee: string
  duration: string
  minimumHours: string
}

const money = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2))

export function confirmationDefaults(order: ConfirmationOrder): ConfirmationFields {
  const rate = order.hourly_rate != null ? Number(order.hourly_rate) : null
  const hours = order.estimated_hours != null ? Number(order.estimated_hours) : null
  // A quote at the 3-mover rate means 3 movers
  const movers = rate != null && rate >= CREW_RATES['3'] ? '3' : '2'
  return {
    movers,
    rate: String(CREW_RATES[movers]),
    truck: TRUCK_SIZES[0],
    travelFee: order.travel_fee != null ? money(Number(order.travel_fee)) : '',
    duration: hours && hours > 0 ? `${Math.floor(hours)}-${Number.isInteger(hours) ? hours + 1 : Math.ceil(hours)}` : '',
    minimumHours: DEFAULT_MINIMUM_HOURS,
  }
}

/** "Sunday, November 29, 2026 at 9:00 AM" */
function dateLine(date: string | null, time: string | null): string {
  if (!date) return 'To be confirmed'
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
  if (!time) return day
  const [hh, mm] = time.split(':').map(Number)
  return `${day} at ${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`
}

/** "2033 Comox Street, Unit 407, Vancouver, BC V6G 1S1" becomes the street (and unit) on one line, the city on the next */
export function addressLines(address: string): string {
  const parts = address.replace(/,\s*Canada$/i, '').split(',').map(p => p.trim()).filter(Boolean)
  const provinceAt = parts.findIndex(p => /^(BC|British Columbia)\b/i.test(p))
  if (provinceAt < 2) return parts.join(', ')
  return `${parts.slice(0, provinceAt - 1).join(', ')}\n${parts.slice(provinceAt - 1).join(', ')}`
}

function dollars(value: string): string {
  const v = value.trim()
  return /^\d+(\.\d+)?$/.test(v) ? `$${v}` : v
}

export function confirmationText(order: ConfirmationOrder, f: ConfirmationFields): string {
  const lines = [
    'Thank you for choosing Stonegate Moving Solutions. We are pleased to confirm your upcoming move with our team.',
    '',
    'Move Details',
    '',
    `📅 Moving Date: ${dateLine(order.moving_date, order.moving_time)}`,
    '',
    'Locations',
    '',
    '📍 Pickup Address:',
    addressLines(order.pickup_address),
    '',
    '📍 Drop-Off Address:',
    addressLines(order.dropoff_address),
    '',
    'Contact Information',
    '',
    `📞 Customer: ${order.customer_name}`,
    order.phone,
    '',
    'Service & Pricing',
    '',
    `🚚 Crew: ${f.movers} Professional Movers + ${f.truck} Truck`,
  ]
  if (f.rate.trim()) lines.push(`💲 Rate: ${dollars(f.rate)}/hr`)
  if (f.travelFee.trim()) lines.push(`Travel Fee: ${dollars(f.travelFee)}`)
  lines.push('📋 5% GST applies', '')
  if (f.duration.trim()) lines.push(`Estimated duration: approximately ${f.duration.trim()} hours`)
  if (f.minimumHours.trim()) lines.push(`Minimum charge: ${f.minimumHours.trim()} hours`)
  lines.push(
    'Final cost will depend on the actual time required.',
    '',
    'Moving Manager:',
    MOVING_MANAGER.name,
    MOVING_MANAGER.phone,
  )
  return lines.join('\n')
}
