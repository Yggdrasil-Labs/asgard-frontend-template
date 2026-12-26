import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import type { AppRouteRecord } from './types'
import { appRouteSchema } from './app-route-schema'
import { getNormalizedAppRoutes } from './app-route-tree'

const views = import.meta.glob<{ default: Component }>('/src/pages/*.vue')

function resolvePageComponent(component: string) {
  const key = `/src/pages/${component}.vue`
  const loader = views[key]
  if (!loader)
    throw new Error(`View not found: ${component}`)

  return loader
}

function toRouteRecord(route: AppRouteRecord): RouteRecordRaw {
  return {
    path: route.path,
    name: route.name,
    component: resolvePageComponent(route.component),
    meta: route.meta,
    children: route.children?.map(toRouteRecord),
  }
}

export function createRouteRecords(routes: readonly AppRouteRecord[] = appRouteSchema): RouteRecordRaw[] {
  return getNormalizedAppRoutes(routes).map(toRouteRecord)
}
