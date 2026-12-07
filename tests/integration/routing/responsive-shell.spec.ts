// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { useI18nHelper } from '@/composables'
import { env } from '@/config/env'
import { STORAGE_KEYS } from '@/constants/storage'
import AppHeader from '@/layouts/components/AppHeader.vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import i18n, { applyLocale, setLocale } from '@/locales/i18n'
import { useAppShellStore } from '@/stores'

vi.mock('@/components/icon/AppIcon.vue', () => ({
  default: defineComponent({
    name: 'AppIcon',
    props: {
      name: {
        type: String,
        required: true,
      },
    },
    setup(props) {
      return () => h('span', { 'class': 'app-icon-stub', 'data-icon-name': props.name })
    },
  }),
}))

const mountedContainers: HTMLElement[] = []

afterEach(() => {
  mountedContainers.splice(0).forEach((container) => {
    container.remove()
  })
  document.body.innerHTML = ''
})

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width,
    writable: true,
  })
  window.dispatchEvent(new Event('resize'))
}

function createDummyPage(name: string) {
  return defineComponent({
    name,
    setup() {
      return () => h('div', { class: `${name.toLowerCase()}-page` }, name)
    },
  })
}

async function mountResponsiveShell(width: number) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  mountedContainers.push(container)

  setViewportWidth(width)

  const pinia = createPinia()
  setActivePinia(pinia)

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        component: DefaultLayout,
        children: [
          {
            path: '',
            name: 'Home',
            component: createDummyPage('Home'),
            meta: {
              title: '首页',
              titleKey: 'route.home',
              tab: {
                enabled: true,
                closable: false,
                pinned: true,
                singleton: true,
              },
              keepAlive: { enabled: false, strategy: 'routeName' },
            },
          },
        ],
      },
    ],
  })

  const app = createApp(defineComponent({
    setup() {
      return () => h(RouterView)
    },
  }))

  app.use(pinia)
  app.use(i18n)
  app.use(router)
  await router.push('/')
  await router.isReady()
  app.mount(container)
  await nextTick()
  await nextTick()

  return {
    app,
    container,
    shellStore: useAppShellStore(),
    unmount() {
      app.unmount()
      container.remove()
    },
  }
}

describe('responsive shell', () => {
  it('uses component translations while switching the app language', async () => {
    await setLocale('zh-CN')
    const container = document.createElement('div')
    const app = createApp({
      __i18n: [
        {
          locale: 'zh-CN',
          resource: {
            'button.confirm': '本地确认',
          },
        },
        {
          locale: 'en-US',
          resource: {
            'button.confirm': 'Local confirmation',
          },
        },
      ],
      setup() {
        const { t } = useI18nHelper()
        return () => t('button.confirm')
      },
    })
    app.use(i18n).mount(container)

    try {
      expect(container.textContent).toBe('本地确认')
      await setLocale('en-US')
      await nextTick()
      expect(container.textContent).toBe('Local confirmation')
      expect(i18n.global.t('button.confirm')).toBe('Confirm')
    }
    finally {
      app.unmount()
      await setLocale('zh-CN')
    }
  })

  it('exposes the shared app language through the template composable', async () => {
    await setLocale('zh-CN')
    const previousTitle = document.title
    let language!: ReturnType<typeof useI18nHelper>
    const app = createApp({
      setup() {
        language = useI18nHelper()
        return () => null
      },
    })
    app.use(i18n).mount(document.createElement('div'))

    try {
      expect(language.isChinese.value).toBe(true)
      expect(language.t('button.confirm')).toBe('确认')

      expect(language.toggleLanguage()).toBeUndefined()
      await vi.waitFor(() => expect(document.documentElement.lang).toBe('en-US'))
      expect(language.isEnglish.value).toBe(true)
      expect(language.currentLocale.value).toBe(i18n.global.locale.value)
      expect(language.t('button.confirm')).toBe('Confirm')

      expect(language.cycleLanguage()).toBeUndefined()
      await vi.waitFor(() => expect(document.documentElement.lang).toBe('zh-CN'))

      language.currentLocale.value = 'en-US'
      await vi.waitFor(() => expect(document.documentElement.lang).toBe('en-US'))
      expect(localStorage.setItem).toHaveBeenLastCalledWith(STORAGE_KEYS.LOCALE, 'en-US')

      language.setPageTitle('Template page')
      await nextTick()
      expect(document.title).toBe(`Template page - ${env.APP_NAME}`)
    }
    finally {
      app.unmount()
      document.title = previousTitle
      await setLocale('zh-CN')
    }
  })

  it('applies overlapping language operations in call order across composable instances', async () => {
    await setLocale('zh-CN')
    let first!: ReturnType<typeof useI18nHelper>
    let second!: ReturnType<typeof useI18nHelper>
    const app = createApp({
      setup() {
        first = useI18nHelper()
        second = useI18nHelper()
        return () => null
      },
    })
    app.use(i18n).mount(document.createElement('div'))

    try {
      for (const method of ['toggleLanguage', 'cycleLanguage'] as const) {
        vi.mocked(localStorage.setItem).mockClear()
        first[method]()
        second[method]()
        await vi.waitFor(() => {
          expect(localStorage.setItem).toHaveBeenCalledExactlyOnceWith(STORAGE_KEYS.LOCALE, 'zh-CN')
        })
        expect(document.documentElement.lang, method).toBe('zh-CN')
      }

      vi.mocked(localStorage.setItem).mockClear()
      const preference = String('en-US')
      expect(first.switchLocale(preference)).toBeUndefined()
      first.switchLocale('unsupported')
      second.cycleLanguage()
      await vi.waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledExactlyOnceWith(STORAGE_KEYS.LOCALE, 'zh-CN')
      })
      expect(i18n.global.locale.value).toBe('zh-CN')
      expect(localStorage.setItem).toHaveBeenLastCalledWith(STORAGE_KEYS.LOCALE, 'zh-CN')
    }
    finally {
      app.unmount()
      await setLocale('zh-CN')
    }
  })

  it('emits a language change after the header and document update', async () => {
    await setLocale('zh-CN')
    const container = document.body.appendChild(document.createElement('div'))
    const onLocaleChange = vi.fn()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/',
          component: createDummyPage('Home'),
        },
      ],
    })
    await router.push('/')
    const app = createApp(() => h(AppHeader, { onLocaleChange }))
    app.use(router).use(i18n).mount(container)

    try {
      const trigger = container.querySelector<HTMLButtonElement>('.app-header__locale-trigger')!
      expect(trigger.textContent).toContain('简体中文')
      trigger.click()

      const english = await vi.waitFor(() => {
        const item = Array.from(document.body.querySelectorAll<HTMLElement>('[role="menuitem"]'))
          .find(option => option.textContent?.trim() === 'English')
        expect(item).toBeDefined()
        return item!
      })
      english.click()

      await vi.waitFor(() => {
        expect(trigger.textContent).toContain('English')
        expect(i18n.global.locale.value).toBe('en-US')
        expect(document.documentElement.lang).toBe('en-US')
        expect(localStorage.setItem).toHaveBeenLastCalledWith(STORAGE_KEYS.LOCALE, 'en-US')
        expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith('en-US')
      })
    }
    finally {
      app.unmount()
      await setLocale('zh-CN')
    }
  })

  it('keeps the latest supported language when language requests overlap', async () => {
    await setLocale('zh-CN')
    await expect(Promise.all([
      applyLocale('en-US'),
      applyLocale('zh-CN'),
      applyLocale('unsupported'),
    ])).resolves.toEqual([false, false, false])

    expect(i18n.global.locale.value).toBe('zh-CN')
    expect(document.documentElement.lang).toBe('zh-CN')
    expect(localStorage.setItem).toHaveBeenLastCalledWith(STORAGE_KEYS.LOCALE, 'zh-CN')
  })

  it('updates the active language even if saving the preference fails', async () => {
    await setLocale('zh-CN')
    const error = new Error('storage unavailable')
    vi.mocked(localStorage.setItem).mockImplementationOnce(() => {
      throw error
    })
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      await expect(applyLocale('en-US')).resolves.toBe(true)
      expect(i18n.global.locale.value).toBe('en-US')
      expect(document.documentElement.lang).toBe('en-US')
      expect(log).toHaveBeenCalledWith('保存语言偏好失败:', error)
    }
    finally {
      log.mockRestore()
      await setLocale('zh-CN')
    }
  })

  it('applies breakpoint state in the shell store', () => {
    setActivePinia(createPinia())
    const shellStore = useAppShellStore()

    shellStore.setViewportWidth(375)
    expect(shellStore.device).toBe('mobile')
    expect(shellStore.drawerVisible).toBe(false)
    expect(shellStore.siderCollapsed).toBe(false)

    shellStore.setViewportWidth(1024)
    expect(shellStore.device).toBe('tablet')
    expect(shellStore.drawerVisible).toBe(false)
    expect(shellStore.siderCollapsed).toBe(true)

    shellStore.setViewportWidth(1440)
    expect(shellStore.device).toBe('desktop')
    expect(shellStore.drawerVisible).toBe(false)
    expect(shellStore.siderCollapsed).toBe(false)
  })

  it('switches to drawer navigation on mobile width', async () => {
    const app = await mountResponsiveShell(375)
    const navToggle = app.container.querySelector<HTMLElement>('[data-testid="header-nav-toggle"]')
    const tabs = app.container.querySelector<HTMLElement>('.app-tabs')

    expect(app.shellStore.device).toBe('mobile')
    expect(app.container.querySelector('.app-sider')?.classList.contains('is-hidden')).toBe(true)
    expect(navToggle?.getAttribute('aria-label')).toBe('打开菜单')
    expect(navToggle?.textContent?.trim()).toBe('')
    expect(navToggle?.querySelector('.app-icon-stub')?.getAttribute('data-icon-name')).toBe('expand')
    expect(tabs).toBeNull()

    app.container.querySelector('[data-testid="header-nav-toggle"]')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(app.shellStore.drawerVisible).toBe(true)
    expect(app.container.querySelector('.app-sider')?.classList.contains('is-hidden')).toBe(false)
    expect(navToggle?.getAttribute('aria-label')).toBe('关闭菜单')
    expect(navToggle?.textContent?.trim()).toBe('')
    expect(navToggle?.querySelector('.app-icon-stub')?.getAttribute('data-icon-name')).toBe('close')

    app.unmount()
  })

  it('locks the shell to the viewport and delegates scrolling to the main region', async () => {
    const app = await mountResponsiveShell(1440)

    const shellRoot = app.container.querySelector<HTMLElement>('.default-layout')
    const shellViewport = app.container.querySelector<HTMLElement>('.default-layout__shell')
    const shellBody = app.container.querySelector<HTMLElement>('.default-layout__body')
    const header = app.container.querySelector<HTMLElement>('.app-header')
    const navToggle = app.container.querySelector<HTMLElement>('[data-testid="header-nav-toggle"]')
    const content = app.container.querySelector<HTMLElement>('.default-layout__content')
    const main = app.container.querySelector<HTMLElement>('.default-layout__main')
    const surface = app.container.querySelector<HTMLElement>('.default-layout__main-surface')
    const pageContainer = app.container.querySelector<HTMLElement>('.default-layout__page-container')

    expect(shellRoot).not.toBeNull()
    expect(shellViewport).not.toBeNull()
    expect(shellBody).not.toBeNull()
    expect(header).not.toBeNull()
    expect(navToggle).toBeNull()
    expect(content).not.toBeNull()
    expect(main).not.toBeNull()
    expect(surface).not.toBeNull()
    expect(pageContainer).not.toBeNull()
    expect(surface?.contains(pageContainer as Node)).toBe(true)

    app.unmount()
  })

  it('updates shell header and menu titles when switching locale', async () => {
    await setLocale('zh-CN')
    const app = await mountResponsiveShell(1440)

    try {
      expect(app.container.querySelector('.app-header__title')?.textContent).toBe('首页')
      expect(app.container.querySelector('.app-sider__title')?.textContent).toBe('首页')

      await setLocale('en-US')
      await nextTick()
      await nextTick()

      expect(app.container.querySelector('.app-header__title')?.textContent).toBe('Home')
      expect(app.container.querySelector('.app-sider__title')?.textContent).toBe('Home')
    }
    finally {
      app.unmount()
      await setLocale('zh-CN')
    }
  })
})
