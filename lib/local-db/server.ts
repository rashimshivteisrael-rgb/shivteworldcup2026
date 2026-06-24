import { makeClient } from './builder'
import { executeQuery } from './store'

export function createClient(..._args: unknown[]) {
  return makeClient(executeQuery)
}
