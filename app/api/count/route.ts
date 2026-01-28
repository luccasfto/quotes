import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { speaker_id, action } = await request.json()

    if (!speaker_id || !action) {
      return NextResponse.json(
        { error: 'speaker_id e action são obrigatórios' },
        { status: 400 }
      )
    }

    // Get current count
    const { data: speaker, error: fetchError } = await supabase
      .from('speakers')
      .select('current_count')
      .eq('id', speaker_id)
      .single()

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    const newCount =
      action === 'increment'
        ? speaker.current_count + 1
        : Math.max(speaker.current_count - 1, 0)

    // Update speaker count
    const { error: updateError } = await supabase
      .from('speakers')
      .update({ current_count: newCount })
      .eq('id', speaker_id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Add to history
    const { error: historyError } = await supabase.from('count_history').insert([
      {
        speaker_id,
        count: newCount,
        timestamp: new Date().toISOString(),
      },
    ])

    if (historyError) {
      return NextResponse.json({ error: historyError.message }, { status: 500 })
    }

    return NextResponse.json({ count: newCount, success: true })
  } catch (err) {
    console.log('[v0] Erro na API count:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro desconhecido' },
      { status: 500 }
    )
  }
}
