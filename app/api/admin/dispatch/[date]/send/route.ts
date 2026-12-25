import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { loadDay, sendCrew } from '@/lib/day-dispatch'

/** Emails a saved crew their day (body: { jobIds, resend }). Returns who got it, and the day with the new email status. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  const body = await request.json().catch(() => null)
  const jobIds = Array.isArray(body?.jobIds) ? body.jobIds.filter((id: unknown): id is string => typeof id === 'string') : []
  if (!jobIds.length) return NextResponse.json({ error: 'No jobs to send' }, { status: 400 })
  // Without the key every send fails; say why instead of naming each mover as failed
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'Email is not set up on this server (RESEND_API_KEY is empty), so nothing was sent.' }, { status: 503 })
  }
  const supabase = createServiceClient()
  try {
    const result = await sendCrew(supabase, date, jobIds, body.resend === true)
    return NextResponse.json({ ...result, day: await loadDay(supabase, date) })
  } catch (e) {
    console.error('Crew send error:', e)
    return NextResponse.json({ error: 'Failed to send to the crew' }, { status: 500 })
  }
}
