/**
 * Crew dispatch: the message for a calendar job's movers, and when they have to be at the truck.
 * Safe in the browser; the drive time and the data loading are in dispatch-server.ts.
 */

import type { CalendarJobType } from './types'
import { DEPOT } from './travel-fee-info'

/** The crew is at the truck this long before they have to drive off, so they arrive at the pickup on time */
export const TRUCK_PREP_MIN = 15
/** A crew coming straight from an earlier job aims to be at the next pickup this long before it starts */
export const CHAIN_ARRIVE_EARLY_MIN = 15
export const TRUCK_LOCATION = `Ajay Parking, ${DEPOT.label}`

export interface CrewMember {
  name: string
  isLead: boolean
}

export interface TruckTime {
  /** "HH:MM", 24-hour: when to be at the truck, or for a crew coming from an earlier job, when to leave it */
  time: string
  /** Set by hand on the job instead of worked out */
  manual: boolean
  /** Drive to the pickup (from the truck, or from the earlier job), when worked out */
  driveMinutes: number | null
}

/** The same crew comes straight from an earlier job that day */
export interface CrewChain {
  /** Where they leave from: the earlier job's drop-off (its address for junk removal) */
  fromAddress: string | null
  /** "the 9:00 am move (Nino)" */
  fromLabel: string
  /** "HH:MM" they aim to be at this pickup: CHAIN_ARRIVE_EARLY_MIN before the start */
  arriveBy: string | null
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
  /** Which truck: '16 ft' or '26 ft' */
  truckName: string | null
  /** Set when the crew comes from an earlier job instead of starting at the truck */
  chain: CrewChain | null
  /** Why the earlier job could not be used, e.g. it is on another day */
  chainIssue: string | null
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

/** Leaving an earlier job: at the next pickup CHAIN_ARRIVE_EARLY_MIN before it starts, rounded down to 5 minutes */
export function leaveByFor(startTime: string, driveMinutes: number): string {
  const at = minutesOf(startTime) - CHAIN_ARRIVE_EARLY_MIN - driveMinutes
  return hhmm(Math.floor(at / 5) * 5)
}

export function arriveByFor(startTime: string): string {
  return hhmm(minutesOf(startTime) - CHAIN_ARRIVE_EARLY_MIN)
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

/** The job's addresses, size, notes and customer contact */
function jobLines(details: DispatchDetails): string[] {
  const lines: string[] = []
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
  return lines
}

function crewLines(crew: CrewMember[]): string[] {
  if (!crew.length) return []
  return ['Assigned movers:', ...crew.map((c, i) => `${i + 1}) ${c.name}${c.isLead ? ' (team lead)' : ''}`), '']
}

function truckLabel(details: DispatchDetails): string | null {
  return details.truckName ? `${details.truckName} truck` : null
}

/** "Be at the truck at 8:15 am" and which truck, for a crew starting the day at the parking lot */
function startLines(details: DispatchDetails): string[] {
  const truck = truckLabel(details)
  return [
    details.truck ? `Be at the truck pick location at ${timeLabel(details.truck.time)}.` : 'Truck time: not set yet.',
    `🚚 Truck: ${truck ? `${truck}, at ` : ''}${TRUCK_LOCATION}`,
  ]
}

/** When to leave the earlier job, for a crew coming straight from it */
function leaveLine(details: DispatchDetails): string {
  const c = details.chain!
  return details.truck
    ? `Leave ${c.fromAddress || 'the previous job'} at ${timeLabel(details.truck.time)}${c.arriveBy ? ` to be at the pickup by ${timeLabel(c.arriveBy)}` : ''}.`
    : 'Leave time: not set yet.'
}

const sameCrew = (a: CrewMember[], b: CrewMember[]) =>
  a.length === b.length && a.every(m => b.some(x => x.name === m.name))

/**
 * The crew message: the one text pasted into the crew's WhatsApp group, and the body of every mover's email.
 * `run`: the jobs one crew does that day, in order (a crew on the Dispatch screen); one job reads as before, several
 * read as one message: the crew and truck once, then each job, the later ones with when to leave the job before.
 * `today`: YYYY-MM-DD, so a day tomorrow reads "Tomorrow".
 */
export function dispatchText(run: DispatchDetails | DispatchDetails[], { today }: { today?: string } = {}): string {
  const jobs = Array.isArray(run) ? run : [run]
  const first = jobs[0]
  const tomorrow = today ? nextDay(today) === first.date : false
  const lines: string[] = []

  if (jobs.length === 1) {
    const details = first
    const word = jobWord(details.jobType)
    lines.push(tomorrow
      ? `Tomorrow ${word} details (${dayLabel(details.date)}):`
      : `${capitalize(word)} details for ${dayLabel(details.date)}:`)
    lines.push('', ...crewLines(details.crew))
    if (details.chain) {
      const truck = truckLabel(details)
      lines.push(`🔁 Same crew, straight from ${details.chain.fromLabel}.`, leaveLine(details))
      lines.push(`🚚 Truck: ${truck ? `the same ${truck}` : 'the same truck'}`)
    } else {
      lines.push(...startLines(details))
    }
    if (details.startTime) lines.push(`🕘 Start at the ${details.jobType === 'junk_removal' ? 'address' : 'pickup'}: ${timeLabel(details.startTime)}`)
    lines.push('', ...jobLines(details))
    return lines.join('\n')
  }

  lines.push(`${tomorrow ? 'Tomorrow' : dayLabel(first.date)}: ${jobs.length} jobs, same crew${tomorrow ? ` (${dayLabel(first.date)})` : ''}`)
  lines.push('', ...crewLines(first.crew))
  // The day starts at the truck, unless even the first job continues from one this crew is not on
  if (first.chain) lines.push(`🔁 Starting straight from ${first.chain.fromLabel}.`, leaveLine(first))
  else lines.push(...startLines(first))

  jobs.forEach((details, i) => {
    lines.push('', `━━ Job ${i + 1}: ${capitalize(jobWord(details.jobType))}${details.startTime ? `, ${timeLabel(details.startTime)}` : ''} ━━`)
    if (i > 0) {
      lines.push(details.chain ? leaveLine(details) : 'Leave time: not set yet.')
      if (!sameCrew(details.crew, first.crew)) lines.push(`👷 Movers: ${details.crew.map(c => c.name).join(', ') || 'none assigned'}`)
      if (details.truckName && details.truckName !== first.truckName) lines.push(`🚚 Truck: ${truckLabel(details)}`)
    }
    lines.push(...jobLines(details))
  })
  return lines.join('\n')
}

/** What is missing before the message is complete; shown in admin and in the reminder to orders@ */
export function dispatchIssues(details: DispatchDetails): string[] {
  const issues: string[] = []
  if (!details.crew.length) issues.push('No movers assigned')
  else if (!leadOf(details)) issues.push('No team lead chosen')
  if (details.chainIssue) issues.push(details.chainIssue)
  if (!details.truckName) issues.push('No truck chosen')
  if (!details.startTime) issues.push(`No start time. Pick the job's Time above and the ${details.chain ? 'leave' : 'truck'} time is worked out from it`)
  else if (!details.truck) issues.push(details.chain
    ? 'Could not work out the drive from the earlier job. Set the leave time by hand'
    : 'Could not work out the drive time. Set the truck time by hand')
  if (!details.pickupAddress) issues.push('No pickup address')
  if (details.jobType === 'moving' && !details.dropoffAddress) issues.push('No drop-off address')
  if (!details.customerPhone) issues.push('No customer phone')
  return issues
}

/** The issues of every job in a run, each prefixed with its job number when there are several */
export function runIssues(run: DispatchDetails[]): string[] {
  if (run.length === 1) return dispatchIssues(run[0])
  return run.flatMap((d, i) => dispatchIssues(d)
    // Later jobs take the crew from the first; a missing lead is only worth saying once
    .filter(issue => i === 0 || (issue !== 'No team lead chosen' && issue !== 'No truck chosen'))
    .map(issue => `Job ${i + 1}: ${issue}`))
}

function nextDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10)
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
