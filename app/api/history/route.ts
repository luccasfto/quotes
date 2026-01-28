import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const speaker_id = searchParams.get('speaker_id')

  let query = supabase
    .from('count_history')
    .select('*')
    .order('timestamp', { ascending: true })

  if (speaker_id) {
    query = query.eq('speaker_id', speaker_id)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
