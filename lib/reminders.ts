/**
 * When follow-up reminders (to orders@) and move emails (to the customer) are due.
 * All dates and hours are Vancouver local time; /api/cron/reminders checks these rules every 10 minutes.
 */

export const TIME_ZONE = 'America/Vancouver'
/** Follow-up reminders repeat every this many days while the lead is still pending */
export const FOLLOW_UP_EVERY_DAYS = 2
/** Reminders to orders@ go out from this local hour on */
export const OWNER_REMINDER_HOUR = 9
/** A confirmed move with no start time gets its reminder at this hour the day before */
export const NO_TIME_REMINDER_HOUR = 9
/** A completed move whose day-after reminder was missed (e.g. marked completed late) still gets it within this many days */
export const POST_MOVE_CATCH_UP_DAYS = 7
/** Where follow-up reminders go */
export const FOLLOW_UP_INBOX = 'orders@stonegatemoving.com'

/** The columns of an `orders` row these rules read */
export interface ReminderOrder {
  id: string
  status: string
  customer_email: string | null
  moving_date: string | null
  moving_time: string | null
  date_flexibility: string | null
  follow_up_date: string | null
  follow_up_last_sent_at: string | null
  post_move_follow_up_sent_at: string | null
  confirmation_sent_at: string | null
  move_reminder_sent_at: string | null
}

const dateFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE, hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
})

/** YYYY-MM-DD in Vancouver */
export function localDate(at: Date): string {
  return dateFmt.format(at)
}

function localParts(at: Date) {
  const p = Object.fromEntries(partsFmt.formatToParts(at).map(x => [x.type, x.value]))
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, s: +p.second }
}

/** Hour of the day (0-23) in Vancouver */
export function localHour(at: Date): number {
  return localParts(at).h
}

/** Calendar arithmetic on YYYY-MM-DD strings */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** Milliseconds Vancouver is ahead of UTC at that instant (negative: behind) */
function offsetMs(at: Date): number {
  const p = localParts(at)
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(at.getTime() / 1000) * 1000
}

/** The instant a Vancouver wall-clock date and time (HH:MM or HH:MM:SS) happens */
export function zonedTime(date: string, time = '00:00'): Date {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const wall = Date.UTC(y, m - 1, d, hh, mm)
  // Two passes settle the offset across a daylight-saving change
  let t = wall - offsetMs(new Date(wall))
  t = wall - offsetMs(new Date(t))
  return new Date(t)
}

// ---- Follow-ups (to orders@) -----------------------------------------------

/** The day the next follow-up reminder goes out, or null when none will (not marked, or no longer pending) */
export function nextFollowUpDate(order: ReminderOrder, now = new Date()): string | null {
  if (order.status !== 'pending' || !order.follow_up_date) return null
  if (!order.follow_up_last_sent_at) {
    const today = localDate(now)
    return order.follow_up_date > today ? order.follow_up_date : today
  }
  return addDays(localDate(new Date(order.follow_up_last_sent_at)), FOLLOW_UP_EVERY_DAYS)
}

export function followUpDue(order: ReminderOrder, now = new Date()): boolean {
  const next = nextFollowUpDate(order, now)
  return next !== null && next <= localDate(now) && localHour(now) >= OWNER_REMINDER_HOUR
}

/** One reminder the day after a completed move (caught up for a few days if it was marked completed late) */
export function postMoveFollowUpDue(order: ReminderOrder, now = new Date()): boolean {
  if (order.status !== 'completed' || order.post_move_follow_up_sent_at || !order.moving_date) return false
  const today = localDate(now)
  return order.moving_date < today
    && order.moving_date >= addDays(today, -POST_MOVE_CATCH_UP_DAYS)
    && localHour(now) >= OWNER_REMINDER_HOUR
}

// ---- Move reminder (to the customer) ---------------------------------------

/** When the move starts, or null when the order has no fixed day (estimate requests for "today", "this week" or "not sure") */
export function moveStart(order: Pick<ReminderOrder, 'moving_date' | 'moving_time' | 'date_flexibility'>): { at: Date; hasTime: boolean } | null {
  if (!order.moving_date) return null
  if (order.date_flexibility && order.date_flexibility !== 'date') return null
  return order.moving_time
    ? { at: zonedTime(order.moving_date, order.moving_time), hasTime: true }
    : { at: zonedTime(order.moving_date), hasTime: false }
}

/** When the customer's reminder goes out: 24 hours before the start, or the morning before when there is no start time */
export function moveReminderAt(order: ReminderOrder): Date | null {
  const start = moveStart(order)
  if (!start || !order.moving_date) return null
  if (start.hasTime) return new Date(start.at.getTime() - 24 * 60 * 60 * 1000)
  return zonedTime(addDays(order.moving_date, -1), `${NO_TIME_REMINDER_HOUR}:00`)
}

export function moveReminderDue(order: ReminderOrder, now = new Date()): boolean {
  if (order.status !== 'confirmed' || order.move_reminder_sent_at || !order.customer_email) return false
  const start = moveStart(order)
  const at = moveReminderAt(order)
  if (!start || !at) return false
  if (now < at || now >= start.at) return false
  // Confirmed less than a day before the move: the confirmation email already went out inside the reminder window
  if (order.confirmation_sent_at && new Date(order.confirmation_sent_at) >= at) return false
  return true
}
