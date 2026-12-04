import type { Locale } from '@locales/types'
import { getLanguageDisplayName, SUPPORTED_LOCALES } from '@locales/config'
import { getCurrentLocale, setLocale, updateLocale } from '@locales/i18n'
import { updatePageTitle } from '@/utils/initApp'

/** 提供翻译、语言切换和页面标题设置。 */
export function useI18nHelper() {
  // 有本地语言资源的组件优先使用自己的翻译。
  const { t, locale } = useI18n()
  // 直接读取全局语言，写入统一经过 setLocale，以同步语言包和用户偏好。
  const currentLocale = computed({
    get: getCurrentLocale,
    set: (value: Locale) => { void setLocale(value) },
  })
  const isChinese = computed(() => currentLocale.value === 'zh-CN')
  const isEnglish = computed(() => currentLocale.value === 'en-US')

  function toggleLanguage(): void {
    void updateLocale(locale => locale === 'zh-CN'
      ? 'en-US'
      : 'zh-CN')
  }

  function cycleLanguage(): void {
    void updateLocale((locale) => {
      const index = SUPPORTED_LOCALES.findIndex(supported => supported === locale)
      return SUPPORTED_LOCALES[(index + 1) % SUPPORTED_LOCALES.length]!
    })
  }

  return {
    // 基础功能
    t: (key: string, params: Record<string, unknown> = {}) => t(key, params),
    locale,
    currentLocale,

    // 语言检测
    isChinese,
    isEnglish,

    // 语言切换
    switchLocale: (value: Locale): void => { void setLocale(value) },
    toggleLanguage,
    cycleLanguage,

    // 工具函数
    getLocaleDisplayName: getLanguageDisplayName,
    setPageTitle: updatePageTitle,
    supportedLocales: SUPPORTED_LOCALES,
  }
}
