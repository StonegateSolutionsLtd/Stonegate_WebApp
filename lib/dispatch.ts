/**
 * Crew dispatch: the message for a calendar job's movers, and when they have to be at the truck.
 * Safe in the browser; the drive time and the data loading are in dispatch-server.ts.
 */

import type { CalendarJobType } from './types'
import { DEPOT } from './travel-fee-info'

/** The crew is at the truck this long before they have to drive off, so they arrive at the pickup on time */
export const TRUCK_PREP_MIN = 15
export const TRUCK_LOCATION = `Ajay Parking, ${DEPOT.label}`

export interface CrewMember {
  name: string
  isLead: boolean
}

export interface TruckTime {
  /** "HH:MM", 24-hour */
  time: string
  /** Set by hand on the job instead of worked out */
  manual: boolean
  /** Drive from the truck to the pickup, when worked out */
  driveMinutes: number | null
}

export interface DispatchDetails {
  jobType: CalendarJobType
  /** YYYY-MM-DD */
  date: string
  /** "HH:MM" the job starts at the pickup, or null when the job has no time */
  startTime: string | null
  pickupAddress: string | null
  dropoffAddress: string | null
  customerName: string | null
  customerPhone: string | null
  /** "House · 3 Bedrooms"; null when unknown or junk removal */
  size: string | null
  /** The job's notes from admin */
  notes: string | null
  /** What the customer wrote when booking */
  customerNotes: string | null
  crew: CrewMember[]
  /** null when there is no start time, or the drive could not be worked out and none was set by hand */
  truck: TruckTime | null
}

/** "HH:MM" from minutes after midnight */
function hhmm(total: number): string {
  const t = ((total % 1440) + 1440) % 1440
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** Move start minus the drive minus TRUCK_PREP_MIN, rounded down to 5 minutes. 9:00 start, 30 min drive: 8:15 */
export function truckTimeFor(startTime: string, driveMinutes: number): string {
  const at = minutesOf(startTime) - driveMinutes - TRUCK_PREP_MIN
  return hhmm(Math.floor(at / 5) * 5)
}

/** "8:15 am" */
export function timeLabel(time: string): string {
  const total = minutesOf(time)
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`
}

/** "Saturday, Dec 27" */
export function dayLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'short', day: 'numeric' })
}

export function jobWord(jobType: CalendarJobType): string {
  return jobType === 'junk_removal' ? 'junk removal' : 'move'
}

export function leadOf(details: Pick<DispatchDetails, 'crew'>): CrewMember | undefined {
  return details.crew.find(c => c.isLead)
}

/**
 * The crew message: the one text pasted into the crew's WhatsApp group, and the body of every mover's email.
 * `today`: YYYY-MM-DD, so a job tomorrow reads "Tomorrow".
 */
export function dispatchText(details: DispatchDetails, { today }: { today?: string } = {}): string {
  const word = jobWord(details.jobType)
  const tomorrow = today ? nextDay(today) === details.date : false
  const lines: string[] = []

  lines.push(tomorrow
    ? `Tomorrow ${word} details (${dayLabel(details.date)}):`
    : `${capitalize(word)} details for ${dayLabel(details.date)}:`)
  lines.push('')

  if (details.crew.length) {
    lines.push('Assigned movers:')
    details.crew.forEach((c, i) => lines.push(`${i + 1}) ${c.name}${c.isLead ? ' (team lead)' : ''}`))
    lines.push('')
  }

  lines.push(details.truck
    ? `Be at the truck pick location at ${timeLabel(details.truck.time)}.`
    : 'Truck time: not set yet.')
  lines.push(`🚚 Truck: ${TRUCK_LOCATION}`)
  if (details.startTime) lines.push(`🕘 Start at the ${details.jobType === 'junk_removal' ? 'address' : 'pickup'}: ${timeLabel(details.startTime)}`)
  lines.push('')

  if (details.jobType === 'junk_removal') {
    lines.push(`📍 Address: ${details.pickupAddress || 'Not set'}`)
  } else {
    lines.push(`📍 Pickup Address: ${details.pickupAddress || 'Not set'}`)
    if (details.dropoffAddress) lines.push(`📍 Drop-Off Address: ${details.dropoffAddress}`)
  }
  if (details.size) lines.push(`📦 Size: ${details.size}`)
  if (details.notes) lines.push(`📝 Notes: ${details.notes}`)
  if (details.customerNotes) lines.push(`📝 Customer notes: ${details.customerNotes}`)

  if (details.customerName || details.customerPhone) {
    lines.push('Contact Information')
    if (details.customerName) lines.push(`📞 Customer: ${details.customerName}`)
    if (details.customerPhone) lines.push(`Phone: ${details.customerPhone}`)
  }

  return lines.join('\n')
}

/** What is missing before the message is complete; shown in admin and in the reminder to orders@ */
export function dispatchIssues(details: DispatchDetails): string[] {
  const issues: string[] = []
  if (!details.crew.length) issues.push('No movers assigned')
  else if (!leadOf(details)) issues.push('No team lead chosen')
  if (!details.startTime) issues.push('No start time. Pick the job\'s Time above and the truck time is worked out from it')
  else if (!details.truck) issues.push('Could not work out the drive time. Set the truck time by hand')
  if (!details.pickupAddress) issues.push('No pickup address')
  if (details.jobType === 'moving' && !details.dropoffAddress) issues.push('No drop-off address')
  if (!details.customerPhone) issues.push('No customer phone')
  return issues
}

function nextDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
