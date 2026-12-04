// @vitest-environment jsdom
import type { ProTableSelectionState, ProTableSortState, TableColumnSchema } from '@/types/pro-table'
import { expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import ProTable from '@/components/pro-table/ProTable.vue'

const nameColumn: TableColumnSchema = {
  meta: { field: 'name', label: '名称', valueType: 'string' },
  ui: { component: 'Text', sortable: true },
}

it('同步受控排序时只通知父组件真实的排序变化', async () => {
  const sort = ref<ProTableSortState>({ field: null, order: null })
  const onSort = vi.fn((value: ProTableSortState) => {
    // 模拟父组件写回，同时限制旧实现的回传循环，便于断言重复事件。
    if (sort.value.field !== value.field || sort.value.order !== value.order)
      sort.value = value
  })
  const columns = [nameColumn]
  const data = [
    { id: 1, name: 'Alpha' },
  ]
  const container = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(ProTable, {
    columns,
    data,
    'rowKey': 'id',
    'sort': sort.value,
    'onUpdate:sort': onSort,
  }))
  app.mount(container)

  try {
    const header = await vi.waitFor(() => {
      const node = container.querySelector<HTMLElement>('th.is-sortable')
      expect(node).not.toBeNull()
      return node!
    })

    header.click()
    await nextTick()
    await nextTick()
    expect(onSort).toHaveBeenCalledExactlyOnceWith({ field: 'name', order: 'asc' })
    expect(header.getAttribute('aria-sort')).toBe('ascending')

    sort.value = { field: 'name', order: 'desc' }
    await vi.waitFor(() => expect(header.getAttribute('aria-sort')).toBe('descending'))
    expect(onSort).toHaveBeenCalledTimes(1)

    header.click()
    await nextTick()
    await nextTick()
    expect(onSort).toHaveBeenCalledTimes(2)
    expect(onSort).toHaveBeenLastCalledWith({ field: null, order: null })
    expect(header.getAttribute('aria-sort')).toBe('')
  }
  finally {
    app.unmount()
    container.remove()
  }
})

it.each([true, false])('首屏已有可排序列=%s 时同步排序，列重建后恢复箭头', async (initialColumn) => {
  const columns = ref<TableColumnSchema[]>(initialColumn
    ? [nameColumn]
    : [])
  const extraColumn: TableColumnSchema = {
    meta: { field: 'other', label: '其他', valueType: 'string' },
    ui: { component: 'Text' },
  }
  const sort: ProTableSortState = { field: 'name', order: 'asc' }
  const data = [
    { id: 1, name: 'Alpha' },
  ]
  const onSort = vi.fn()
  const container = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(ProTable, {
    'rowKey': 'id',
    'columns': columns.value,
    'data': data,
    sort,
    'onUpdate:sort': onSort,
  }))
  app.mount(container)

  try {
    if (!initialColumn) {
      await nextTick()
      columns.value = [nameColumn]
    }
    await vi.waitFor(() => expect(container.querySelector('th.is-sortable')?.getAttribute('aria-sort')).toBe('ascending'))
    columns.value = [extraColumn, ...columns.value]
    await vi.waitFor(() => {
      expect(container.querySelectorAll('th')).toHaveLength(2)
      expect(container.querySelector('th.is-sortable')?.getAttribute('aria-sort')).toBe('ascending')
    })
    columns.value = []
    await vi.waitFor(() => expect(container.querySelector('th.is-sortable')).toBeNull())
    columns.value = [nameColumn]
    await vi.waitFor(() => expect(container.querySelector('th.is-sortable')?.getAttribute('aria-sort')).toBe('ascending'))
    expect(onSort).not.toHaveBeenCalled()
  }
  finally {
    app.unmount()
    container.remove()
  }
})

it.each([false, true])('翻页后按 reserveSelection=%s 同步父组件的选中键', async (reserveSelection) => {
  const first = { id: 1, name: 'Alpha' }
  const data = ref([first])
  const columns = [nameColumn]
  const selection = ref<ProTableSelectionState>({ enabled: true, selectedRowKeys: [] })
  const container = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(ProTable, {
    'rowKey': 'id',
    columns,
    'data': data.value,
    reserveSelection,
    'selection': selection.value,
    'onUpdate:selection': (value) => { selection.value = value },
  }))
  const checkbox = () => container.querySelector<HTMLInputElement>('.el-table__body input[type=checkbox]')
  app.mount(container)

  try {
    await vi.waitFor(() => expect(checkbox()).not.toBeNull())
    checkbox()!.click()
    await vi.waitFor(() => expect(selection.value.selectedRowKeys).toEqual(['1']))

    data.value = [
      { id: 2, name: 'Beta' },
    ]
    await vi.waitFor(() => {
      expect(container.querySelector('.el-table__body')?.textContent).toContain('Beta')
      expect(selection.value.selectedRowKeys).toEqual(reserveSelection
        ? ['1']
        : [])
    })

    data.value = [first]
    await vi.waitFor(() => {
      expect(container.querySelector('.el-table__body')?.textContent).toContain('Alpha')
      expect(checkbox()?.checked).toBe(reserveSelection)
    })
  }
  finally {
    app.unmount()
    container.remove()
  }
})
