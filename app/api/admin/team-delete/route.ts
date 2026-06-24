import { NextResponse } from 'next/server'
import { createClient } from '@/lib/local-db/server'

const supabase = createClient()

export async function POST(req: Request) {
  try {
    const { teamId } = await req.json()

    if (!teamId) {
      return NextResponse.json(
        { error: 'teamId requerido' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('teams')
      .delete()
      .eq('id', teamId)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Error interno del servidor' },
      { status: 500 }
    )
  }
}