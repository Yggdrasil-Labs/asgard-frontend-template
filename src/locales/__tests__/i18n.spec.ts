// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function createDeferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('i18n initialization and fallback preloading', () => {
  it.each([
    ['zh-CN', 'en-US', '确认', 'Confirm'],
    ['en-US', 'zh-CN', 'Confirm', '确认'],
  ] as const)('uses %s preference until the deadline, then activates ready %s messages', async (preferred, fallback, preferredText, fallbackText) => {
    vi.useFakeTimers()
    const preferredLoad = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock(`@/locales/${preferred}/common.json`, () => preferredLoad.promise)
    vi.doMock(`@/locales/${fallback}/common.json`, () => ({
      default: {
        button: { confirm: fallbackText },
      },
    }))
    vi.mocked(localStorage.getItem).mockReturnValue(preferred)
    vi.mocked(localStorage.setItem).mockClear()

    const { default: i18n, initI18n } = await import('@/locales/i18n')
    const initialized = vi.fn()
    const done = initI18n().then(initialized)
    try {
      await vi.waitFor(() => expect(i18n.global.getLocaleMessage(fallback)).not.toEqual({}))
      expect(initialized).not.toHaveBeenCalled()

      await vi.advanceTimersByTimeAsync(5000)
      expect(initialized).toHaveBeenCalledExactlyOnceWith(true)
      expect(document.documentElement.lang).toBe(fallback)
      expect(i18n.global.t('button.confirm')).toBe(fallbackText)

      preferredLoad.resolve({
        default: {
          button: { confirm: preferredText },
        },
      })
      await vi.waitFor(() => expect(i18n.global.getLocaleMessage(preferred)).not.toEqual({}))
      expect(i18n.global.locale.value).toBe(fallback)
      expect(document.documentElement.lang).toBe(fallback)
      expect(localStorage.setItem).not.toHaveBeenCalled()
    }
    finally {
      preferredLoad.resolve({ default: {} })
      await done
      vi.doUnmock(`@/locales/${preferred}/common.json`)
      vi.doUnmock(`@/locales/${fallback}/common.json`)
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it.each(['held', 'failed'])('finishes when the preferred bundle is %s and the fallback stays pending', async (preferredState) => {
    vi.useFakeTimers()
    const zhDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => preferredState === 'held'
      ? zhDeferred.promise
      : { default: {} })
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')

    const { initI18n } = await import('@/locales/i18n')
    const initialized = vi.fn()
    const done = initI18n().then(initialized)
    try {
      await vi.advanceTimersByTimeAsync(4999)
      expect(initialized).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(1)
      expect(initialized).toHaveBeenCalledExactlyOnceWith(false)
    }
    finally {
      zhDeferred.resolve({ default: {} })
      enDeferred.resolve({ default: {} })
      await done
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('keeps the ready language when a startup switch finishes after the deadline', async () => {
    vi.useFakeTimers()
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    vi.mocked(localStorage.setItem).mockClear()

    const { default: i18n, initI18n, applyLocale } = await import('@/locales/i18n')
    const pendingSwitch = applyLocale('en-US')
    try {
      await vi.waitFor(() => expect(i18n.global.getLocaleMessage('zh-CN')).not.toEqual({}))
      await vi.advanceTimersByTimeAsync(5000)
      await expect(initI18n()).resolves.toBe(true)

      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await expect(pendingSwitch).resolves.toBe(false)
      expect(i18n.global.locale.value).toBe('zh-CN')
      expect(document.documentElement.lang).toBe('zh-CN')
      expect(localStorage.setItem).not.toHaveBeenCalled()
    }
    finally {
      enDeferred.resolve({ default: {} })
      await pendingSwitch
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('makes the initial locale ready while its fallback is still loading', async () => {
    const zhDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => zhDeferred.promise)
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then(() => {
      initSettled = true
    })
    try {
      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
        },
      })

      // 备用包保持挂起，首屏仍须使用已经就绪的中文。
      await vi.waitFor(() => expect(initSettled).toBe(true))
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('确认')
      expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({})

      enDeferred.resolve({
        default: { fallbackOnly: 'Fallback English Value' },
      })
      await vi.waitFor(() => {
        expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({
          fallbackOnly: 'Fallback English Value',
        })
      })
      expect(freshI18nModule.default.global.t('fallbackOnly')).toBe('Fallback English Value')
    }
    finally {
      enDeferred.resolve({
        default: { fallbackOnly: 'Fallback English Value' },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('loads initial locale messages before initI18n resolves and registers fallback messages', async () => {
    const { default: i18n, getCurrentLocale, initI18n, setLocale } = await import('@/locales/i18n')
    await expect(initI18n()).resolves.toBe(true)

    const initialLocale = getCurrentLocale()
    const expectedConfirm = initialLocale === 'zh-CN'
      ? '确认'
      : 'Confirm'
    expect(i18n.global.t('button.confirm')).toBe(expectedConfirm)

    const otherLocale = initialLocale === 'zh-CN'
      ? 'en-US'
      : 'zh-CN'

    await vi.waitFor(() => {
      const otherMessages = i18n.global.getLocaleMessage(otherLocale) as Record<string, unknown>
      expect(Object.keys(otherMessages).length).toBeGreaterThan(0)
    })

    await setLocale('zh-CN')
    i18n.global.mergeLocaleMessage('en-US', { testFallbackOnlyKey: 'Fallback English Value' })
    expect(i18n.global.t('testFallbackOnlyKey')).toBe('Fallback English Value')
  })

  it.each([
    ['zh-CN', 'en-US', 'Confirm'],
    ['en-US', 'zh-CN', '确认'],
  ] as const)('falls back from %s to actual %s messages without changing the saved preference', async (initialLocale, fallbackLocale, confirm) => {
    const fallbackDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const error = new Error('initial locale unavailable')
    vi.doMock(`@/locales/${initialLocale}/common.json`, () => {
      throw error
    })
    vi.doMock(`@/locales/${fallbackLocale}/common.json`, () => fallbackDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue(initialLocale)
    vi.mocked(localStorage.setItem).mockClear()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then((ready) => {
      initSettled = true
      return ready
    })
    try {
      await vi.waitFor(() => {
        expect(log).toHaveBeenCalledWith(`Failed to load locale messages for ${initialLocale}:`, expect.objectContaining({ cause: error }))
      })
      expect(initSettled).toBe(false)

      fallbackDeferred.resolve({
        default: {
          button: { confirm },
        },
      })
      await expect(initDone).resolves.toBe(true)

      expect(freshI18nModule.getCurrentLocale()).toBe(fallbackLocale)
      expect(document.documentElement.lang).toBe(fallbackLocale)
      expect(freshI18nModule.default.global.t('button.confirm')).toBe(confirm)
      expect(freshI18nModule.default.global.getLocaleMessage(fallbackLocale)).toEqual({
        button: { confirm },
      })
      expect(freshI18nModule.default.global.getLocaleMessage(initialLocale)).toEqual({})
      expect(localStorage.setItem).not.toHaveBeenCalled()
    }
    finally {
      fallbackDeferred.resolve({
        default: {
          button: { confirm },
        },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('waits for an explicit startup locale switch and still preloads fallback messages', async () => {
    const zhDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()

    vi.doMock('@/locales/zh-CN/common.json', () => zhDeferred.promise)
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')

    try {
      const freshI18nModule = await import('@/locales/i18n')
      let initSettled = false
      const initDone = freshI18nModule.initI18n().then(() => {
        initSettled = true
      })

      // 启动期间立即切换到英文，并让中文包先于英文包返回。
      const switchDone = freshI18nModule.setLocale('en-US')
      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
          fallbackOnly: '中文兜底',
        },
      })
      await Promise.resolve()
      await Promise.resolve()

      expect(initSettled).toBe(false)

      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await Promise.all([initDone, switchDone])

      expect(initSettled).toBe(true)
      expect(freshI18nModule.getCurrentLocale()).toBe('en-US')
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('Confirm')
      await vi.waitFor(() => {
        const preloadedZh = freshI18nModule.default.global.getLocaleMessage('zh-CN') as Record<string, unknown>
        expect(Object.keys(preloadedZh).length).toBeGreaterThan(0)
      })
    }
    finally {
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('keeps waiting for fallback when an explicit startup retry also has no messages', async () => {
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => {
      throw new Error('Chinese unavailable')
    })
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then(() => {
      initSettled = true
    })
    try {
      await vi.waitFor(() => expect(log).toHaveBeenCalledOnce())
      await freshI18nModule.setLocale('zh-CN')
      // 跨过一个事件循环，确保重试完成引发的所有微任务已经执行。
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0)
      })
      expect(initSettled).toBe(false)

      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await initDone
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('Confirm')
    }
    finally {
      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('finishes initialization after a later successful retry while fallback is still pending', async () => {
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const chineseMessages = {
      button: { confirm: '确认' },
    }
    let chineseAvailable = false
    vi.doMock('@/locales/zh-CN/common.json', () => ({
      get default() {
        if (!chineseAvailable)
          throw new Error('Chinese unavailable')
        return chineseMessages
      },
    }))
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then(() => {
      initSettled = true
    })
    try {
      await vi.waitFor(() => expect(log).toHaveBeenCalledOnce())
      await freshI18nModule.setLocale('zh-CN')
      // 第一次重试仍失败，等初始化重新进入备用包等待。
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0)
      })
      expect(log).toHaveBeenCalledTimes(2)
      expect(initSettled).toBe(false)

      chineseAvailable = true
      await freshI18nModule.setLocale('zh-CN')

      // 英文包继续挂起，后续成功的显式请求仍须能够唤醒首屏。
      await vi.waitFor(() => expect(initSettled).toBe(true))
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('确认')
      expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({})

      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await vi.waitFor(() => {
        expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({
          button: { confirm: 'Confirm' },
        })
      })
      expect(freshI18nModule.getCurrentLocale()).toBe('zh-CN')
      expect(document.documentElement.lang).toBe('zh-CN')
    }
    finally {
      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('settles initialization when completed fallback loading also returns no messages', async () => {
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => {
      throw new Error('Chinese unavailable')
    })
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const freshI18nModule = await import('@/locales/i18n')
    const initDone = freshI18nModule.initI18n()
    try {
      await vi.waitFor(() => expect(log).toHaveBeenCalledOnce())
      await freshI18nModule.setLocale('zh-CN')
      expect(log).toHaveBeenCalledTimes(2)

      // 所有加载均已结束时，即使消息全空，也不能反复等待已完成的任务。
      enDeferred.resolve({ default: {} })
      await expect(initDone).resolves.toBe(false)
      expect(freshI18nModule.default.global.getLocaleMessage('zh-CN')).toEqual({})
      expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({})
    }
    finally {
      enDeferred.resolve({ default: {} })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('makes the latest startup language ready without waiting for an obsolete initial language', async () => {
    const zhDeferred = createDeferred<{ default: Record<string, unknown> }>()
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => zhDeferred.promise)
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then(() => {
      initSettled = true
    })
    try {
      const switchDone = freshI18nModule.setLocale('en-US')
      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await switchDone

      // 启动时的旧中文请求仍挂起，已被替代的请求不能阻塞英文首屏。
      await vi.waitFor(() => expect(initSettled).toBe(true))
      expect(freshI18nModule.getCurrentLocale()).toBe('en-US')
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('Confirm')

      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
        },
      })
      await vi.waitFor(() => {
        expect(freshI18nModule.default.global.getLocaleMessage('zh-CN')).toEqual({
          button: { confirm: '确认' },
        })
      })
      expect(freshI18nModule.getCurrentLocale()).toBe('en-US')
    }
    finally {
      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
        },
      })
      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('applies a runtime locale switch triggered by background fallback registration', async () => {
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')

    try {
      const freshI18nModule = await import('@/locales/i18n')
      const composer = freshI18nModule.default.global
      const setLocaleMessage = composer.setLocaleMessage.bind(composer)
      let switchDone: Promise<void> | undefined
      vi.spyOn(composer, 'setLocaleMessage').mockImplementation((locale, messages) => {
        setLocaleMessage(locale, messages)
        if (locale === 'en-US')
          switchDone ??= freshI18nModule.setLocale('en-US')
      })

      await freshI18nModule.initI18n()
      expect(freshI18nModule.getCurrentLocale()).toBe('zh-CN')
      expect(switchDone).toBeUndefined()

      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await vi.waitFor(() => expect(switchDone).toBeDefined())
      await switchDone

      expect(freshI18nModule.getCurrentLocale()).toBe('en-US')
      expect(composer.t('button.confirm')).toBe('Confirm')
    }
    finally {
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('waits for an older pending bundle when the latest startup language fails', async () => {
    document.documentElement.lang = 'fr'
    const zhDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => zhDeferred.promise)
    vi.doMock('@/locales/en-US/common.json', () => {
      throw new Error('English unavailable')
    })
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const freshI18nModule = await import('@/locales/i18n')
    let initSettled = false
    const initDone = freshI18nModule.initI18n().then((ready) => {
      initSettled = true
      return ready
    })
    try {
      await expect(freshI18nModule.applyLocale('en-US')).resolves.toBe(false)
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0)
      })
      expect(initSettled).toBe(false)

      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
        },
      })
      await expect(initDone).resolves.toBe(true)
      expect(freshI18nModule.getCurrentLocale()).toBe('zh-CN')
      expect(document.documentElement.lang).toBe('zh-CN')
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('确认')
    }
    finally {
      zhDeferred.resolve({
        default: {
          button: { confirm: '确认' },
        },
      })
      await initDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('can activate a later Chinese retry after English and its first Chinese fallback both failed', async () => {
    let chineseAvailable = false
    vi.doMock('@/locales/zh-CN/common.json', () => ({
      get default() {
        if (!chineseAvailable)
          throw new Error('Chinese unavailable')
        return {
          button: { confirm: '确认' },
        }
      },
    }))
    vi.doMock('@/locales/en-US/common.json', () => {
      throw new Error('English unavailable')
    })
    vi.mocked(localStorage.getItem).mockReturnValue('en-US')
    vi.mocked(localStorage.setItem).mockClear()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const freshI18nModule = await import('@/locales/i18n')
      await expect(freshI18nModule.initI18n()).resolves.toBe(false)
      expect(log).toHaveBeenCalledTimes(2)
      expect(localStorage.setItem).not.toHaveBeenCalled()

      chineseAvailable = true
      await expect(freshI18nModule.applyLocale('zh-CN')).resolves.toBe(true)
      expect(freshI18nModule.getCurrentLocale()).toBe('zh-CN')
      expect(document.documentElement.lang).toBe('zh-CN')
      expect(freshI18nModule.default.global.t('button.confirm')).toBe('确认')
      expect(freshI18nModule.default.global.getLocaleMessage('en-US')).toEqual({})
      expect(localStorage.setItem).toHaveBeenCalledOnce()
      await expect(freshI18nModule.setLocale('zh-CN')).resolves.toBeUndefined()
      await expect(freshI18nModule.applyLocale('zh-CN')).resolves.toBe(false)
    }
    finally {
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it.each([
    ['zh-CN', 'en-US', '确认'],
    ['en-US', 'zh-CN', 'Confirm'],
  ] as const)('keeps %s active when selecting unavailable %s at runtime', async (initialLocale, unavailableLocale, confirm) => {
    vi.doMock(`@/locales/${initialLocale}/common.json`, () => ({
      default: {
        button: { confirm },
      },
    }))
    vi.doMock(`@/locales/${unavailableLocale}/common.json`, () => {
      throw new Error('Selected language unavailable')
    })
    vi.mocked(localStorage.getItem).mockReturnValue(initialLocale)
    vi.mocked(localStorage.setItem).mockClear()
    vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const freshI18nModule = await import('@/locales/i18n')
      await expect(freshI18nModule.initI18n()).resolves.toBe(true)
      await expect(freshI18nModule.applyLocale(unavailableLocale)).resolves.toBe(false)
      await expect(freshI18nModule.setLocale(unavailableLocale)).resolves.toBeUndefined()

      expect(freshI18nModule.getCurrentLocale()).toBe(initialLocale)
      expect(document.documentElement.lang).toBe(initialLocale)
      expect(freshI18nModule.default.global.t('button.confirm')).toBe(confirm)
      expect(freshI18nModule.default.global.getLocaleMessage(unavailableLocale)).toEqual({})
      expect(localStorage.setItem).not.toHaveBeenCalled()
    }
    finally {
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('does not commit a locale request superseded during message registration', async () => {
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    try {
      const freshI18nModule = await import('@/locales/i18n')
      await freshI18nModule.initI18n()
      const composer = freshI18nModule.default.global
      await vi.waitFor(() => expect(Object.keys(composer.getLocaleMessage('en-US')).length).toBeGreaterThan(0))
      const setLocaleMessage = composer.setLocaleMessage.bind(composer)
      let latestSwitch: Promise<boolean> | undefined
      vi.spyOn(composer, 'setLocaleMessage').mockImplementation((locale, messages) => {
        setLocaleMessage(locale, messages)
        if (locale === 'en-US')
          latestSwitch = freshI18nModule.applyLocale('zh-CN')
      })
      vi.mocked(localStorage.setItem).mockClear()

      await expect(freshI18nModule.applyLocale('en-US')).resolves.toBe(false)
      await expect(latestSwitch).resolves.toBe(false)
      expect(freshI18nModule.getCurrentLocale()).toBe('zh-CN')
      expect(localStorage.setItem).toHaveBeenCalledOnce()
    }
    finally {
      vi.mocked(localStorage.getItem).mockReset()
    }
  })

  it('waits for a startup request triggered while activating the fallback language', async () => {
    const enDeferred = createDeferred<{ default: Record<string, unknown> }>()
    vi.doMock('@/locales/zh-CN/common.json', () => {
      throw new Error('Chinese unavailable')
    })
    vi.doMock('@/locales/en-US/common.json', () => enDeferred.promise)
    vi.mocked(localStorage.getItem).mockReturnValue('zh-CN')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { watch } = await import('vue')
    const freshI18nModule = await import('@/locales/i18n')
    let switchSettled = false
    let switchDone: Promise<void> | undefined
    const stop = watch(freshI18nModule.default.global.locale, (locale) => {
      if (locale === 'en-US') {
        switchDone = freshI18nModule.setLocale('en-US').then(() => {
          switchSettled = true
        })
      }
    }, { flush: 'sync' })

    try {
      enDeferred.resolve({
        default: {
          button: { confirm: 'Confirm' },
        },
      })
      await expect(freshI18nModule.initI18n()).resolves.toBe(true)
      expect(switchDone).toBeDefined()
      expect(switchSettled).toBe(true)
      expect(freshI18nModule.getCurrentLocale()).toBe('en-US')
    }
    finally {
      stop()
      await switchDone
      vi.doUnmock('@/locales/zh-CN/common.json')
      vi.doUnmock('@/locales/en-US/common.json')
      vi.mocked(localStorage.getItem).mockReset()
    }
  })
})
