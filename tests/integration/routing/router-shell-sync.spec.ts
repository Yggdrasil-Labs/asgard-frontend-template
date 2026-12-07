// @vitest-environment jsdom
import type { Component } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { createMemoryHistory, RouterView } from 'vue-router'
import { env } from '@/config/env'
import i18n, { setLocale } from '@/locales/i18n'
import router, { createAppRouter } from '@/router'
import { useMenuStore, useTabsStore } from '@/stores'

const mountedContainers: HTMLElement[] = []

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

afterEach(() => {
  sessionStorage.clear()
  mountedContainers.splice(0).forEach((container) => {
    container.remove()
  })
  document.body.innerHTML = ''
})

async function mountRouter(path: string, appRouter = router, renderRoute = false) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  mountedContainers.push(container)

  const Host = defineComponent({
    setup() {
      return () => renderRoute
        ? h(RouterView)
        : null
    },
  })

  const app = createApp(Host)
  const pinia = createPinia()

  setActivePinia(pinia)
  app.use(pinia)
  app.use(i18n)
  app.use(appRouter)

  await appRouter.push(path)
  await appRouter.isReady()
  app.mount(container)
  await nextTick()

  return {
    container,
    menuStore: useMenuStore(),
    tabsStore: useTabsStore(),
    unmount() {
      app.unmount()
      container.remove()
    },
  }
}

describe('router shell sync', () => {
  it('activates current menu item and tab on navigation', async () => {
    await setLocale('zh-CN')
    const app = await mountRouter('/pro-form-demo')

    expect(app.menuStore.activeKey).toBe('ProFormDemo')
    expect(app.tabsStore.activeKey).toBe('ProFormDemo')
    expect(app.tabsStore.items.find(item => item.key === 'Home')?.pinned).toBe(true)
    expect(app.tabsStore.items.find(item => item.key === 'Home')?.closable).toBe(false)
    expect(app.tabsStore.items.some(item => item.key === 'ProFormDemo')).toBe(true)

    await router.push('/pro-detail-demo')
    await nextTick()

    expect(app.menuStore.activeKey).toBe('ProDetailDemo')
    expect(app.tabsStore.activeKey).toBe('ProDetailDemo')
    expect(app.tabsStore.items.some(item => item.key === 'Home')).toBe(true)
    expect(document.title).toBe(`ProDetail 示例 - ${env.APP_NAME}`)

    app.unmount()
  }, 15000)

  it('keeps localized document.title across query and hash changes and reacts to locale switch', async () => {
    await setLocale('en-US')
    const app = await mountRouter('/pro-detail-demo')

    try {
      expect(document.title).toBe(`ProDetail Demo - ${env.APP_NAME}`)

      await router.push('/pro-detail-demo?page=2')
      await nextTick()
      expect(document.title).toBe(`ProDetail Demo - ${env.APP_NAME}`)

      await router.push('/pro-detail-demo?page=2#details')
      await nextTick()
      expect(document.title).toBe(`ProDetail Demo - ${env.APP_NAME}`)

      await setLocale('zh-CN')
      await nextTick()
      expect(document.title).toBe(`ProDetail 示例 - ${env.APP_NAME}`)
    }
    finally {
      app.unmount()
      await setLocale('zh-CN')
    }
  })

  it('routes unmatched paths to NotFound without opening a tab', async () => {
    await setLocale('zh-CN')
    const app = await mountRouter('/')
    const initialTabCount = app.tabsStore.items.length

    await router.push('/missing-page-path')
    await nextTick()

    expect(router.currentRoute.value.name).toBe('NotFound')
    expect(router.currentRoute.value.meta.layout).toBe('blank')
    expect(app.tabsStore.items).toHaveLength(initialTabCount)
    expect(app.tabsStore.items.some(item => item.key === 'NotFound')).toBe(false)
    expect(document.title).toBe(`页面不存在 - ${env.APP_NAME}`)

    app.unmount()
  })

  it('refreshes document.title when messages recover without changing the locale', async () => {
    await setLocale('en-US')
    const englishMessages = i18n.global.getLocaleMessage('en-US')
    i18n.global.setLocaleMessage('en-US', {})
    const app = await mountRouter('/pro-detail-demo')

    try {
      expect(document.title).toBe(`ProDetail 示例 - ${env.APP_NAME}`)
      i18n.global.setLocaleMessage('en-US', englishMessages)
      await nextTick()

      expect(i18n.global.locale.value).toBe('en-US')
      expect(document.title).toBe(`ProDetail Demo - ${env.APP_NAME}`)
    }
    finally {
      i18n.global.setLocaleMessage('en-US', englishMessages)
      app.unmount()
      await setLocale('zh-CN')
    }
  })

  it.each([
    new TypeError('Failed to fetch dynamically imported module: /console/broken.js'),
    new Error('Unable to preload CSS for /console/broken.css'),
  ])('preserves the base path and reloads at most once after %s', async (error) => {
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory('/console/'),
      navigate,
    })

    subRouter.addRoute({
      name: 'BrokenChunk',
      path: '/broken-chunk',
      component: () => Promise.reject(error),
      meta: { title: 'Broken' },
    })

    await subRouter.push('/broken-chunk?page=2').catch(() => {})
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith(new URL('/console/broken-chunk?page=2', window.location.href).href)

    await subRouter.push('/broken-chunk?page=2').catch(() => {})
    expect(navigate).toHaveBeenCalledTimes(1)
  })

  it('rejects an off-origin recovery target', async () => {
    const navigate = vi.fn()
    const rootRouter = createAppRouter({
      history: createMemoryHistory(),
      navigate,
    })
    rootRouter.addRoute({
      name: 'NotFound',
      path: '/:pathMatch(.*)*',
      component: () => Promise.reject(new Error('Unable to preload CSS for /missing.css')),
    })

    await expect(rootRouter.push('//example.invalid/missing')).rejects.toThrow('Unable to preload CSS')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('ignores a stale chunk failure after a newer navigation succeeds', async () => {
    setActivePinia(createPinia())
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory('/console/'),
      navigate,
    })
    const slowChunk = deferred<Component>()
    const loadSlowChunk = vi.fn(() => slowChunk.promise)
    subRouter.addRoute({ name: 'Slow', path: '/slow', component: loadSlowChunk })
    subRouter.addRoute({
      name: 'Ready',
      path: '/ready',
      component: defineComponent({}),
      meta: { title: 'Ready' },
    })

    const slowNavigation = subRouter.push('/slow').catch(error => error)
    await vi.waitFor(() => expect(loadSlowChunk).toHaveBeenCalledOnce())
    await subRouter.push('/ready')
    slowChunk.reject(new Error('Unable to preload CSS for /slow.css'))
    await slowNavigation

    expect(navigate).not.toHaveBeenCalled()
    expect(sessionStorage.getItem('asgard:chunk-reload-path')).toBeNull()
    expect(subRouter.currentRoute.value.path).toBe('/ready')
    expect(document.title).toBe(`Ready - ${env.APP_NAME}`)
    expect(useMenuStore().activeKey).toBe('Ready')
    expect(useTabsStore().activeKey).toBe('Ready')
  })

  it.each(['push', 'replace', 'back'] as const)('ignores stale chunks as soon as %s starts a newer navigation', async (method) => {
    setActivePinia(createPinia())
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory(),
      navigate,
    })
    const slowChunk = deferred<Component>()
    const allowLeave = deferred<boolean>()
    const leaveStarted = deferred<void>()
    const loadSlowChunk = vi.fn(() => slowChunk.promise)
    subRouter.addRoute({
      name: 'Current',
      path: '/current',
      component: defineComponent({
        beforeRouteLeave(to) {
          if (to.path === '/ready') {
            leaveStarted.resolve()
            return allowLeave.promise
          }
        },
        render: () => null,
      }),
    })
    subRouter.addRoute({ name: 'Slow', path: '/slow', component: loadSlowChunk })
    subRouter.addRoute({
      name: 'Ready',
      path: '/ready',
      component: defineComponent({
        render: () => null,
      }),
    })
    const app = await mountRouter('/ready', subRouter, true)
    await subRouter.push('/current')

    try {
      const slowNavigation = subRouter.push('/slow').catch(error => error)
      await vi.waitFor(() => expect(loadSlowChunk).toHaveBeenCalledOnce())
      const readyNavigation = method === 'back'
        ? subRouter.back()
        : subRouter[method]('/ready')
      await leaveStarted.promise
      slowChunk.reject(new Error('Unable to preload CSS for /slow.css'))
      await slowNavigation

      expect(navigate).not.toHaveBeenCalled()
      expect(sessionStorage.getItem('asgard:chunk-reload-path')).toBeNull()
      allowLeave.resolve(true)
      await readyNavigation
      await vi.waitFor(() => expect(subRouter.currentRoute.value.path).toBe('/ready'))
    }
    finally {
      allowLeave.resolve(false)
      app.unmount()
    }
  })

  it('distinguishes overlapping navigations to the same URL and still recovers the latest failure', async () => {
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory('/console/'),
      navigate,
    })
    const firstChunk = deferred<Component>()
    const latestChunk = deferred<Component>()
    const loadChunk = vi.fn<() => Promise<Component>>()
      .mockReturnValueOnce(firstChunk.promise)
      .mockReturnValueOnce(latestChunk.promise)
    subRouter.addRoute({ name: 'Slow', path: '/slow', component: loadChunk })

    const firstNavigation = subRouter.push('/slow?page=2#details').catch(error => error)
    await vi.waitFor(() => expect(loadChunk).toHaveBeenCalledTimes(1))
    const latestNavigation = subRouter.push('/slow?page=2#details').catch(error => error)
    await vi.waitFor(() => expect(loadChunk).toHaveBeenCalledTimes(2))
    firstChunk.reject(new Error('Unable to preload CSS for /first.css'))
    await firstNavigation
    expect(navigate).not.toHaveBeenCalled()
    expect(sessionStorage.getItem('asgard:chunk-reload-path')).toBeNull()

    latestChunk.reject(new Error('Unable to preload CSS for /latest.css'))
    await latestNavigation
    expect(navigate).toHaveBeenCalledExactlyOnceWith(new URL('/console/slow?page=2#details', window.location.href).href)
  })

  it('invalidates stale chunks when a duplicate navigation skips beforeEach', async () => {
    setActivePinia(createPinia())
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory(),
      navigate,
    })
    const slowChunk = deferred<Component>()
    const loadChunk = vi.fn(() => slowChunk.promise)
    subRouter.addRoute({
      name: 'Ready',
      path: '/ready',
      component: defineComponent({}),
    })
    subRouter.addRoute({ name: 'Slow', path: '/slow', component: loadChunk })
    await subRouter.push('/ready')

    const slowNavigation = subRouter.push('/slow').catch(error => error)
    await vi.waitFor(() => expect(loadChunk).toHaveBeenCalledOnce())
    await subRouter.push('/ready')
    slowChunk.reject(new Error('Unable to preload CSS for /slow.css'))
    await slowNavigation

    expect(navigate).not.toHaveBeenCalled()
    expect(sessionStorage.getItem('asgard:chunk-reload-path')).toBeNull()
    expect(subRouter.currentRoute.value.path).toBe('/ready')
  })

  it('keeps the recovery marker and shell state when navigation fails', async () => {
    setActivePinia(createPinia())
    const navigate = vi.fn()
    const subRouter = createAppRouter({
      history: createMemoryHistory('/console/'),
      navigate,
    })
    subRouter.addRoute({
      name: 'Ready',
      path: '/ready',
      component: defineComponent({}),
      meta: { title: 'Ready' },
    })
    subRouter.addRoute({
      name: 'Blocked',
      path: '/blocked',
      component: defineComponent({}),
      meta: { title: 'Blocked' },
      beforeEnter: () => false,
    })
    subRouter.addRoute({
      name: 'BrokenChunk',
      path: '/broken-chunk',
      component: () => Promise.reject(new Error('Unable to preload CSS for /missing.css')),
    })

    await subRouter.push('/ready')
    await expect(subRouter.push('/broken-chunk')).rejects.toThrow('Unable to preload CSS')
    expect(navigate).toHaveBeenCalledTimes(1)
    await subRouter.push('/ready')
    await subRouter.push('/blocked')
    expect(subRouter.currentRoute.value.path).toBe('/ready')
    expect(document.title).toBe(`Ready - ${env.APP_NAME}`)
    expect(useMenuStore().activeKey).toBe('Ready')
    expect(useTabsStore().activeKey).toBe('Ready')
    await expect(subRouter.push('/broken-chunk')).rejects.toThrow('Unable to preload CSS')
    expect(navigate).toHaveBeenCalledTimes(1)
  })
})
