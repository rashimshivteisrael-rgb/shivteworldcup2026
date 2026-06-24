import { NextResponse } from 'next/server'
import { createClient } from '@/lib/local-db/server'
import crypto from 'crypto'

const supabase = createClient()

export async function POST(req: Request) {
  try {
    const { name, username, password } = await req.json()

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: 'Nombre, usuario y contraseña son requeridos' },
        { status: 400 }
      )
    }

    const profileId = crypto.randomUUID()

    const { error } = await supabase
      .from('referees')
      .insert({
        profile_id: profileId,
        name: String(name).trim(),
        username: String(username).trim(),
        password: String(password),
      })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, profileId })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Error interno del servidor' },
      { status: 500 }
    )
  }
}