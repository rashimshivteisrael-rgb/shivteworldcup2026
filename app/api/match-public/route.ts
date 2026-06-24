import { NextResponse } from 'next/server'
import { createClient } from '@/lib/local-db/server'

const supabase = createClient()

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  const { data } = await supabase
    .from('matches')
    .select(`
      id,
      live_score_a,
      live_score_b,
      status,
      started_at
    `)
    .eq('id', id)
    .single()

  return NextResponse.json(data)
}