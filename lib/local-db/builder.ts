import type { QueryResult, QuerySpec } from './types'

type Executor = (spec: QuerySpec) => Promise<QueryResult>

export class LocalQuery {
  private spec: QuerySpec

  constructor(table: string, private executeQuery: Executor) {
    this.spec = { table, action: 'select', filters: [] }
  }

  select(columns = '*', options?: { count?: 'exact'; head?: boolean }) {
    this.spec.columns = columns || '*'
    this.spec.count = options?.count
    this.spec.head = options?.head
    return this
  }

  insert(values: unknown) {
    this.spec.action = 'insert'
    this.spec.values = values
    return this
  }

  update(values: unknown) {
    this.spec.action = 'update'
    this.spec.values = values
    return this
  }

  upsert(values: unknown, options?: { onConflict?: string }) {
    this.spec.action = 'upsert'
    this.spec.values = values
    this.spec.onConflict = options?.onConflict
    return this
  }

  delete() {
    this.spec.action = 'delete'
    return this
  }

  eq(column: string, value: unknown) {
    this.spec.filters.push({ op: 'eq', column, value })
    return this
  }

  neq(column: string, value: unknown) {
    this.spec.filters.push({ op: 'neq', column, value })
    return this
  }

  in(column: string, value: unknown[]) {
    this.spec.filters.push({ op: 'in', column, value })
    return this
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.spec.order = { column, ascending: options?.ascending !== false }
    return this
  }

  limit(value: number) {
    this.spec.limit = value
    return this
  }

  single() {
    this.spec.single = 'single'
    return this
  }

  maybeSingle() {
    this.spec.single = 'maybeSingle'
    return this
  }

  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.executeQuery(this.spec).then(onfulfilled, onrejected)
  }
}

export function makeClient(executor: Executor) {
  return {
    from(table: string) {
      return new LocalQuery(table, executor)
    },
  }
}
