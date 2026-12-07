// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import i18n, { setLocale } from '@/locales/i18n'
import NotFoundPage from '@/pages/not-found.vue'

const mountedContainers: HTMLElement[] = []

afterEach(() => {
  mountedContainers.splice(0).forEach((container) => {
    container.remove()
  })
  document.body.innerHTML = ''
})

describe('not found page', () => {
  it('renders localized copy and navigates back home on click', async () => {
    await setLocale('zh-CN')

    const container = document.createElement('div')
    document.body.appendChild(container)
    mountedContainers.push(container)

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/',
          name: 'Home',
          component: { template: '<div data-testid="home-stub">home</div>' },
        },
        { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundPage },
      ],
    })

    const app = createApp(RouterView)
    const pinia = createPinia()
    setActivePinia(pinia)
    app.use(pinia)
    app.use(i18n)
    app.use(router)

    await router.push('/missing')
    await router.isReady()
    app.mount(container)
    await nextTick()

    expect(container.querySelector('[data-testid="not-found-page"]')?.textContent).toContain('404 · 页面不存在')

    await setLocale('en-US')
    await nextTick()
    expect(container.querySelector('[data-testid="not-found-page"]')?.textContent).toContain('404 · Page Not Found')

    container.querySelector<HTMLButtonElement>('[data-testid="not-found-back-home"]')?.click()
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(router.currentRoute.value.path).toBe('/')

    app.unmount()
    await setLocale('zh-CN')
  })
})
