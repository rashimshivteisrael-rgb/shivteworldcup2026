import { makeClient } from './builder'
import type { QuerySpec } from './types'

async function executeQuery(spec: QuerySpec) {
  try {
    const response = await fetch('/api/local-db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(spec),
      cache: 'no-store',
    })
    const result = await response.json()
    if (!response.ok) {
      return { data: null, error: { message: result.error || 'Error de almacenamiento' } }
    }
    return result
  } catch (error: any) {
    return { data: null, error: { message: error?.message || 'No se pudo conectar con el servidor' } }
  }
}

export function createClient(..._args: unknown[]) {
  return makeClient(executeQuery)
}
