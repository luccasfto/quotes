import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('speakers')
    .select('*, count:current_count')
    .order('created_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { name } = await request.json()

    console.log('[v0] Adicionando speaker:', name)

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Nome é obrigatório' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('speakers')
      .insert([{ name: name.trim(), current_count: 0 }])
      .select('*, count:current_count')

    if (error) {
      console.log('[v0] Erro ao inserir:', error)
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'Este participante já existe.' },
          { status: 409 }
        )
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log('[v0] Speaker adicionado:', data)
    return NextResponse.json(data[0], { status: 201 })
  } catch (err) {
    console.log('[v0] Erro na API speakers:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro desconhecido' },
      { status: 500 }
    )
  }
}
