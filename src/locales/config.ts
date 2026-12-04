// 统一的语言配置
export interface LanguageConfig {
  code: string // 语言代码，如 'zh-CN'
  name: string // 英文名称，如 'Chinese (Simplified)'
  nativeName: string // 本地名称，如 '简体中文'
  flag?: string // 可选：国旗 emoji，如 '🇨🇳'
}

// 支持的语言配置
export const LANGUAGE_CONFIGS = [
  {
    code: 'zh-CN',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    flag: '🇨🇳',
  },
  {
    code: 'en-US',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
  },
] as const satisfies readonly LanguageConfig[]

// 公开接口接收来自用户偏好的字符串，支持的语言代码由配置推导。
export type Locale = LanguageConfig['code']
export type SupportedLocale = typeof LANGUAGE_CONFIGS[number]['code']

// 从配置生成支持的语言列表
export const SUPPORTED_LOCALES: Locale[] = LANGUAGE_CONFIGS.map(config => config.code)

// 默认语言
export const DEFAULT_LOCALE: SupportedLocale = 'zh-CN'

export function isSupportedLocale(locale: Locale): locale is SupportedLocale {
  return LANGUAGE_CONFIGS.some(config => config.code === locale)
}

// 获取语言显示名称
export function getLanguageDisplayName(locale: string): string {
  return LANGUAGE_CONFIGS.find(config => config.code === locale)?.nativeName ?? locale
}
