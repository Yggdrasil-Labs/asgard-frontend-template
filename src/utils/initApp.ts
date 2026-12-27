import type { Locale } from '@locales/types'
import { env } from '@/config/env'

function canSetDocumentLang(): boolean {
  return useSupported(() => 'lang' in document.documentElement).value
}

/**
 * 初始化应用设置
 * 统一管理 HTML 属性设置
 */
export function initAppSettings() {
  useTitle(env.APP_NAME)

  // 设置初始语言属性（会在 i18n 初始化后更新）
  if (canSetDocumentLang()) {
    document.documentElement.lang = 'zh-CN'
  }
}

/**
 * 更新语言属性
 * 在语言切换时调用
 */
export function updateLanguageAttribute(locale: Locale) {
  if (canSetDocumentLang()) {
    document.documentElement.lang = locale
  }
}

/** 更新页面标题，未指定页面名称时使用应用名称。 */
export function updatePageTitle(title?: string) {
  const documentTitle = useTitle()
  documentTitle.value = title
    ? `${title} - ${env.APP_NAME}`
    : env.APP_NAME
}
