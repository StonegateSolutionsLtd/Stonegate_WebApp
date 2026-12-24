import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { FIRST_RATE_DATE } from '@/lib/mover-rates-server'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET(request: NextRequest) {
  const activeOnly = request.nextUrl.searchParams.get('active') === 'true'
  const supabase = createServiceClient()

  let query = supabase.from('movers').select('*').order('active', { ascending: false }).order('name', { ascending: true })
  if (activeOnly) query = query.eq('active', true)

  const { data: movers, error } = await query
  if (error) {
    console.error('Movers list error:', error)
    return NextResponse.json({ error: 'Failed to load movers' }, { status: 500 })
  }

  return NextResponse.json({ movers })
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { name, phone, email, hourly_rate, active, notes } = body

  if (!name || typeof name !== 'string' || !name.trim()) {
    return NextResponse.json({ error: 'Missing required field: name' }, { status: 400 })
  }
  if (typeof email === 'string' && email.trim() && !EMAIL.test(email.trim())) {
    return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 })
  }
  const rate = Number(hourly_rate)
  if (!Number.isFinite(rate) || rate < 0) {
    return NextResponse.json({ error: 'Invalid hourly rate' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { data: mover, error } = await supabase
    .from('movers')
    .insert({
      name: name.trim(),
      phone: phone || null,
      email: typeof email === 'string' && email.trim() ? email.trim() : null,
      hourly_rate: rate,
      active: active === undefined ? true : !!active,
      notes: notes || null,
    })
    .select('id')
    .single()

  if (error || !mover) {
    console.error('Mover insert error:', error)
    return NextResponse.json({ error: 'Failed to save mover' }, { status: 500 })
  }

  // The starting rate covers every week until it is changed
  const { error: rateError } = await supabase
    .from('mover_rates')
    .insert({ mover_id: mover.id, hourly_rate: rate, effective_from: FIRST_RATE_DATE })
  if (rateError) console.error('Mover rate insert error:', rateError)

  return NextResponse.json({ moverId: mover.id }, { status: 201 })
}
