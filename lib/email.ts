import { Resend } from 'resend'
import { moveDateLabel, moveDateShort, moveSizeLabel, moveSummary, moveTypeLabel, orderNumberLabel, type OrderFormData } from './types'
import { CONTACT_EMAIL, CONTACT_PHONES } from './contact'
import { SITE_URL } from './seo/site'
import { FOLLOW_UP_EVERY_DAYS, FOLLOW_UP_INBOX } from './reminders'
import { dayLabel, dispatchText, jobWord, timeLabel, type DispatchDetails } from './dispatch'
import { DEPOT } from './travel-fee-info'


const EMAIL_FOOTER = `
  <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
    <p style="color: #1a1a1a; font-size: 20px; font-weight: 700; margin: 0; letter-spacing: 0.5px;">Stonegate Moving Solutions</p>
  </div>`
interface OrderEmailPayload {
  orderId: string
  order: OrderFormData
}

/** Customer-typed text goes into the HTML as text, never as markup */
function esc(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

const SECTION = 'background: #f9fafb; padding: 8px 12px; font-weight: bold; font-size: 13px; text-transform: uppercase; color: #6b7280;'

function section(title: string, first = false) {
  return `<tr><td colspan="2" style="${SECTION}${first ? '' : ' padding-top: 20px;'}">${title}</td></tr>`
}

function row(label: string, value: string, strong = false) {
  return `<tr><td style="padding: 8px 12px; color: #374151; width: 40%;">${label}</td><td style="padding: 8px 12px;${strong ? ' font-weight: 600;' : ''}">${value}</td></tr>`
}

function moveLabels(order: OrderFormData) {
  return {
    type: moveTypeLabel(order.moveType),
    size: moveSizeLabel(order.moveType, order.moveSize, order.apartmentSize),
    date: moveDateLabel(order.dateFlex, order.movingDate, order.movingTime),
  }
}

export async function sendVerificationCode(email: string, name: string, code: string) {
  const resend = new Resend(process.env.RESEND_API_KEY)

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">
        Verify your email
      </h2>
      <p style="color: #374151; margin-top: 16px;">Hi ${esc(name)},</p>
      <p style="color: #374151;">Enter the code below to confirm your email and complete your move booking.</p>
      <div style="margin: 32px 0; text-align: center;">
        <span style="font-size: 48px; font-weight: 800; letter-spacing: 12px; color: #111827;">${code}</span>
      </div>
      <p style="color: #6b7280; font-size: 13px;">This code expires in 10 minutes. If you did not request this, you can safely ignore this email.</p>
      ${EMAIL_FOOTER}
    </div>
  `

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: email,
    subject: `${code} is your Stonegate verification code`,
    html,

  })
}

export async function sendOwnerOrderNotification({ orderId, order }: OrderEmailPayload) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const move = moveLabels(order)

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">
        New Free Estimate Request
      </h2>

      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        ${section('Customer', true)}
        ${row('Name', esc(order.customerName))}
        ${row('Email', esc(order.customerEmail))}
        ${row('Phone', esc(order.phone))}

        ${section('Move Details')}
        ${row('Type', move.type, true)}
        ${row('Size', move.size, true)}
        ${row('Moving Date', move.date, true)}

        ${section('Addresses')}
        ${row('Pickup', esc(order.pickupAddress))}
        ${row('Drop-off', esc(order.dropoffAddress))}

        ${order.specialNotes ? `
        ${section('Notes')}
        <tr><td colspan="2" style="padding: 8px 12px;">${esc(order.specialNotes)}</td></tr>
        ` : ''}
      </table>

      <p style="margin-top: 24px; padding: 12px 16px; background: #f3f4f6; border-radius: 6px; font-size: 13px; color: #6b7280;">
        Order ID: <strong>${orderId}</strong><br>
        Submitted: ${new Date().toLocaleString('en-CA', { timeZone: 'America/Vancouver' })}
      </p>
      ${EMAIL_FOOTER}
    </div>
  `

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: process.env.ORDERS_EMAIL!,
    subject: `New Estimate Request. ${move.type}, ${move.date}. ${order.customerName}`,
    html,

  })
}

export async function sendCustomerOrderConfirmation({ orderId, order }: OrderEmailPayload) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const move = moveLabels(order)

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">
        We received your estimate request, ${esc(order.customerName)}!
      </h2>
      <p style="color: #374151; margin-top: 16px;">
        Thanks for choosing Stonegate Moving Solutions. We will contact you within 24 hours with your free estimate and to confirm your moving date.
      </p>

      <table style="width: 100%; border-collapse: collapse; margin-top: 24px;">
        ${section('Your Move Summary', true)}
        ${row('Type', move.type, true)}
        ${row('Size', move.size)}
        ${row('Moving Date', move.date, true)}
        ${row('Pickup', esc(order.pickupAddress))}
        ${row('Drop-off', esc(order.dropoffAddress))}
        ${order.specialNotes ? row('Notes', esc(order.specialNotes)) : ''}
      </table>

      <p style="margin-top: 24px; padding: 12px 16px; background: #f3f4f6; border-radius: 6px; font-size: 13px; color: #6b7280;">
        Request reference: <strong>${orderId}</strong>
      </p>

      <p style="color: #6b7280; font-size: 13px; margin-top: 16px;">
        Questions? Reach out to orders@stonegatemoving.com or call us directly.
      </p>
      ${EMAIL_FOOTER}
    </div>
  `

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: order.customerEmail,
    subject: 'Free estimate request received - Stonegate Moving Solutions',
    html,

  })
}

// ---- Confirmed moves and reminders -------------------------------------------

/** The `orders` columns the move and follow-up emails show */
export interface MoveEmailOrder {
  id: string
  order_number: number | null
  created_at: string
  customer_name: string
  customer_email: string
  phone: string
  move_type: string | null
  move_size: string | null
  apartment_size: string | null
  date_flexibility: string | null
  moving_date: string | null
  moving_time: string | null
  pickup_address: string
  dropoff_address: string
  estimated_price: number | string | null
  follow_up_date?: string | null
}

function moveTable(order: MoveEmailOrder, title: string) {
  return `
      <table style="width: 100%; border-collapse: collapse; margin-top: 24px;">
        ${section(title, true)}
        ${row('Date', moveDateLabel(order.date_flexibility, order.moving_date, order.moving_time), true)}
        ${row('Move', esc(moveSummary(order.move_type, order.move_size, order.apartment_size)))}
        ${row('Pickup', esc(order.pickup_address))}
        ${row('Drop-off', esc(order.dropoff_address))}
      </table>`
}

function customerContactLine() {
  return `<p style="color: #374151; margin-top: 24px;">
        If anything changes or you have a question, call or text us at <strong>${CONTACT_PHONES[0]}</strong>,
        or email <a href="mailto:${CONTACT_EMAIL}" style="color: #431858;">${CONTACT_EMAIL}</a>.
      </p>`
}

function reference(order: MoveEmailOrder) {
  return `<p style="margin-top: 24px; padding: 12px 16px; background: #f3f4f6; border-radius: 6px; font-size: 13px; color: #6b7280;">
        Booking reference: <strong>${orderNumberLabel(order.created_at, order.order_number)}</strong>
      </p>`
}

/**
 * To the customer, when the admin sets their order to Confirmed.
 * `updated`: sent again from the admin after the move details changed, so it says the details were updated.
 */
export async function sendMoveConfirmation(order: MoveEmailOrder, { updated = false }: { updated?: boolean } = {}) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">
        ${updated ? 'Your move details have been updated' : 'Your move is confirmed'}
      </h2>
      <p style="color: #374151; margin-top: 16px;">Hi ${esc(order.customer_name)},</p>
      <p style="color: #374151;">${updated
        ? 'Your move with Stonegate Moving Solutions is confirmed with the updated details below. Please use these instead of the ones we sent earlier.'
        : 'Thank you for booking with Stonegate Moving Solutions. Your move is confirmed for the date below.'}</p>
      ${moveTable(order, updated ? 'Your Updated Move' : 'Your Move')}
      ${customerContactLine()}
      ${reference(order)}
      ${EMAIL_FOOTER}
    </div>
  `
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: order.customer_email,
    replyTo: CONTACT_EMAIL,
    subject: updated
      ? 'Updated: your move details - Stonegate Moving Solutions'
      : 'Your move is confirmed - Stonegate Moving Solutions',
    html,
  })
}

/** To the customer, at 9 AM the day before a confirmed move */
export async function sendMoveReminder(order: MoveEmailOrder) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">
        Your move is tomorrow
      </h2>
      <p style="color: #374151; margin-top: 16px;">Hi ${esc(order.customer_name)},</p>
      <p style="color: #374151;">This is a reminder that your move with Stonegate Moving Solutions is tomorrow.</p>
      ${moveTable(order, 'Your Move')}
      ${customerContactLine()}
      ${reference(order)}
      ${EMAIL_FOOTER}
    </div>
  `
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: order.customer_email,
    replyTo: CONTACT_EMAIL,
    subject: 'Reminder: your move is tomorrow - Stonegate Moving Solutions',
    html,
  })
}

function followUpCard(order: MoveEmailOrder, note: string) {
  const link = `${SITE_URL}/admin/orders/${order.id}`
  const price = order.estimated_price != null ? `$${Number(order.estimated_price).toFixed(2)}` : 'No quote yet'
  return `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; margin-top: 12px;">
        <div style="font-size: 16px; font-weight: 700; color: #111827;">${esc(order.customer_name)}
          <span style="font-weight: 400; color: #6b7280; font-size: 13px;">&nbsp;${orderNumberLabel(order.created_at, order.order_number)}</span></div>
        <div style="margin-top: 6px; font-size: 14px;">
          <a href="tel:${esc(order.phone)}" style="color: #431858;">${esc(order.phone)}</a>
          &nbsp;&nbsp;<a href="mailto:${esc(order.customer_email)}" style="color: #431858;">${esc(order.customer_email)}</a>
        </div>
        <div style="margin-top: 6px; font-size: 13px; color: #374151;">
          ${esc(moveSummary(order.move_type, order.move_size, order.apartment_size))}, ${esc(moveDateShort(order.date_flexibility, order.moving_date))}. Quote: ${price}
        </div>
        <div style="margin-top: 6px; font-size: 13px; color: #6b7280;">${note}</div>
        <a href="${link}" style="display: inline-block; margin-top: 10px; font-size: 13px; color: #431858; font-weight: 600;">Open in admin</a>
      </div>`
}

/** To orders@: the leads to follow up today and the clients who moved recently */
export async function sendFollowUpDigest({ leads, moved }: { leads: MoveEmailOrder[]; moved: MoveEmailOrder[] }) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const parts: string[] = []
  if (leads.length) parts.push(`${leads.length} lead${leads.length === 1 ? '' : 's'} to follow up`)
  if (moved.length) parts.push(`${moved.length} client${moved.length === 1 ? '' : 's'} to check in with after the move`)

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">Follow-ups for today</h2>
      ${leads.length ? `
      <h3 style="color: #374151; font-size: 14px; text-transform: uppercase; margin: 20px 0 0;">Leads to follow up</h3>
      <p style="color: #6b7280; font-size: 13px; margin: 4px 0 0;">These repeat every ${FOLLOW_UP_EVERY_DAYS} days until the order is confirmed, completed or cancelled.</p>
      ${leads.map(o => followUpCard(o, `Follow-up since ${o.follow_up_date ?? 'today'}`)).join('')}` : ''}
      ${moved.length ? `
      <h3 style="color: #374151; font-size: 14px; text-transform: uppercase; margin: 28px 0 0;">Follow up after the move</h3>
      ${moved.map(o => followUpCard(o, `Moved on ${o.moving_date}. Check in with the client.`)).join('')}` : ''}
      ${EMAIL_FOOTER}
    </div>
  `
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: FOLLOW_UP_INBOX,
    subject: `Follow-ups: ${parts.join(', ')}`,
    html,
  })
}

// ---- Crew dispatch -------------------------------------------------------------

/** A Google Maps link, already escaped for an href (a raw "&" there breaks the link in some email apps) */
function mapsLink(query: string) {
  return `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(query)}`
}

/**
 * The crew message as it reads in WhatsApp. Line breaks are real <br>s: phone mail apps ignore `white-space: pre-wrap`
 * and would run the lines together, so copying it on a phone would lose them.
 */
function dispatchBlock(text: string) {
  return `<div style="font-size: 15px; line-height: 1.55; color: #111827; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-top: 16px;">${esc(text).split('\n').join('<br>')}</div>`
}

/** Opens WhatsApp with the message typed in, to pick the crew group and send: the easy way on a phone */
function whatsAppButton(text: string) {
  return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 12px;">
        <tr><td style="border-radius: 8px; background: #25D366;">
          <a href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" style="display: block; padding: 14px 16px; color: #ffffff; font-size: 16px; font-weight: 700; text-decoration: none; text-align: center; border-radius: 8px;">Open in WhatsApp</a>
        </td></tr>
      </table>`
}

/** Map buttons for the day: where the crew starts, then each job's pickup and drop-off */
function directions(run: DispatchDetails[]) {
  const several = run.length > 1
  const first = run[0]
  const stops = [
    // A crew coming from an earlier job starts at its drop-off. The parking lot by its exact spot: a search for its
    // name and address can land on the wrong place.
    first.chain
      ? { label: 'previous job drop-off', address: first.chain.fromAddress }
      : { label: 'Truck location', address: `${DEPOT.coords[1]},${DEPOT.coords[0]}` },
    ...run.flatMap((d, i) => {
      const job = several ? `Job ${i + 1} ` : ''
      return [
        { label: `${job}${d.jobType === 'junk_removal' ? 'address' : 'pickup'}`, address: d.pickupAddress },
        { label: `${job}drop-off`, address: d.dropoffAddress },
      ]
    }),
  ].filter((s): s is { label: string; address: string } => !!s.address)
  // One full-width button per stop, big enough to tap on a phone. Tables, since email apps ignore most layout CSS.
  return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 20px; border-collapse: separate; border-spacing: 0 10px;">
        ${stops.map(s => `
        <tr><td style="border-radius: 8px; background: #431858;">
          <a href="${mapsLink(s.address)}" target="_blank" style="display: block; padding: 14px 16px; color: #ffffff; font-size: 16px; font-weight: 700; text-decoration: none; text-align: center; border-radius: 8px;">Open ${s.label} in Google Maps</a>
        </td></tr>`).join('')}
      </table>`
}

/**
 * To a mover: `assigned` when they are put on a job (or made its lead), `reminder` at 9 AM the day before.
 * Everyone gets the same crew message as the WhatsApp group.
 */
export async function sendMoverJobEmail({ to, name, run, isLead, kind, today }: {
  to: string
  name: string
  /** The jobs this crew does that day, in order; usually one. Several go out as one email. */
  run: DispatchDetails[]
  isLead: boolean
  kind: 'assigned' | 'reminder'
  today: string
}) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const details = run[0]
  const word = run.length > 1 ? `${run.length} jobs` : jobWord(details.jobType)
  const day = dayLabel(details.date)
  const truck = details.truck && !details.chain ? `, be at the truck at ${timeLabel(details.truck.time)}` : ''
  const heading = kind === 'reminder'
    ? `Reminder: ${run.length > 1 ? `your ${word} are` : `your ${word} is`} tomorrow`
    : isLead ? `You're the team lead for ${run.length > 1 ? word : `a ${word}`} on ${day}` : `You're on ${run.length > 1 ? word : `a ${word}`} on ${day}`
  const subject = kind === 'reminder'
    ? `Reminder: ${word} tomorrow${truck}`
    : `${isLead ? 'Team lead: ' : ''}${word.charAt(0).toUpperCase() + word.slice(1)} on ${day}${truck}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">${esc(heading)}</h2>
      <p style="color: #374151; margin-top: 16px;">Hi ${esc(name)},</p>
      ${dispatchBlock(dispatchText(run, { today }))}
      ${directions(run)}
      <p style="color: #374151; margin-top: 20px;">If you can't make it, call or text ${CONTACT_PHONES[0]} as soon as possible.</p>
      ${EMAIL_FOOTER}
    </div>
  `
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    replyTo: CONTACT_EMAIL,
    subject,
    html,
  })
}

export interface DispatchReminderJob {
  /** The jobs one crew does back to back, in order; usually one */
  run: DispatchDetails[]
  crewText: string
  issues: string[]
  /** Crew members with no email on file, so the WhatsApp message is their only notice */
  noEmail: string[]
}

/** To orders@ at 9 AM the day before: send tomorrow's crew messages, with each one ready to copy */
export async function sendDispatchReminder(jobs: DispatchReminderJob[]) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const cards = jobs.map(j => {
    const first = j.run[0]
    const names = j.run.map(d => d.customerName || 'Job').join(' + ')
    const what = j.run.length > 1 ? `${j.run.length} jobs, same crew` : jobWord(first.jobType)
    return `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; margin-top: 16px;">
        <div style="font-size: 16px; font-weight: 700; color: #111827;">${esc(names)}
          <span style="font-weight: 400; color: #6b7280; font-size: 13px;">&nbsp;${esc(what)}${first.startTime ? `, starts ${timeLabel(first.startTime)}` : ''}</span></div>
        ${j.issues.length ? `<p style="margin: 10px 0 0; padding: 8px 12px; background: #fef2f2; color: #991b1b; border-radius: 6px; font-size: 13px;">Fix before sending: ${esc(j.issues.join('. '))}.</p>` : ''}
        ${j.noEmail.length ? `<p style="margin: 10px 0 0; font-size: 13px; color: #6b7280;">No email on file for ${esc(j.noEmail.join(', '))}, so they only get the WhatsApp message.</p>` : ''}
        ${dispatchBlock(j.crewText)}
        ${whatsAppButton(j.crewText)}
        <a href="${SITE_URL}/admin/calendar" style="display: inline-block; margin-top: 12px; font-size: 13px; color: #431858; font-weight: 600;">Open the calendar</a>
      </div>`
  }).join('')

  const total = jobs.reduce((n, j) => n + j.run.length, 0)
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px;">Send tomorrow's crew messages</h2>
      <p style="color: #374151; margin-top: 16px;">
        ${total === 1 ? 'There is 1 job' : `There are ${total} jobs`} tomorrow, ${esc(dayLabel(jobs[0].run[0].date))}${jobs.length < total ? `, in ${jobs.length} message${jobs.length === 1 ? '' : 's'} (jobs one crew does back to back are in one message)` : ''}.
        Tap Open in WhatsApp under each message and pick the crew group, or copy the message. Movers with an email on file also got their reminder by email this morning.
      </p>
      ${cards}
      ${EMAIL_FOOTER}
    </div>
  `
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: FOLLOW_UP_INBOX,
    subject: `Send the crew messages for tomorrow (${total} job${total === 1 ? '' : 's'})`,
    html,
  })
}
