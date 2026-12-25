import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { loadDay } from '@/lib/day-dispatch'
import type { CalendarJob, Mover } from '@/lib/types'
import DayDispatch from '../../_components/DayDispatch'

export const dynamic = 'force-dynamic'

/** One day's dispatch: its jobs, split into crews, with each crew's message */
export default async function DayDispatchPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound()
  const supabase = createServiceClient()
  const [day, { data: movers }, { data: jobs }] = await Promise.all([
    loadDay(supabase, date),
    supabase.from('movers').select('*').eq('active', true).order('name'),
    supabase.from('calendar_jobs').select('*').eq('event_date', date),
  ])
  return <DayDispatch key={date} initial={day} movers={(movers ?? []) as Mover[]} calendarJobs={(jobs ?? []) as CalendarJob[]} />
}
