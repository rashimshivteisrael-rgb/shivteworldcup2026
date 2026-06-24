import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/local-db/store'
import type { QuerySpec } from '@/lib/local-db/types'

export const dynamic = 'force-dynamic'

const PUBLIC_TABLES = new Set([
  'Sports',
  'match_events',
  'match_final_state',
  'matches',
  'matches_view',
  'teams',
])

async function hasAdminSession(req: NextRequest) {
  const token = req.cookies.get('admin_session')?.value
  if (!token) return false
  const result = await executeQuery({
    table: 'admin_sessions',
    action: 'select',
    filters: [{ op: 'eq', column: 'token', value: token }],
    single: 'maybeSingle',
  })
  return Boolean(result.data)
}

export async function POST(req: NextRequest) {
  try {
    const spec = (await req.json()) as QuerySpec
    if (!spec?.table || !spec?.action || !Array.isArray(spec.filters)) {
      return NextResponse.json({ error: 'Consulta inválida' }, { status: 400 })
    }

    const adminRequired = spec.action !== 'select' || !PUBLIC_TABLES.has(spec.table)
    if (adminRequired && !(await hasAdminSession(req))) {
      return NextResponse.json({ error: 'Sesión de administrador requerida' }, { status: 403 })
    }

    return NextResponse.json(await executeQuery(spec))
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Consulta inválida' },
      { status: 400 },
    )
  }
}
