import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { loadDay, saveDay } from '@/lib/day-dispatch'

const DATE = /^\d{4}-\d{2}-\d{2}$/

/** The day's jobs and crews as saved */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!DATE.test(date)) return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  try {
    return NextResponse.json(await loadDay(createServiceClient(), date))
  } catch (e) {
    console.error('Day dispatch load error:', e)
    return NextResponse.json({ error: 'Failed to load the day' }, { status: 500 })
  }
}

/** Saves the day's crews (body: { crews }). Emails nobody; returns the day as saved. */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!DATE.test(date)) return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  const supabase = createServiceClient()
  try {
    await saveDay(supabase, date, body.crews)
    return NextResponse.json(await loadDay(supabase, date))
  } catch (e) {
    console.error('Day dispatch save error:', e)
    return NextResponse.json({ error: 'Failed to save the crews' }, { status: 500 })
  }
}
