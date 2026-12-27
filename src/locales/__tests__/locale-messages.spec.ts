import type { AppRouteRecord } from '@/router/types'
import { describe, expect, it } from 'vitest'
import enUS from '@/locales/en-US/common.json'
import zhCN from '@/locales/zh-CN/common.json'
import { appRouteSchema } from '@/router/app-route-schema'

function collectRoutes(routes: readonly AppRouteRecord[]): AppRouteRecord[] {
  return routes.flatMap(route => [
    route,
    ...(route.children
      ? collectRoutes(route.children)
      : []),
  ])
}

function flattenLeafEntries(value: Record<string, unknown>, prefix = ''): Map<string, unknown> {
  const result = new Map<string, unknown>()
  for (const [key, item] of Object.entries(value)) {
    const fullKey = prefix
      ? `${prefix}.${key}`
      : key
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      for (const [nestedKey, nestedValue] of flattenLeafEntries(item as Record<string, unknown>, fullKey))
        result.set(nestedKey, nestedValue)
    }
    else {
      result.set(fullKey, item)
    }
  }
  return result
}

describe('locale message symmetry and route title keys', () => {
  const zhEntries = flattenLeafEntries(zhCN)
  const enEntries = flattenLeafEntries(enUS)

  it('keeps zh-CN and en-US leaf key sets strictly identical', () => {
    const zhKeys = [
      ...zhEntries.keys(),
    ].sort()
    const enKeys = [
      ...enEntries.keys(),
    ].sort()
    expect(enKeys).toEqual(zhKeys)
  })

  it('requires every locale leaf value to be a non-empty string', () => {
    for (const [key, value] of zhEntries)
      expect(typeof value === 'string' && value.trim().length > 0, `zh-CN key "${key}" must be non-empty string`).toBe(true)
    for (const [key, value] of enEntries)
      expect(typeof value === 'string' && value.trim().length > 0, `en-US key "${key}" must be non-empty string`).toBe(true)
  })

  it('covers every route meta.titleKey in both locales', () => {
    for (const route of collectRoutes(appRouteSchema)) {
      const titleKey = route.meta.titleKey
      if (!titleKey)
        continue
      expect(zhEntries.has(titleKey), `zh-CN missing route titleKey "${titleKey}" (${route.name})`).toBe(true)
      expect(enEntries.has(titleKey), `en-US missing route titleKey "${titleKey}" (${route.name})`).toBe(true)
    }
  })
})
