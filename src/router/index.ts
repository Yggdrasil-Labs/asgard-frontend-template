import type { RouteLocationNormalized, RouteLocationNormalizedLoaded, RouterHistory } from 'vue-router'
import { createRouter, createWebHistory } from 'vue-router'
import i18n, { initI18n } from '@/locales/i18n'
import { useMenuStore, useTabsStore } from '@/stores'
import { updatePageTitle } from '@/utils/initApp'
import { normalizedAppRouteSchema } from './app-route-tree'
import { createRouteRecords } from './app-routes'

const CHUNK_RELOAD_KEY = 'asgard:chunk-reload-path'
const CHUNK_ERROR_RE = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS for/i

export interface AppRouterOptions {
  history?: RouterHistory
  navigate?: (url: string) => void
}

function findRouteByPath(path: string) {
  for (const routeItem of normalizedAppRouteSchema) {
    if (routeItem.path === path)
      return routeItem

    if (routeItem.children) {
      const nested = routeItem.children.find(child => child.path === path)
      if (nested)
        return nested
    }
  }

  return null
}

function buildTabRecord(route: RouteLocationNormalizedLoaded) {
  const routeKey = String(route.name)

  return {
    key: routeKey,
    routeName: routeKey,
    path: route.path,
    fullPath: route.fullPath,
    title: String(route.meta.title ?? routeKey),
    titleKey: route.meta.titleKey,
    closable: route.meta.tab?.closable ?? routeKey !== 'Home',
    pinned: route.meta.tab?.pinned ?? routeKey === 'Home',
  }
}

function syncShellState(to: RouteLocationNormalizedLoaded) {
  const menuStore = useMenuStore()
  const tabsStore = useTabsStore()
  const currentKey = String(to.name)

  menuStore.syncRoute(String(to.meta.menu?.activeMenu ?? currentKey))

  const homeRoute = findRouteByPath('/')
  if (homeRoute && currentKey !== homeRoute.name && !tabsStore.items.some(item => item.key === homeRoute.name)) {
    tabsStore.syncRoute({
      key: homeRoute.name,
      routeName: homeRoute.name,
      path: homeRoute.path,
      fullPath: homeRoute.path,
      title: homeRoute.meta.title,
      titleKey: homeRoute.meta.titleKey,
      closable: homeRoute.meta.tab?.closable ?? false,
      pinned: homeRoute.meta.tab?.pinned ?? true,
    })
  }

  if (to.meta.tab?.enabled !== false) {
    tabsStore.syncRoute(buildTabRecord(to))
  }
}

function resolveDocumentTitle(route: RouteLocationNormalizedLoaded): string | undefined {
  const titleKey = route.meta.titleKey
  if (titleKey && i18n.global.te(titleKey))
    return i18n.global.t(titleKey)

  return route.meta.title
}

function syncDocumentTitle(route: RouteLocationNormalizedLoaded) {
  updatePageTitle(resolveDocumentTitle(route))
}

function clearChunkReloadMarker() {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY)
  }
  catch {
    // 忽略不可用的 sessionStorage
  }
}

export function createAppRouter(options: AppRouterOptions = {}) {
  let latestNavigation: RouteLocationNormalized | undefined
  const history = options.history ?? createWebHistory(import.meta.env.BASE_URL)
  const appRouter = createRouter({
    history: {
      ...history,
      get location() { return history.location },
      get state() { return history.state },
      listen(callback) {
        return history.listen((...args) => {
          // 浏览器前进、后退绕过 push/replace，同样需要在离开守卫之前淘汰旧目标。
          if (appRouter.listening)
            latestNavigation = undefined
          callback(...args)
        })
      },
    },
    routes: createRouteRecords(),
  })

  // 重复导航不经过 beforeEach，离开守卫也可能挂起；发起新导航时立即淘汰旧目标。
  for (const method of ['push', 'replace'] as const) {
    const navigate = appRouter[method]
    appRouter[method] = (to) => {
      latestNavigation = undefined
      return navigate(to)
    }
  }

  appRouter.beforeEach((to) => {
    latestNavigation = to
  })

  appRouter.onError((error, to) => {
    if (to !== latestNavigation)
      return

    const message = error instanceof Error
      ? error.message
      : String(error)
    if (!CHUNK_ERROR_RE.test(message))
      return

    const current = new URL(window.location.href)
    let target: URL
    try {
      target = new URL(appRouter.resolve(to).href, current)
      if (target.origin !== current.origin)
        return

      // 同一目标 URL 最多触发一次整页重载，防止静态资源持续缺失导致死循环。
      if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === target.href)
        return
      sessionStorage.setItem(CHUNK_RELOAD_KEY, target.href)
    }
    catch {
      return
    }

    if (options.navigate) {
      options.navigate(target.href)
    }
    else if (target.pathname === current.pathname && target.search === current.search) {
      // 仅变更锚点会留在当前文档，需要显式刷新以重新加载分片。
      if (target.hash !== current.hash)
        window.history.replaceState(window.history.state, '', target.href)
      window.location.reload()
    }
    else {
      window.location.assign(target.href)
    }
  })

  // 路由守卫（模板默认不做业务鉴权）
  // 路由后置守卫
  appRouter.afterEach((to, _from, failure) => {
    if (failure)
      return

    clearChunkReloadMarker()
    syncShellState(to)
    syncDocumentTitle(to)
  })

  return appRouter
}

const router = createAppRouter()

function syncCurrentRouteTitle() {
  if (router.currentRoute.value.matched.length > 0)
    syncDocumentTitle(router.currentRoute.value)
}

watch(() => resolveDocumentTitle(router.currentRoute.value), syncCurrentRouteTitle)
void initI18n().then(syncCurrentRouteTitle)

export default router
