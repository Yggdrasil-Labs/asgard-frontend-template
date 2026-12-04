// @vitest-environment jsdom
import type { SearchBarExpose, SearchBarProps, SearchFieldSchema } from '@/types/search-bar'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, nextTick, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import SearchBar from '@/components/search-bar/SearchBar.vue'

const disposers: (() => void)[] = []

afterEach(() => disposers.splice(0).forEach(dispose => dispose()))

function field(key: string, extra: Partial<SearchFieldSchema> = {}): SearchFieldSchema {
  return {
    meta: { field: key, label: key, valueType: 'string' },
    ui: { component: 'Input' },
    ...extra,
  }
}

async function mountSearchBar(
  fields: SearchFieldSchema[],
  initial: Record<string, unknown> = {},
  props: Partial<SearchBarProps> = {},
  initialUrl = '/',
  computedSchema = false,
) {
  const values = ref(initial)
  const schema = computed(() => computedSchema
    ? fields.map(item => ({
        ...item,
        runtime: { ...item.runtime, disabled: values.value.disabled === true },
      }))
    : fields)
  const exposed = ref<SearchBarExpose>()
  const updates = vi.fn((next: Record<string, unknown>) => {
    // 限制旧实现的回传循环，保留重复事件证据。
    if (updates.mock.calls.length < 20)
      values.value = next
  })
  const changes = vi.fn()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        component: {
          render: () => null,
        },
      },
    ],
  })
  await router.push(initialUrl)
  await router.isReady()
  const container = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(SearchBar, {
    ...props,
    'ref': exposed,
    'schema': schema.value,
    'modelValue': values.value,
    'onUpdate:modelValue': updates,
    'onValuesChange': changes,
  }, {
    'custom-render': ({ field: key, value, onUpdate: update }: {
      field: string
      value: unknown
      onUpdate: (value: unknown) => void
    }) => h('input', {
      'data-field': key,
      'value': value,
      'onInput': (event: Event) => update((event.target as HTMLInputElement).value),
    }),
  }))
  app.use(router)
  app.mount(container)
  disposers.push(() => {
    app.unmount()
    container.remove()
  })
  await nextTick()
  return {
    values,
    exposed,
    updates,
    changes,
    router,
    container,
  }
}

describe('searchBar 模型同步', () => {
  it('模型驱动的 computed schema 不会重复回写相同值', async () => {
    const bar = await mountSearchBar([
      field('keyword'),
    ], { keyword: 'vue' }, {}, '/', true)
    bar.updates.mockClear()

    bar.values.value = { keyword: 'vue', disabled: true }
    await nextTick()

    expect(bar.updates).not.toHaveBeenCalled()
    bar.exposed.value?.setFieldsValue({ keyword: 'vue' })
    expect(bar.updates).not.toHaveBeenCalled()
    expect(bar.changes).not.toHaveBeenCalled()
  })

  it.each([true, false])('父值变化原子清空所有后代，收起状态 %s', async (collapsed) => {
    const fields = [
      field('parent'),
      field('first', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
      field('second', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
      field('grandchild', {
        runtime: {
          dependencies: ['first'],
        },
      }),
    ]
    const bar = await mountSearchBar(fields, {
      parent: 'old',
      first: 'first-value',
      second: 'second-value',
      grandchild: 'grandchild-value',
    }, { defaultCollapsed: collapsed, defaultVisibleCount: 1 })
    bar.updates.mockClear()

    const input = bar.container.querySelector<HTMLInputElement>('[data-field="parent"]')!
    input.value = 'new'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const expected = {
      parent: 'new',
      first: undefined,
      second: undefined,
      grandchild: undefined,
    }
    expect(bar.values.value).toEqual(expected)
    expect(bar.updates).toHaveBeenCalledExactlyOnceWith(expected)
    expect(bar.changes).toHaveBeenCalledExactlyOnceWith(expected, expected)
  })

  it.each([
    {
      name: '空值且有默认值',
      initial: undefined,
      defaultValue: 'default-child',
      childChanges: { child: 'default-child' },
    },
    {
      name: '已有默认值',
      initial: 'default-child',
      defaultValue: 'default-child',
      childChanges: {},
    },
    {
      name: '空值且无默认值',
      initial: undefined,
      defaultValue: undefined,
      childChanges: {},
    },
  ])('中间字段为 $name 时仍沿依赖图恢复全部后代', async ({ initial, defaultValue, childChanges }) => {
    const bar = await mountSearchBar([
      field('parent'),
      field('grandchild', {
        meta: {
          field: 'grandchild',
          label: 'grandchild',
          valueType: 'string',
          defaultValue: 'default-grandchild',
        },
        runtime: {
          dependencies: ['child'],
          visible: false,
        },
      }),
      field('child', {
        meta: {
          field: 'child',
          label: 'child',
          valueType: 'string',
          defaultValue,
        },
        runtime: {
          dependencies: ['parent'],
        },
      }),
    ], { parent: 'old', child: initial, grandchild: 'stale' }, { defaultVisibleCount: 1 })
    bar.updates.mockClear()

    const input = bar.container.querySelector<HTMLInputElement>('[data-field="parent"]')!
    input.value = 'new'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const expected = { parent: 'new', child: defaultValue, grandchild: 'default-grandchild' }
    expect(bar.values.value).toEqual(expected)
    expect(bar.updates).toHaveBeenCalledExactlyOnceWith(expected)
    expect(bar.changes).toHaveBeenCalledExactlyOnceWith({
      parent: 'new',
      ...childChanges,
      grandchild: 'default-grandchild',
    }, expected)
  })

  it('setFieldsValue 保留显式传入的联动值，未提供的后代仍会清空', async () => {
    const bar = await mountSearchBar([
      field('parent'),
      field('child', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
      field('grandchild', {
        runtime: {
          dependencies: ['child'],
        },
      }),
    ], { parent: 'old', child: 'old-child', grandchild: 'old-grandchild' })
    bar.exposed.value?.setFieldsValue({ parent: 'new', child: 'new-child' })
    await nextTick()

    expect(bar.values.value).toEqual({ parent: 'new', child: 'new-child', grandchild: undefined })
    expect(bar.updates).toHaveBeenCalledTimes(1)
  })

  it.each(['old-child', undefined])('显式子值 %s 保持不变时仍继续恢复未传入的后代', async (child) => {
    const bar = await mountSearchBar([
      field('parent'),
      field('grandchild', {
        runtime: {
          dependencies: ['child'],
        },
      }),
      field('child', {
        meta: {
          field: 'child',
          label: 'child',
          valueType: 'string',
          defaultValue: 'default-child',
        },
        runtime: {
          dependencies: ['parent'],
        },
      }),
    ], { parent: 'old', child, grandchild: 'stale' })
    bar.updates.mockClear()

    bar.exposed.value?.setFieldsValue({ parent: 'new', child })
    await nextTick()

    const expected = { parent: 'new', child, grandchild: undefined }
    expect(bar.values.value).toEqual(expected)
    expect(bar.updates).toHaveBeenCalledExactlyOnceWith(expected)
    expect(bar.changes).toHaveBeenCalledExactlyOnceWith({ parent: 'new', grandchild: undefined }, expected)
  })

  it('上游值未实际变化时保留所有后代且不通知', async () => {
    const bar = await mountSearchBar([
      field('parent'),
      field('child', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
      field('grandchild', {
        runtime: {
          dependencies: ['child'],
        },
      }),
    ], { parent: 'old', child: undefined, grandchild: 'preserved' })
    bar.updates.mockClear()

    bar.exposed.value?.setFieldsValue({ parent: 'old' })
    await nextTick()

    expect(bar.values.value).toEqual({ parent: 'old', child: undefined, grandchild: 'preserved' })
    expect(bar.updates).not.toHaveBeenCalled()
    expect(bar.changes).not.toHaveBeenCalled()
  })

  it('初始化和外部路由回填保留显式父子字段，不触发联动清空', async () => {
    const fields = [
      field('parent'),
      field('child', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
    ]
    const bar = await mountSearchBar(fields, {}, { syncRoute: true, defaultCollapsed: false }, '/?parent=one&child=one-child')
    expect(bar.values.value).toEqual({ parent: 'one', child: 'one-child' })
    bar.updates.mockClear()

    await bar.router.push('/?parent=two&child=two-child')
    await nextTick()

    expect(bar.values.value).toEqual({ parent: 'two', child: 'two-child' })
    expect(bar.updates).toHaveBeenCalledTimes(1)
  })

  it('外部完整模型恢复时保留空中间字段和显式后代', async () => {
    const bar = await mountSearchBar([
      field('parent'),
      field('child', {
        runtime: {
          dependencies: ['parent'],
        },
      }),
      field('grandchild', {
        runtime: {
          dependencies: ['child'],
        },
      }),
    ], { parent: 'old', child: 'old-child', grandchild: 'old-grandchild' })
    bar.updates.mockClear()

    bar.values.value = { parent: 'new', child: undefined, grandchild: 'restored' }
    await nextTick()

    expect(bar.exposed.value?.getFieldsValue()).toEqual({ parent: 'new', child: undefined, grandchild: 'restored' })
    expect(bar.updates).not.toHaveBeenCalled()
    expect(bar.changes).not.toHaveBeenCalled()
  })

  it('清空非空默认条件后，刷新仍为空并保留其他 query', async () => {
    const fields = [
      field('status', {
        meta: {
          field: 'status',
          label: '状态',
          valueType: 'string',
          defaultValue: 'draft',
        },
      }),
    ]
    const bar = await mountSearchBar(fields, {}, { syncRoute: true, routeKey: 'filters' }, '/?page=2&filters.status=published')
    bar.exposed.value?.setFieldsValue({ status: '' })
    await nextTick()
    const payload = await bar.exposed.value!.search()

    expect(payload.serializedValues).toEqual({})
    expect(bar.router.currentRoute.value.query.page).toBe('2')
    const restored = await mountSearchBar(fields, {}, { syncRoute: true, routeKey: 'filters' }, bar.router.currentRoute.value.fullPath)
    expect(restored.exposed.value?.serialize()).toEqual({})
    expect(restored.values.value.status).not.toBe('draft')

    await restored.exposed.value!.reset()
    expect(restored.router.currentRoute.value.query).toEqual({ 'page': '2', 'filters.status': 'draft' })
    await restored.router.push('/?page=3')
    await nextTick()
    expect(restored.values.value.status).toBe('draft')
  })

  it('默认 false、数字和单元素数组经过真实 Router URL 后保留类型', async () => {
    const initial = {
      active: false,
      count: 0,
      tags: ['one'],
    }
    const types = { active: 'boolean', count: 'number', tags: 'array' }
    const fields = Object.entries(initial).map(([key, value]) => field(key, {
      meta: {
        field: key,
        label: key,
        valueType: types[key as keyof typeof types],
        defaultValue: value,
      },
    }))
    const bar = await mountSearchBar(fields, {}, { syncRoute: true })
    await bar.exposed.value!.search()
    expect(bar.router.currentRoute.value.query).toEqual({
      active: 'false',
      count: '0',
      tags: ['one'],
    })
    const restored = await mountSearchBar(fields, {}, { syncRoute: true }, bar.router.currentRoute.value.fullPath)
    expect(restored.values.value).toEqual(initial)
  })

  it('自定义转换的默认值清空后移除旧展开键，内部标记不传给转换函数', async () => {
    const deserialize = vi.fn((query: Record<string, unknown>) => query.start && query.end
      ? [query.start, query.end]
      : undefined)
    const fields = [
      field('range', {
        meta: {
          field: 'range',
          label: '范围',
          valueType: 'dateRange',
          defaultValue: ['default-start', 'default-end'],
        },
        runtime: {
          transform: {
            serialize: value => ({ start: (value as string[])[0], end: (value as string[])[1] }),
            deserialize,
          },
        },
      }),
      field('other', {
        runtime: {
          transform: {
            deserialize: () => undefined,
          },
        },
      }),
    ]
    const bar = await mountSearchBar(fields, {}, { syncRoute: true, routeKey: 'filters' }, '/?page=2&filters.start=one&filters.end=two')
    bar.exposed.value?.setFieldsValue({ range: undefined })
    await nextTick()
    await bar.exposed.value!.search()

    expect(bar.router.currentRoute.value.query).toEqual({
      'page': '2',
      'filters.__searchBarCleared': ['range'],
    })
    const restored = await mountSearchBar(fields, {}, { syncRoute: true, routeKey: 'filters' }, bar.router.currentRoute.value.fullPath)
    expect(restored.values.value.range).toBeUndefined()
    expect(restored.exposed.value?.serialize()).toEqual({})
    expect(restored.exposed.value?.deserialize({ 'filters.start': 'start', 'filters.end': 'end', 'filters.__searchBarCleared': 'other' })).toEqual({
      range: ['start', 'end'],
      other: undefined,
    })
    expect(deserialize).toHaveBeenLastCalledWith({ start: 'start', end: 'end' }, {})
  })
})
