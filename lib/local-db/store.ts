import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import type { QueryResult, QuerySpec } from './types'

type Row = Record<string, any>
type Database = Record<string, Row[]>

const TABLES = [
  'Sports',
  'admin_sessions',
  'admin_users',
  'admins',
  'coach_sessions',
  'coaches',
  'match_events',
  'match_final_state',
  'matches',
  'referee_sessions',
  'referees',
  'rest_schedule',
  'team_players',
  'teams',
]

const dataDir = process.env.DATA_DIR || path.join(process.cwd(), '.data')
const dataFile = path.join(dataDir, 'shivte-db.json')
let writeQueue: Promise<unknown> = Promise.resolve()

function initialDatabase(): Database {
  const db: Database = Object.fromEntries(TABLES.map((table) => [table, []]))
  const createdAt = new Date().toISOString()
  db.admins.push({
    id: 'admin-1',
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin2026',
    created_at: createdAt,
  })
  db.Sports.push({
    id: 1,
    name: 'futbol',
    display_name: 'Fútbol',
    location: null,
    referees_display: 'Árbitros',
    rules: null,
    created_at: createdAt,
  })
  const teams = [
    ['argentina', 'Argentina', 'argentina.png'],
    ['alemania', 'Alemania', 'alemania.png'],
    ['belgica', 'Bélgica', 'bélgica.png'],
    ['brasil', 'Brasil', 'brasil.png'],
    ['colombia', 'Colombia', 'colombia.png'],
    ['croacia', 'Croacia', 'croacia.png'],
    ['espana', 'España', 'españa.png'],
    ['francia', 'Francia', 'francia.png'],
    ['holanda', 'Holanda', 'holanda.png'],
    ['inglaterra', 'Inglaterra', 'inglaterra.png'],
    ['marruecos', 'Marruecos', 'marruecos.png'],
    ['noruega', 'Noruega', 'noruega.png'],
    ['portugal', 'Portugal', 'portugal.png'],
    ['senegal', 'Senegal', 'senegal.png'],
    ['uruguay', 'Uruguay', 'uruguay.png'],
    ['usa', 'USA', 'usa.png'],
  ]
  db.teams.push(...teams.map(([id, name, logo]) => ({
    id,
    name,
    coach_name: null,
    logo_url: `/team-logos/${logo}`,
    created_at: createdAt,
  })))
  return db
}

async function loadDatabase(): Promise<Database> {
  await mkdir(dataDir, { recursive: true })
  try {
    const parsed = JSON.parse(await readFile(dataFile, 'utf8')) as Database
    for (const table of TABLES) parsed[table] ||= []
    const primaryAdmin = parsed.admins.find((admin) => admin.id === 'admin-1')
    if (primaryAdmin) {
      primaryAdmin.username = process.env.ADMIN_USERNAME || primaryAdmin.username
      primaryAdmin.password = process.env.ADMIN_PASSWORD || primaryAdmin.password
    }
    return parsed
  } catch (error: any) {
    if (error?.code !== 'ENOENT') throw error
    const db = initialDatabase()
    await saveDatabase(db)
    return db
  }
}

async function saveDatabase(db: Database) {
  await mkdir(dataDir, { recursive: true })
  const tempFile = `${dataFile}.${process.pid}.tmp`
  await writeFile(tempFile, JSON.stringify(db, null, 2), 'utf8')
  await rename(tempFile, dataFile)
}

function matches(row: Row, spec: QuerySpec) {
  return spec.filters.every((filter) => {
    const current = row[filter.column]
    if (filter.op === 'eq') return current === filter.value
    if (filter.op === 'neq') return current !== filter.value
    return Array.isArray(filter.value) && filter.value.includes(current)
  })
}

function nextId(table: string, rows: Row[]) {
  if (table === 'Sports') {
    return rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1
  }
  return crypto.randomUUID()
}

function normalizeRows(table: string, values: unknown, existing: Row[]) {
  const list = Array.isArray(values) ? values : [values]
  const now = new Date().toISOString()
  return list.map((value) => {
    const row = { ...(value as Row) }
    row.id ??= nextId(table, [...existing, row])
    row.created_at ??= now
    return row
  })
}

function project(row: Row, columns?: string) {
  if (!columns || columns === '*') return { ...row }
  const selected: Row = {}
  for (const column of columns.split(',').map((item) => item.trim()).filter(Boolean)) {
    selected[column] = row[column]
  }
  return selected
}

function finish(rows: Row[], spec: QuerySpec, count?: number): QueryResult {
  let result = rows.map((row) => project(row, spec.columns))
  if (spec.order) {
    const { column, ascending } = spec.order
    result.sort((a, b) => {
      const left = a[column]
      const right = b[column]
      if (left === right) return 0
      return (left ?? '') < (right ?? '') ? (ascending ? -1 : 1) : (ascending ? 1 : -1)
    })
  }
  if (spec.limit !== undefined) result = result.slice(0, spec.limit)
  if (spec.head) return { data: null, error: null, count: count ?? result.length }
  if (spec.single === 'single') {
    if (result.length !== 1) {
      return { data: null, error: { message: `Se esperaba un registro y se encontraron ${result.length}` }, count }
    }
    return { data: result[0], error: null, count }
  }
  if (spec.single === 'maybeSingle') {
    if (result.length > 1) {
      return { data: null, error: { message: `Se esperaba como máximo un registro y se encontraron ${result.length}` }, count }
    }
    return { data: result[0] ?? null, error: null, count }
  }
  return { data: result, error: null, count }
}

async function run(spec: QuerySpec): Promise<QueryResult> {
  const db = await loadDatabase()
  const table = spec.table === 'matches_view' ? 'matches' : spec.table
  db[table] ||= []
  const rows = db[table]

  if (spec.action === 'select') {
    const selected = rows.filter((row) => matches(row, spec))
    return finish(selected, spec, spec.count ? selected.length : undefined)
  }

  if (spec.action === 'insert') {
    const inserted = normalizeRows(table, spec.values, rows)
    rows.push(...inserted)
    await saveDatabase(db)
    return finish(inserted, spec)
  }

  if (spec.action === 'upsert') {
    const incoming = normalizeRows(table, spec.values, rows)
    const conflict = spec.onConflict || 'id'
    const saved = incoming.map((row) => {
      const index = rows.findIndex((existing) => existing[conflict] === row[conflict])
      if (index === -1) {
        rows.push(row)
        return row
      }
      rows[index] = { ...rows[index], ...row }
      return rows[index]
    })
    await saveDatabase(db)
    return finish(saved, spec)
  }

  const affected = rows.filter((row) => matches(row, spec))
  if (spec.action === 'update') {
    for (const row of affected) Object.assign(row, spec.values, { updated_at: new Date().toISOString() })
    await saveDatabase(db)
    return finish(affected, spec)
  }

  db[table] = rows.filter((row) => !matches(row, spec))
  await saveDatabase(db)
  return finish(affected, spec)
}

export function executeQuery(spec: QuerySpec): Promise<QueryResult> {
  const result = writeQueue.then(() => run(spec))
  writeQueue = result.catch(() => undefined)
  return result.catch((error: any) => ({
    data: null,
    error: { message: error?.message || 'Error de almacenamiento local' },
  }))
}
