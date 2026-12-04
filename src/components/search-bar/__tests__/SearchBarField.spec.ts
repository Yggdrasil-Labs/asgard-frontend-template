// @vitest-environment jsdom
import type { FormFieldOption, ProFormContext } from '@/types/pro-form'
import type { SearchFieldSchema } from '@/types/search-bar'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import SearchBarField from '@/components/search-bar/SearchBarField.vue'

const disposers: (() => void)[] = []
afterEach(() => {
  disposers.splice(0).forEach(dispose => dispose())
  vi.restoreAllMocks()
})

function deferredOptions() {
  let resolve!: (options: FormFieldOption[]) => void
  let reject!: (error: Error) => void
  const promise = new Promise<FormFieldOption[]>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

async function mountField(loader: NonNullable<SearchFieldSchema['runtime']>['options']) {
  const schema = ref<SearchFieldSchema>({
    meta: { field: 'child', label: '子项', valueType: 'string' },
    ui: {
      component: 'Select',
      options: [
        { value: 'static', label: '静态选项' },
      ],
    },
    runtime: {
      dependencies: ['parent'],
      options: loader,
    },
  })
  const values = ref({ parent: 'one' })
  const context = ref<ProFormContext>({ tenant: 'one' })
  const container = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(SearchBarField, {
    schema: schema.value,
    modelValue: values.value,
    context: context.value,
  }))
  app.mount(container)
  let mounted = true
  const dispose = () => {
    if (mounted)
      app.unmount()
    mounted = false
    container.remove()
  }
  disposers.push(dispose)
  await nextTick()
  const open = async () => {
    container.querySelector<HTMLElement>('.el-select__wrapper')!.click()
    await nextTick()
  }
  return {
    schema,
    context,
    values,
    container,
    open,
    dispose,
  }
}

describe('searchBarField 异步选项', () => {
  it('捕获异步失败并恢复静态选项与非加载态', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const request = deferredOptions()
    const field = await mountField(() => request.promise)
    request.reject(new Error('选项加载失败'))
    await nextTick()
    await field.open()

    await vi.waitFor(() => expect(document.body.textContent).toContain('静态选项'))
    expect(field.container.querySelector('.is-loading')).toBeNull()
  })

  it('切换到静态选项后，进行中的旧请求失效', async () => {
    const request = deferredOptions()
    const field = await mountField(() => request.promise)
    field.schema.value = { ...field.schema.value, runtime: {} }
    await nextTick()
    request.resolve([
      { value: 'old', label: '过期选项' },
    ])
    await nextTick()
    await field.open()

    await vi.waitFor(() => expect(document.body.textContent).toContain('静态选项'))
    expect(document.body.textContent).not.toContain('过期选项')
    expect(field.container.querySelector('.is-loading')).toBeNull()
  })

  it('上下文变化和 loader 替换均重新加载，后返回的旧请求不能覆盖新结果', async () => {
    const old = deferredOptions()
    const loader = vi.fn((_values, context) => context.tenant === 'one'
      ? old.promise
      : Promise.resolve([
          { value: 'two', label: '新上下文选项' },
        ]))
    const field = await mountField(loader)
    field.context.value.tenant = 'two'
    await nextTick()
    await nextTick()
    old.resolve([
      { value: 'one', label: '旧上下文选项' },
    ])
    await nextTick()
    await field.open()

    await vi.waitFor(() => expect(document.body.textContent).toContain('新上下文选项'))
    expect(loader).toHaveBeenCalledTimes(2)
    expect(document.body.textContent).not.toContain('旧上下文选项')
    field.schema.value.runtime!.options = () => [
      { value: 'replacement', label: '替换选项' },
    ]
    await nextTick()
    await vi.waitFor(() => expect(document.body.textContent).toContain('替换选项'))
    expect(document.body.textContent).not.toContain('新上下文选项')
  })

  it('卸载后的失败请求被处理，且不会报告当前组件的加载失败', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const request = deferredOptions()
    const field = await mountField(() => request.promise)
    warn.mockClear()
    field.dispose()
    request.reject(new Error('过期失败'))
    await nextTick()
    await nextTick()

    expect(warn).not.toHaveBeenCalled()
  })
})
