import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { previewDay } from '@/lib/day-dispatch'

/** Each crew's message for the crews as they are on screen (body: { crews }), saved or not */
export async function POST(request: NextRequest, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  try {
    return NextResponse.json({ crews: await previewDay(createServiceClient(), date, body.crews) })
  } catch (e) {
    console.error('Day dispatch preview error:', e)
    return NextResponse.json({ error: 'Could not build the crew messages' }, { status: 500 })
  }
}
