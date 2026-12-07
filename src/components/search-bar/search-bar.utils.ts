import type { ProFormContext } from '@/types/pro-form'
import type {
  SearchFieldSchema,
  SearchRouteQuery,
  SearchSerializedValues,
} from '@/types/search-bar'
import { buildRouteQueryKey, SEARCH_CLEARED_QUERY_KEY, stripRouteQueryNamespace } from './query-protocol'

export function searchValuesEqual(previous: unknown, nextValue: unknown): boolean {
  if (Object.is(previous, nextValue))
    return true
  if (previous instanceof Date && nextValue instanceof Date)
    return previous.getTime() === nextValue.getTime()
  if (!previous || !nextValue || typeof previous !== 'object' || typeof nextValue !== 'object')
    return false
  if (Array.isArray(previous) !== Array.isArray(nextValue))
    return false
  if (!Array.isArray(previous) && (Object.getPrototypeOf(previous) !== Object.prototype || Object.getPrototypeOf(nextValue) !== Object.prototype))
    return false
  const previousValues = previous as Record<string, unknown>
  const nextValues = nextValue as Record<string, unknown>
  const keys = Object.keys(previousValues)
  return keys.length === Object.keys(nextValues).length
    && keys.every(key => Object.hasOwn(nextValues, key) && searchValuesEqual(previousValues[key], nextValues[key]))
}

function isEmptySearchValue(value: unknown): boolean {
  if (value == null)
    return true
  if (typeof value === 'string')
    return value.trim() === ''
  if (Array.isArray(value))
    return value.length === 0 || value.every(item => isEmptySearchValue(item))
  return false
}

function normalizeQueryValue(value: unknown, valueType: string): unknown {
  if (valueType === 'array' || valueType === 'dateRange') {
    return value == null
      ? value
      : Array.isArray(value)
        ? value
        : [value]
  }
  const scalar = Array.isArray(value) && value.length <= 1
    ? value[0]
    : value
  if (valueType === 'boolean' && (scalar === 'true' || scalar === 'false'))
    return scalar === 'true'
  if (valueType === 'number' && typeof scalar === 'string' && scalar.trim() !== '' && Number.isFinite(Number(scalar)))
    return Number(scalar)
  return scalar
}

function filterEmptyEntries(source: SearchSerializedValues): SearchSerializedValues {
  const entries = Object.entries(source).filter(([, value]) => !isEmptySearchValue(value))
  return Object.fromEntries(entries)
}

function withRouteNamespace(source: SearchSerializedValues, routeKey?: string): SearchSerializedValues {
  if (!routeKey)
    return source
  // 命名空间用于一个页面放多个 SearchBar 时隔离 query，避免同名字段互相覆盖。
  return Object.fromEntries(
    Object.entries(source).map(([key, value]) => [
      buildRouteQueryKey(routeKey, key),
      value,
    ]),
  )
}

function stripRouteNamespace(query: SearchRouteQuery, routeKey?: string): SearchRouteQuery {
  if (!routeKey)
    return query
  return stripRouteQueryNamespace(routeKey, query)
}

export function collectSearchRouteQueryKeys(
  schema: SearchFieldSchema[],
  values: Record<string, unknown>,
  context: ProFormContext,
  routeKey?: string,
): string[] {
  return Object.keys(serializeSearchRouteValues(schema, values, context, routeKey))
}

export function routeQueryContainsAnyKey(
  query: SearchRouteQuery,
  keys: string[],
): boolean {
  return keys.some(key => key in query)
}

export function mergeSearchDefaults(
  schema: SearchFieldSchema[],
  modelValue: Record<string, unknown>,
): Record<string, unknown> {
  const nextValue = { ...modelValue }

  for (const field of schema) {
    const fieldKey = field.meta.field
    if (!(fieldKey in nextValue) && field.meta.defaultValue !== undefined)
      nextValue[fieldKey] = field.meta.defaultValue
  }

  return nextValue
}

export function resolveSearchDependencies(
  schema: SearchFieldSchema[],
  previous: Record<string, unknown>,
  values: Record<string, unknown>,
  explicitFields: string[],
): Record<string, unknown> {
  const nextValue = { ...values }
  const explicit = new Set(explicitFields)
  const keys = new Set([
    ...Object.keys(previous),
    ...Object.keys(values),
  ])
  const affected = new Set([...keys].filter(key => !searchValuesEqual(previous[key], values[key])))
  // 沿依赖图传播，不因中间值已为空、等于默认值或显式传入而中断。
  for (let pass = 0; pass < schema.length; pass++) {
    let propagated = false
    for (const field of schema) {
      const key = field.meta.field
      if (affected.has(key))
        continue
      const dependencies = field.runtime?.dependencies ?? []
      if (!dependencies.some(dependency => affected.has(dependency)))
        continue
      affected.add(key)
      if (!explicit.has(key))
        nextValue[key] = field.meta.defaultValue
      propagated = true
    }
    if (!propagated)
      break
  }
  return nextValue
}

export function serializeSearchValues(
  schema: SearchFieldSchema[],
  values: Record<string, unknown>,
  context: ProFormContext,
  routeKey?: string,
): SearchSerializedValues {
  const serialized: SearchSerializedValues = {}

  for (const field of schema) {
    const fieldKey = field.meta.field
    const rawValue = values[fieldKey]

    if (isEmptySearchValue(rawValue))
      continue

    const transform = field.runtime?.transform?.serialize
    const result = transform
      ? transform(rawValue, values, context)
      : rawValue

    if (isEmptySearchValue(result))
      continue

    if (result && typeof result === 'object' && !Array.isArray(result)) {
      // 允许一个字段展开成多个 query 参数，例如日期范围 => startDate / endDate。
      Object.assign(serialized, filterEmptyEntries(result as SearchSerializedValues))
      continue
    }

    serialized[fieldKey] = result
  }

  return withRouteNamespace(filterEmptyEntries(serialized), routeKey)
}

export function serializeSearchRouteValues(
  schema: SearchFieldSchema[],
  values: Record<string, unknown>,
  context: ProFormContext,
  routeKey?: string,
): SearchSerializedValues {
  const serialized = serializeSearchValues(schema, values, context)
  const clearedFields = schema
    .filter(field => Object.hasOwn(values, field.meta.field)
      && !isEmptySearchValue(field.meta.defaultValue)
      && isEmptySearchValue(values[field.meta.field]))
    .map(field => field.meta.field)
  // 仅路由记录显式清空，接口 payload 继续省略空值，既有非空 URL 保持原形状。
  if (clearedFields.length > 0)
    serialized[SEARCH_CLEARED_QUERY_KEY] = clearedFields
  return withRouteNamespace(serialized, routeKey)
}

export function deserializeSearchValues(
  schema: SearchFieldSchema[],
  query: SearchRouteQuery,
  context: ProFormContext,
  routeKey?: string,
): Record<string, unknown> {
  const { [SEARCH_CLEARED_QUERY_KEY]: clearedQuery, ...scopedQuery } = stripRouteNamespace(query, routeKey)
  const values: Record<string, unknown> = {}
  const clearedFields = new Set(Array.isArray(clearedQuery)
    ? clearedQuery
    : [clearedQuery])

  for (const field of schema) {
    const fieldKey = field.meta.field
    if (clearedFields.has(fieldKey)) {
      values[fieldKey] = undefined
      continue
    }
    const transform = field.runtime?.transform?.deserialize

    if (transform) {
      const transformed = transform(scopedQuery, context)
      if (!isEmptySearchValue(transformed))
        values[fieldKey] = transformed
      continue
    }

    const rawValue = normalizeQueryValue(scopedQuery[fieldKey], field.meta.valueType)
    if (!isEmptySearchValue(rawValue))
      values[fieldKey] = rawValue
  }

  return values
}

export function splitSchemaGroups(schema: SearchFieldSchema[]) {
  const basic: SearchFieldSchema[] = []
  const advanced: SearchFieldSchema[] = []

  for (const field of schema) {
    if (field.runtime?.visible === false)
      continue

    const group = field.ui.layout?.group ?? 'basic'
    if (group === 'advanced')
      advanced.push(field)
    else
      basic.push(field)
  }

  return { basic, advanced }
}

export function resolveVisibleFields(
  schema: SearchFieldSchema[],
  expanded: boolean,
  defaultVisibleCount: number,
): SearchFieldSchema[] {
  const { basic, advanced } = splitSchemaGroups(schema)

  if (expanded) {
    return [
      ...basic,
      ...advanced,
    ]
  }

  if (defaultVisibleCount <= 0)
    return []

  // 收起态只截取 basic 分组，advanced 字段统一通过“展开”进入视图。
  return basic.slice(0, defaultVisibleCount)
}
