# SearchBar

## 组件定位

`SearchBar` 用于列表页、查询页的条件组织与查询触发。它负责：

- 渲染查询字段
- 管理默认值
- 控制展开 / 收起
- 输出请求参数
- 同步路由参数

基础字段语义与共享字段边界见 [共享字段协议](./shared-field-protocol.md)。

其中 `serialize`、`deserialize`、`syncRoute` 共同构成 SearchBar 的“查询协议层”，用于统一查询值与路由 query 的映射方式，而不是承接页面业务请求逻辑。

slot / 事件 / expose 命名规范见 [组件 API 约定](./component-api-conventions.md)。

它不负责：

- 强校验
- 提交态管理
- 数据请求
- 表格结果展示

---

## 与其他组件的关系

- 与 `ProForm`
  - 复用字段协议心智，但不复用完整提交语义
- 与 `ProTable`
  - 平级协作，页面负责把查询、排序、分页合并成最终加载参数

---

## 基本示例

```vue
<script setup lang="ts">
import type { SearchBarSearchPayload, SearchFieldSchema } from '@/types/search-bar'
import { ref } from 'vue'
import { SearchBar, registerDefaultSearchFieldComponents } from '@/components/search-bar'

registerDefaultSearchFieldComponents()

const values = ref<Record<string, unknown>>({})

const schema: SearchFieldSchema[] = [
  {
    meta: { field: 'keyword', label: '关键词', valueType: 'string', defaultValue: '' },
    ui: {
      component: 'Input',
      props: { placeholder: '请输入关键词', clearable: true },
      layout: { group: 'basic', span: 8 },
    },
  },
]

const lastSearch = ref<SearchBarSearchPayload>()

function handleSearch(payload: SearchBarSearchPayload) {
  lastSearch.value = payload
}
</script>

<template>
  <SearchBar v-model="values" :schema="schema" @search="handleSearch" />
  <pre v-if="lastSearch">{{ lastSearch.serializedValues }}</pre>
</template>
```

---

## Schema 结构

### meta

- `field`
- `label`
- `valueType`
- `defaultValue`

### ui

- `component`
- `props`
- `layout`
- `tooltip`
- `options`
- `slot`

### runtime

- `visible`
- `disabled`
- `dependencies`
- `options`
- `transform.input`
- `transform.serialize`
- `transform.deserialize`
- `preserveOnReset`

`dependencies` 声明联动的上游字段。用户修改或 `setFieldsValue` 更新上游时，根组件一次性将未显式赋值的后代恢复为各自 `defaultValue`（未配置时为 `undefined`），包括收起或不可见的字段。中间字段已为空或等于默认值时，仍继续处理其后代。`setFieldsValue` 同时传入父子值时保留显式值，其未显式赋值的后代仍参与联动；初始化、外部完整模型及路由回填作为完整恢复，不额外清空子值。`update:modelValue` 和 `valuesChange` 只在值实际变化时触发，联动后的全部变化合并为一次通知。

`runtime.options` 接收当前值和 `context`；声明的依赖、上下文、静态选项或加载函数变化时会重新加载。加载失败会记录警告、回退到 `ui.options` 并结束加载态；空数组表示确实没有选项。切换静态选项、发起新请求或卸载后，旧请求的结果和失败均不会覆盖当前状态。页面如需错误提示、重试或取消实际网络请求，应在加载函数中处理。

---

## Props

| 名称 | 说明 | 默认值 |
|------|------|--------|
| `schema` | 查询字段 schema | 必填 |
| `modelValue` | 当前查询值 | 必填 |
| `context` | 透传运行时上下文 | `{}` |
| `loading` | 加载态 | `false` |
| `defaultCollapsed` | 初始是否收起高级区 | `true` |
| `defaultVisibleCount` | 收起态默认展示的 basic 字段数量 | `3` |
| `syncRoute` | 是否同步路由 query | `false` |
| `routeKey` | 路由 query 命名空间前缀 | `''` |
| `autoSearchOnInit` | 初始化完成后是否自动查询 | `false` |
| `labelWidth` | 表单标签宽度 | `88px` |

---

## 事件

| 事件 | 说明 |
|------|------|
| `update:modelValue` | 字段值变化 |
| `search` | 点击查询或回车查询后触发 |
| `reset` | 点击重置后触发 |
| `valuesChange` | 任意字段变化时触发 |
| `toggleExpand` | 展开态切换时触发 |

`search` 与 `reset` 的 payload 结构一致：

```ts
{
  rawValues: Record<string, unknown>
  serializedValues: Record<string, unknown>
}
```

---

## Expose

- `setFieldsValue`
- `getFieldsValue`
- `search`
- `reset`
- `toggleExpand`
- `serialize`
- `deserialize`

---

## 路由同步约定

SearchBar 需要在已安装 Vue Router 的应用中使用，即使 `syncRoute` 为 false 也会读取路由上下文。启用同步时推荐设置 `routeKey`，例如：

```vue
<SearchBar
  v-model="values"
  :schema="schema"
  sync-route
  route-key="filters"
/>
```

这样 query 会写成：

```ts
{
  'filters.keyword': 'vue',
  'filters.status': 'published',
}
```

好处是不会和页面里的其他 query 参数冲突，也更容易清理。

初始化顺序为 schema 默认值 → 外部 `modelValue` → 路由 query；查询/重置通过 `router.replace` 同步，保留其他 query。外部导航改变 query 会回填表单，但不会自动触发 `search`；页面按需要加载数据。`search`/`reset` 的 `serializedValues` 不带 `routeKey` 前缀，前缀只用于路由同步。

空值继续从 `serialize` 和事件 payload 中省略。当非空默认值被显式清空时，路由额外写入保留键 `__searchBarCleared`（有 `routeKey` 时同样加前缀），值为被清空的字段名列表；刷新时这些字段恢复为 `undefined`，覆盖默认值。重置恢复默认值后移除对应标记，`preserveOnReset` 字段仍保留现值。schema 字段及自定义序列化结果不要使用此保留键；它不会透传给自定义反序列化函数。没有清空标记的旧 URL、自定义 `serialize` / `deserialize` 映射继续有效。

未配置 `transform.deserialize` 时，`valueType: 'boolean'` 将 `true` / `false` 字符串恢复为布尔值，`number` 将有效数字字符串恢复为数字，`array` / `dateRange` 始终恢复为数组（包括单元素 query）。数组元素仍为路由字符串；日期对象、对象值、数组元素类型及其他业务格式应通过自定义转换处理。已有非空 query 的键和值编码不变。

## 插槽

| 插槽 | 作用域 | 说明 |
|------|--------|------|
| `searchbar-prefix` | — | 整体顶部追加内容 |
| `searchbar-actions-extra` | — | 默认查询、重置、展开按钮后追加内容 |
| `field-suffix` | `{ field, schema, value, disabled }` | 字段内容后追加；提供 `custom-render` 后不再渲染 |
| `custom-render` | `{ field, schema, value, disabled, on-update }` | 提供后接管每个字段的控件区域，须自行按 field 分支；未提供时使用注册表 |

完整示例见 `src/pages/search-bar-demo.vue`，访问 `/search-bar-demo`；路由声明位于 `src/router/app-route-schema.ts`。

---

## 当前能力边界

当前版本支持：

- 默认值初始化
- 动态 options
- 展开 / 收起
- 请求参数序列化
- 路由参数恢复
- 与 `ProTable` 的页面级组合

当前版本不支持：

- 强校验
- 通用远程数据源协议
- 页面级大容器封装
