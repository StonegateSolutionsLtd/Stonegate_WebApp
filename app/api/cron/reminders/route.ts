import { timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDispatchReminder, sendFollowUpDigest, sendMoveReminder, sendMoverJobEmail, type DispatchReminderJob, type MoveEmailOrder } from '@/lib/email'
import { addDays, followUpDue, localDate, localHour, MOVE_REMINDER_HOUR, moveReminderDue, POST_MOVE_CATCH_UP_DAYS, postMoveFollowUpDue, zonedTime, type ReminderOrder } from '@/lib/reminders'
import { groupRuns, loadDispatch, orderRun, type Dispatch } from '@/lib/dispatch-server'
import { dispatchText, runIssues } from '@/lib/dispatch'

/**
 * Sends whatever reminders are due; all of them go out at 9 AM Vancouver time. Besides the order emails, for each calendar
 * job tomorrow: every mover on it gets a reminder email, and orders@ gets the crew messages to send in WhatsApp. Supabase pg_cron calls this
 * at 16:05 and 17:05 UTC (9 AM in both PDT and PST; the run outside 9 AM finds nothing new) with
 * `Authorization: Bearer <CRON_SECRET>` (setup in README.md, "Reminder emails").
 * Each email is claimed in the database before it is sent, so overlapping runs never send one twice;
 * a failed send gives the claim back and the next run retries. `?dry=1` lists what is due without sending.
 */
export const maxDuration = 60

const COLUMNS = [
  'id', 'order_number', 'created_at', 'status', 'customer_name', 'customer_email', 'phone',
  'move_type', 'move_size', 'apartment_size', 'date_flexibility', 'moving_date', 'moving_time',
  'pickup_address', 'dropoff_address', 'estimated_price',
  'follow_up_date', 'follow_up_last_sent_at', 'post_move_follow_up_sent_at', 'confirmation_sent_at', 'move_reminder_sent_at',
].join(', ')

type Row = ReminderOrder & MoveEmailOrder

function authorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

async function run(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const dry = request.nextUrl.searchParams.get('dry') === '1'

  const now = new Date()
  const nowIso = now.toISOString()
  const today = localDate(now)
  const supabase = createServiceClient()

  const [pending, completed, confirmed] = await Promise.all([
    supabase.from('orders').select(COLUMNS)
      .eq('status', 'pending').not('follow_up_date', 'is', null).lte('follow_up_date', today),
    supabase.from('orders').select(COLUMNS)
      .eq('status', 'completed').is('post_move_follow_up_sent_at', null)
      .gte('moving_date', addDays(today, -POST_MOVE_CATCH_UP_DAYS)).lt('moving_date', today),
    supabase.from('orders').select(COLUMNS)
      .eq('status', 'confirmed').is('move_reminder_sent_at', null)
      .gte('moving_date', today).lte('moving_date', addDays(today, 2)),
  ])
  const queryError = pending.error ?? completed.error ?? confirmed.error
  if (queryError) {
    console.error('Reminders query error:', queryError)
    return NextResponse.json({ error: 'Query failed' }, { status: 500 })
  }

  const dueLeads = ((pending.data ?? []) as unknown as Row[]).filter(o => followUpDue(o, now))
  const dueMoved = ((completed.data ?? []) as unknown as Row[]).filter(o => postMoveFollowUpDue(o, now))
  const dueMoves = ((confirmed.data ?? []) as unknown as Row[]).filter(o => moveReminderDue(o, now))

  // Calendar jobs tomorrow, from 9 AM today
  let crewJobs: { id: string; dispatch_reminder_sent_at: string | null }[] = []
  if (localHour(now) >= MOVE_REMINDER_HOUR) {
    const { data, error } = await supabase.from('calendar_jobs').select('id, dispatch_reminder_sent_at').eq('event_date', addDays(today, 1))
    if (error) console.error('Crew jobs query error:', error)
    crewJobs = data ?? []
  }
  const dispatches: Dispatch[] = []
  for (const j of crewJobs) {
    const d = await loadDispatch(supabase, j.id).catch(e => { console.error(`Dispatch load failed for job ${j.id}:`, e); return null })
    if (d) dispatches.push(d)
  }
  // Jobs one crew does back to back go out as one message (a "run")
  const byId = new Map(dispatches.map(d => [d.job.id, d]))
  const runs: Dispatch[][] = groupRuns(dispatches.map(d => ({ id: d.job.id, previous_job_id: d.job.previous_job_id })))
    .map(ids => orderRun(ids.map(id => ({ id, details: byId.get(id)!.details, dispatch: byId.get(id)! })), ids[0]).map(j => j.dispatch))

  // One reminder per mover per run. Assigned after 9 AM the day before: the assignment email has only just gone out.
  const reminderFrom = zonedTime(today, `${MOVE_REMINDER_HOUR}:00`)
  const dueCrew = runs.flatMap(run => {
    const moverIds = [...new Set(run.flatMap(d => d.movers.map(m => m.moverId)))]
    return moverIds.flatMap(moverId => {
      const mine = run.flatMap(d => d.movers.filter(m => m.moverId === moverId))
      const mover = mine.find(m => m.email)
      if (!mover) return []
      if (mine.some(m => m.assignedEmailSentAt && new Date(m.assignedEmailSentAt) >= reminderFrom)) return []
      const pending = mine.filter(m => !m.reminderEmailSentAt).map(m => m.assignmentId)
      return pending.length ? [{ run, mover: { ...mover, isLead: mine.some(m => m.isLead) }, assignmentIds: pending }] : []
    })
  })
  const sentAt = new Map(crewJobs.map(j => [j.id, j.dispatch_reminder_sent_at]))
  const dueDispatch = runs.filter(run => run.some(d => !sentAt.get(d.job.id)))

  if (dry) {
    return NextResponse.json({
      now: nowIso,
      followUps: dueLeads.map(o => o.id),
      afterMove: dueMoved.map(o => o.id),
      moveReminders: dueMoves.map(o => o.id),
      crewReminders: dueCrew.map(c => `${c.mover.name} (jobs ${c.run.map(d => d.job.id).join(', ')})`),
      dispatchReminders: dueDispatch.map(run => run.map(d => d.job.id)),
    })
  }

  // ---- Follow-up digest to orders@ ----
  const leads: Row[] = []
  for (const o of dueLeads) {
    const claim = supabase.from('orders').update({ follow_up_last_sent_at: nowIso }).eq('id', o.id).eq('status', 'pending')
    const { data } = await (o.follow_up_last_sent_at
      ? claim.eq('follow_up_last_sent_at', o.follow_up_last_sent_at)
      : claim.is('follow_up_last_sent_at', null)
    ).select('id')
    if (data?.length) leads.push(o)
  }
  const moved: Row[] = []
  for (const o of dueMoved) {
    const { data } = await supabase.from('orders').update({ post_move_follow_up_sent_at: nowIso })
      .eq('id', o.id).is('post_move_follow_up_sent_at', null).select('id')
    if (data?.length) moved.push(o)
  }

  let digestSent = false
  if (leads.length || moved.length) {
    const { error } = await sendFollowUpDigest({ leads, moved }).catch(e => ({ error: e }))
    if (error) {
      console.error('Follow-up digest failed:', error)
      await Promise.all([
        ...leads.map(o => supabase.from('orders').update({ follow_up_last_sent_at: o.follow_up_last_sent_at }).eq('id', o.id)),
        ...moved.map(o => supabase.from('orders').update({ post_move_follow_up_sent_at: null }).eq('id', o.id)),
      ])
    } else {
      digestSent = true
    }
  }

  // ---- Move reminders to customers ----
  const reminded: string[] = []
  for (const o of dueMoves) {
    const { data } = await supabase.from('orders').update({ move_reminder_sent_at: nowIso })
      .eq('id', o.id).eq('status', 'confirmed').is('move_reminder_sent_at', null).select('id')
    if (!data?.length) continue
    const { error } = await sendMoveReminder(o).catch(e => ({ error: e }))
    if (error) {
      console.error(`Move reminder failed for ${o.id}:`, error)
      await supabase.from('orders').update({ move_reminder_sent_at: null }).eq('id', o.id)
    } else {
      reminded.push(o.id)
    }
  }

  // ---- Reminders to movers on tomorrow's jobs ----
  const crewReminded: string[] = []
  for (const { run, mover, assignmentIds } of dueCrew) {
    const { data } = await supabase.from('mover_assignments').update({ reminder_email_sent_at: nowIso })
      .in('id', assignmentIds).is('reminder_email_sent_at', null).select('id')
    const claimed = (data ?? []).map(r => r.id)
    if (!claimed.length) continue
    const { error } = await sendMoverJobEmail({
      to: mover.email!, name: mover.name, run: run.map(d => d.details), isLead: mover.isLead, kind: 'reminder', today,
    }).catch(e => ({ error: e }))
    if (error) {
      console.error(`Crew reminder failed for ${mover.name} on jobs ${run.map(d => d.job.id).join(', ')}:`, error)
      await supabase.from('mover_assignments').update({ reminder_email_sent_at: null }).in('id', claimed)
    } else {
      crewReminded.push(mover.moverId)
    }
  }

  // ---- "Send the crew messages" to orders@ ----
  const toDispatch: { run: Dispatch[]; claimed: string[] }[] = []
  for (const run of dueDispatch) {
    const { data } = await supabase.from('calendar_jobs').update({ dispatch_reminder_sent_at: nowIso })
      .in('id', run.map(d => d.job.id)).is('dispatch_reminder_sent_at', null).select('id')
    if (data?.length) toDispatch.push({ run, claimed: data.map(r => r.id) })
  }
  let dispatchSent = false
  if (toDispatch.length) {
    const jobs: DispatchReminderJob[] = toDispatch.map(({ run }) => {
      const details = run.map(d => d.details)
      return {
        run: details,
        crewText: dispatchText(details, { today }),
        issues: runIssues(details),
        noEmail: [...new Set(run.flatMap(d => d.movers.filter(m => !m.email).map(m => m.name)))],
      }
    })
    const { error } = await sendDispatchReminder(jobs).catch(e => ({ error: e }))
    if (error) {
      console.error('Dispatch reminder failed:', error)
      await supabase.from('calendar_jobs').update({ dispatch_reminder_sent_at: null }).in('id', toDispatch.flatMap(t => t.claimed))
    } else {
      dispatchSent = true
    }
  }

  return NextResponse.json({
    now: nowIso,
    followUps: digestSent ? leads.length : 0,
    afterMove: digestSent ? moved.length : 0,
    moveReminders: reminded.length,
    crewReminders: crewReminded.length,
    dispatchReminders: dispatchSent ? toDispatch.flatMap(t => t.run).length : 0,
  })
}

export const GET = run
export const POST = run
