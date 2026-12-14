import { timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendFollowUpDigest, sendMoveReminder, type MoveEmailOrder } from '@/lib/email'
import { addDays, followUpDue, localDate, moveReminderDue, POST_MOVE_CATCH_UP_DAYS, postMoveFollowUpDue, type ReminderOrder } from '@/lib/reminders'

/**
 * Sends whatever reminders are due; all of them go out at 9 AM Vancouver time. Supabase pg_cron calls this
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

  if (dry) {
    return NextResponse.json({
      now: nowIso,
      followUps: dueLeads.map(o => o.id),
      afterMove: dueMoved.map(o => o.id),
      moveReminders: dueMoves.map(o => o.id),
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

  return NextResponse.json({
    now: nowIso,
    followUps: digestSent ? leads.length : 0,
    afterMove: digestSent ? moved.length : 0,
    moveReminders: reminded.length,
  })
}

export const GET = run
export const POST = run
