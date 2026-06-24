import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/local-db/store'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/admin/login' || pathname === '/api/admin/login') {
    return NextResponse.next()
  }
  if (
    request.method === 'GET' &&
    (pathname === '/api/admin/teams-list' || pathname === '/api/admin/referees-list')
  ) {
    return NextResponse.next()
  }

  const token = request.cookies.get('admin_session')?.value
  if (token) {
    const result = await executeQuery({
      table: 'admin_sessions',
      action: 'select',
      filters: [{ op: 'eq', column: 'token', value: token }],
      single: 'maybeSingle',
    })
    if (result.data) return NextResponse.next()
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Sesión de administrador requerida' }, { status: 401 })
  }

  return NextResponse.redirect(new URL('/admin/login', request.url))
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
