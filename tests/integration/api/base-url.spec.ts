import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('客户接口地址', () => {
  it.each([
    ['production', undefined, '/api/customers'],
    ['production', '', '/api/customers'],
    ['production', '   ', '/api/customers'],
    ['production', 'https://api.example.com/', 'https://api.example.com/api/customers'],
    ['development', undefined, '/api/customers'],
    ['development', '', '/api/customers'],
    ['development', 'http://localhost:9090', 'http://localhost:9090/api/customers'],
    ['test', undefined, 'http://localhost:8081/api/customers'],
  ])('%s 模式，配置 %s 时请求 %s', async (mode, baseURL, expected) => {
    vi.stubEnv('MODE', mode)
    vi.stubEnv('VITE_API_BASE_URL', baseURL)
    const { default: request } = await import('@/utils/api/request')

    expect(request.getUri({ url: '/api/customers' })).toBe(expected)
  })

  it('未支持的构建模式不能静默套用生产地址', async () => {
    vi.stubEnv('MODE', 'staging')
    await expect(import('@/config/env')).rejects.toThrow('Unsupported MODE: staging')
  })
})
