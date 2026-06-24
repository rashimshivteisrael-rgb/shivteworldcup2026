import { NextResponse } from 'next/server'
import { createClient } from '@/lib/local-db/server'

const supabase = createClient()

export async function POST(req: Request) {
  try {
    const { sportId } = await req.json()

    if (!sportId) {
      return NextResponse.json(
        { error: 'sportId requerido' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('Sports')
      .delete()
      .eq('id', sportId)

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