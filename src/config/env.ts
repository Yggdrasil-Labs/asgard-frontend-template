/// <reference types="vite/client" />

/**
 * 环境变量封装模块
 * 统一从 import.meta.env 获取配置，并提供类型提示和验证
 */

// 构建/运行层面的模式
export type AppMode = 'development' | 'test' | 'production'
// 业务层面的环境标识
export type AppEnv = 'dev' | 'test' | 'prod'

// 扩展 Vite 的环境变量接口
declare global {
  interface ImportMetaEnv {
    readonly VITE_APP_NAME?: string
    readonly VITE_API_BASE_URL?: string
    readonly VITE_PORT?: string
  }
}

// 接口路径自带 /api 前缀。
// 生产环境留空时，浏览器按当前站点发送同源 /api 请求；
// 开发环境留空时走同源 /api，由 Vite server.proxy 转发至 http://localhost:8081；
// 测试模式默认对接 http://localhost:8081。
const localApiOrigin = 'http://localhost:8081'
const ENV_DEFAULTS = {
  development: {
    API_BASE_URL: '',
    APP_NAME: 'Asgard Frontend (Development)',
  },
  test: {
    API_BASE_URL: localApiOrigin,
    APP_NAME: 'Asgard Frontend (Test)',
  },
  production: {
    API_BASE_URL: '',
    APP_NAME: 'Asgard Frontend',
  },
} as const

// 获取当前模式（MODE 决定加载哪套配置）
const MODE = import.meta.env.MODE as AppMode

// 根据 MODE 获取对应的默认值配置
function getEnvDefaults(mode: AppMode) {
  const defaults = ENV_DEFAULTS[mode]
  if (!defaults) {
    throw new Error(`Unsupported MODE: ${mode}`)
  }
  return defaults
}

const envDefaults = getEnvDefaults(MODE)

// APP_ENV 是 MODE 的语义映射
const APP_ENV: AppEnv = {
  development: 'dev',
  test: 'test',
  production: 'prod',
}[MODE] as AppEnv

const APP_NAME = import.meta.env.VITE_APP_NAME?.trim() || envDefaults.APP_NAME
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || envDefaults.API_BASE_URL
const APP_VERSION: string = __APP_VERSION__

// 环境配置对象
export const env = {
  MODE,
  APP_ENV,
  APP_NAME,
  APP_VERSION,
  API_BASE_URL,
  // DEV / PROD 由 Vite 决定，测试环境由构建模式识别。
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  isTest: MODE === 'test',
} as const

// 向后兼容的导出，模板消费者可以沿用原来的导入方式。
export const {
  MODE: mode,
  APP_ENV: appEnv,
  APP_NAME: appName,
  APP_VERSION: appVersion,
  API_BASE_URL: apiBaseUrl,
  isDev,
  isProd,
  isTest,
} = env

export default env
