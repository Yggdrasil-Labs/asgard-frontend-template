// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@/locales/zh-CN/common.json', () => ({ default: {} }))
vi.mock('@/locales/en-US/common.json', () => ({ default: {} }))

afterEach(() => {
  document.body.replaceChildren()
  vi.mocked(localStorage.getItem).mockReset()
})

it('offers a page retry when neither locale is available at startup', async () => {
  vi.mocked(localStorage.getItem).mockReturnValue('en-US')
  const container = document.createElement('div')
  container.id = 'app'
  document.body.append(container)

  await import('@/main')

  await vi.waitFor(() => {
    expect(container.querySelector('h1')?.textContent?.trim()).toBe('Unable to load translations')
    expect(container.querySelector('button')?.textContent?.trim()).toBe('Reload page')
    expect(document.documentElement.lang).toBe('en-US')
  })
})
