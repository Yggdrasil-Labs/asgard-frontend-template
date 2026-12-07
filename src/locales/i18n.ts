import type { SupportedLocale } from './config'
import type { Locale } from './types'
import { createI18n } from 'vue-i18n'
import { STORAGE_KEYS } from '@/constants/storage'
import { updateLanguageAttribute } from '@/utils/initApp'
import { DEFAULT_LOCALE, isSupportedLocale, LANGUAGE_CONFIGS, SUPPORTED_LOCALES } from './config'

const STARTUP_LOCALE_TIMEOUT_MS = 5000

// 重新导出配置，保持向后兼容
/** @public */
export { DEFAULT_LOCALE, SUPPORTED_LOCALES }

// 显式声明语言包入口，保留按需加载并让依赖检查识别每份资源。
const localeLoaders = {
  'zh-CN': () => import('./zh-CN/common.json'),
  'en-US': () => import('./en-US/common.json'),
} satisfies Record<SupportedLocale, () => Promise<unknown>>

// 动态加载语言包
async function loadLocaleMessages(locale: SupportedLocale) {
  try {
    return (await localeLoaders[locale]()).default
  }
  catch (error) {
    console.error(`Failed to load locale messages for ${locale}:`, error)
    return {}
  }
}

// 获取浏览器语言偏好
function getBrowserLocale(): SupportedLocale {
  const browserLocale = navigator.language || navigator.languages?.[0]

  if (!browserLocale) {
    return DEFAULT_LOCALE
  }

  // 根据配置动态匹配浏览器语言
  for (const config of LANGUAGE_CONFIGS) {
    const [langCode] = config.code.split('-')
    if (langCode && browserLocale.startsWith(langCode)) {
      return config.code
    }
  }

  // 默认返回配置中的默认语言
  return DEFAULT_LOCALE
}

// 从本地存储获取语言设置
function getStoredLocale(): SupportedLocale | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.LOCALE)
    return stored && isSupportedLocale(stored)
      ? stored
      : null
  }
  catch {
    return null
  }
}

// 获取初始语言
function getInitialLocale(): SupportedLocale {
  return getStoredLocale() || getBrowserLocale()
}

// 创建 i18n 实例
const i18n = createI18n({
  legacy: false, // 使用 Composition API 模式
  locale: getInitialLocale(), // 动态获取初始语言
  fallbackLocale: 'en-US', // 备用语言
  messages: {}, // 初始为空，动态加载
  // 全局属性
  globalInjection: true,
  // 警告模式（开发环境）
  warnHtmlMessage: import.meta.env.DEV,
})

// 连续切换时按待处理的语言计算下一项，只有最新请求可以提交结果。
let pendingRequest: { locale: SupportedLocale } | undefined
let notifyStartup: (() => void) | undefined

export function getCurrentLocale(): Locale {
  return i18n.global.locale.value
}

export function updateLocale(select: (locale: Locale) => Locale): Promise<boolean> {
  return applyLocale(select(pendingRequest?.locale ?? getCurrentLocale()))
}

/** 供模板消费者切换语言。语言生效后可读取全局语言状态。 */
export async function setLocale(locale: Locale): Promise<void> {
  await applyLocale(locale)
}

/** 返回本次请求是否切换了全局语言，供页头决定是否发出事件。 */
export async function applyLocale(locale: Locale): Promise<boolean> {
  if (!isSupportedLocale(locale))
    return false

  const request = { locale }
  pendingRequest = request
  notifyStartup?.()

  try {
    const messages = await loadLocaleMessages(locale)
    if (request !== pendingRequest || Object.keys(messages).length === 0)
      return false

    i18n.global.setLocaleMessage(locale, messages)
    if (request !== pendingRequest)
      return false

    const changed = i18n.global.locale.value !== locale
    i18n.global.locale.value = locale
    // 存储不可用时，当前页面的 HTML lang 仍需与已生效的语言同步。
    updateLanguageAttribute(locale)

    try {
      localStorage.setItem(STORAGE_KEYS.LOCALE, locale)
    }
    catch (error) {
      console.error('保存语言偏好失败:', error)
    }
    return changed
  }
  finally {
    if (request === pendingRequest) {
      pendingRequest = undefined
      notifyStartup?.()
    }
  }
}

function hasLocaleMessages(locale: Locale) {
  return Object.keys(i18n.global.getLocaleMessage(locale)).length > 0
}

async function registerStartupMessages(locale: SupportedLocale) {
  const messages = await loadLocaleMessages(locale)
  if (Object.keys(messages).length > 0 && !hasLocaleMessages(locale)) {
    i18n.global.setLocaleMessage(locale, messages)
  }
}

async function initializeLocale() {
  const initialLocale = getCurrentLocale()
  let initialSettled = false
  let remainingLoads: number = LANGUAGE_CONFIGS.length
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    // 丢弃超时的启动切换，避免挂起的请求晚到后修改已展示页面的语言。
    pendingRequest = undefined
    notifyStartup?.()
  }, STARTUP_LOCALE_TIMEOUT_MS)

  // 两份包并行加载。逾期到达的译文仅注册到对应语言。
  for (const { code } of LANGUAGE_CONFIGS) {
    void registerStartupMessages(code).finally(() => {
      if (code === initialLocale)
        initialSettled = true
      remainingLoads--
      notifyStartup?.()
    })
  }

  try {
    while (true) {
      const current = getCurrentLocale()
      if ((timedOut || !pendingRequest) && hasLocaleMessages(current)) {
        updateLanguageAttribute(current)
        return true
      }

      if (timedOut || (!pendingRequest && initialSettled)) {
        const fallback = LANGUAGE_CONFIGS.find(({ code }) => hasLocaleMessages(code))?.code
        if (fallback) {
          // 回退只改变实际生效的语言，保留已保存的偏好。
          i18n.global.locale.value = fallback
          continue
        }
        if (timedOut || remainingLoads === 0)
          return false
      }

      await new Promise<void>((resolve) => {
        notifyStartup = resolve
      })
    }
  }
  finally {
    clearTimeout(timer)
    notifyStartup = undefined
  }
}

const initPromise = initializeLocale()

/** 返回首屏是否已有实际可用的语言包。 */
export function initI18n(): Promise<boolean> {
  return initPromise
}

export default i18n
