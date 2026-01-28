import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
    try {
        const supabase = await createClient()

        // 1. Zera contadores
        const { error: updateError } = await supabase
            .from('speakers')
            .update({ current_count: 0 })
            .neq('id', 0) // Update all

        if (updateError) {
            return NextResponse.json({ error: updateError.message }, { status: 500 })
        }

        // 2. Limpa histórico
        const { error: deleteError } = await supabase
            .from('count_history')
            .delete()
            .neq('id', 0) // Delete all

        if (deleteError) {
            return NextResponse.json({ error: deleteError.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : 'Erro desconhecido' },
            { status: 500 }
        )
    }
}
