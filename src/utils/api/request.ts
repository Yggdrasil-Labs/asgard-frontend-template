import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import { env } from '@/config/env'
import { ApiError } from './error'
import { normalizeResponse } from './normalize'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** GET 请求是否允许命中缓存；设为 true 时不追加 _t 时间戳。 */
    cache?: boolean
  }
}

function appendCacheBuster(config: InternalAxiosRequestConfig): void {
  if (config.method?.toLowerCase() !== 'get' || config.cache === true)
    return

  const timestamp = Date.now()
  if (config.params instanceof URLSearchParams) {
    if (config.params.has('_t'))
      return

    const nextParams = new URLSearchParams(config.params)
    nextParams.set('_t', String(timestamp))
    config.params = nextParams
    return
  }

  const existing = config.params && typeof config.params === 'object'
    ? config.params as Record<string, unknown>
    : {}
  if (!('_t' in existing)) {
    config.params = {
      ...existing,
      _t: timestamp,
    }
  }
}

const request: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json;charset=UTF-8' },
})

request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  appendCacheBuster(config)
  return config
})

request.interceptors.response.use(
  (response: AxiosResponse<unknown>) => normalizeResponse(response),
  (error: unknown) => {
    // 主动取消保留同一错误对象，调用方可使用 axios.isCancel。
    const code = error && typeof error === 'object' && 'code' in error
      ? error.code
      : undefined
    if (axios.isCancel(error) || code === 'ERR_CANCELED')
      return Promise.reject(error)
    if (error instanceof ApiError)
      return Promise.reject(error)

    const axiosError = axios.isAxiosError(error)
      ? error
      : undefined
    if (axiosError?.code === 'ECONNABORTED' || axiosError?.code === 'ETIMEDOUT') {
      return Promise.reject(new ApiError('请求超时', {
        code: 'TIMEOUT',
        httpStatus: axiosError.response?.status,
        response: axiosError.response,
        cause: error,
      }))
    }
    if (axiosError?.response) {
      return normalizeResponse(axiosError.response, error)
    }
    return Promise.reject(new ApiError('网络连接失败，请检查网络', {
      code: 'NETWORK_ERROR',
      cause: error,
    }))
  },
)

export default request
