import { NextResponse } from 'next/server'
import { createClient } from '@/lib/local-db/server'

const supabase = createClient()

export async function POST(req: Request) {
  try {
    const {
      name,
      display_name,
      location,
      referees_display,
      rules,
    } = await req.json()

    if (!name || !display_name) {
      return NextResponse.json(
        { error: 'Nombre interno y nombre visible son requeridos' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('Sports')
      .insert({
        name: String(name).trim(),
        display_name: String(display_name).trim(),
        location: location ? String(location).trim() : null,
        referees_display: referees_display
          ? String(referees_display).trim()
          : null,
        rules: rules ? String(rules).trim() : null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, sport: data })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Error interno del servidor' },
      { status: 500 }
    )
  }
}