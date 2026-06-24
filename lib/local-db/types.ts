export type Filter = {
  op: 'eq' | 'neq' | 'in'
  column: string
  value: unknown
}

export type QuerySpec = {
  table: string
  action: 'select' | 'insert' | 'update' | 'upsert' | 'delete'
  values?: unknown
  filters: Filter[]
  columns?: string
  order?: { column: string; ascending: boolean }
  limit?: number
  single?: 'single' | 'maybeSingle'
  count?: 'exact'
  head?: boolean
  onConflict?: string
}

export type QueryResult = {
  data: any
  error: { message: string } | null
  count?: number | null
}
