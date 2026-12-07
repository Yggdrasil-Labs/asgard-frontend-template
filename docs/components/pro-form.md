# ProForm 组件说明

基于 Schema 驱动的企业级表单组件，内置分组、栅格布局、校验与只读模式，与 Element Plus Form 体系兼容。

---

## 概述

- **位置**：`src/components/pro-form`
- **依赖**：Vue 3 Composition API、Element Plus 2.x、项目内类型 `@/types/pro-form`
- **能力**：通过 `schema` 描述字段（meta + ui + runtime），自动渲染表单项、生成校验规则、支持分组折叠与响应式栅格
- **共享协议**：基础字段语义见 [共享字段协议](./shared-field-protocol.md)
- **API 约定**：slot / 事件 / expose 命名规范见 [组件 API 约定](./component-api-conventions.md)

`ProForm` 的定位始终是“编辑协议”。其中 `mode="readonly"` 只用于编辑表单在某些阶段临时进入只读状态，不用于替代正式详情展示。

---

## 基本用法

### 1. 注册字段组件（按需）

使用 **Schema 里 `ui.component` 指定组件名** 的字段时，需要先注册组件映射（如 `Input` → `ElInput`），否则会提示「未找到字段组件」。  
若在 `<ProForm>` 上提供了 **`#custom-render` 插槽**，则**每个**字段都会只走该插槽分支（不再用注册表渲染控件）；插槽内请按 `field` / `schema` 自行分支，对不需要自定义的字段应渲染与 Schema 匹配的控件或占位。未提供该插槽时，一律由 `ui.component` 查注册表。

```ts
import { ProForm, registerDefaultFieldComponents } from '@/components/pro-form'

// 在首屏渲染前调用，通常放在页面或根组件的 setup 中
registerDefaultFieldComponents()
```

`registerDefaultFieldComponents()` 会注册：Input、Select、DatePicker、InputNumber、Switch、Checkbox、CheckboxGroup 等与 Element Plus 的对应关系。若需自定义组件名，可使用 `registerFieldComponent(name, component)`。

### 2. 绑定数据与 Schema

```vue
<script setup lang="ts">
import type { FormFieldSchema } from '@/types/pro-form'
import { ref } from 'vue'
import { ProForm, registerDefaultFieldComponents } from '@/components/pro-form'

registerDefaultFieldComponents()

const form = ref<Record<string, unknown>>({})
const schema: FormFieldSchema[] = [
  {
    meta: {
      field: 'name',
      label: '名称',
      valueType: 'string',
      required: true,
      defaultValue: '',
    },
    ui: {
      component: 'Input',
      props: { placeholder: '请输入名称' },
      layout: { span: 12 },
    },
  },
]
</script>

<template>
  <ProForm
    v-model="form"
    :schema="schema"
    mode="edit"
  />
</template>
```

- `v-model`（即 `modelValue`）为表单值对象，键为 `meta.field`。
- `schema` 为字段配置数组，见下方 [Schema 结构](#schema-结构)。

---

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `schema` | `FormFieldSchema[]` | 必填 | 字段 Schema 数组 |
| `modelValue` | `Record<string, unknown>` | 必填 | 表单值（v-model） |
| `mode` | `'edit' \| 'readonly'` | `'edit'` | 编辑 / 只读模式 |
| `context` | `ProFormContext` | `{}` | 透传给使用上下文的校验条件和同步选项函数 |
| `layout` | `ProFormLayout` | — | 表单级布局：`labelWidth`、`labelPosition` |
| `loading` | `boolean` | `false` | 加载态（为 true 时表单项 disabled） |

当页面目标是“稳定展示详情信息”，应优先使用 [ProDetail](./pro-detail.md)，而不是把 `ProForm` 长期停留在 `readonly` 模式。

---

## 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `update:modelValue` | `value: Record<string, unknown>` | 表单值变化时触发 |
| `submit` | `values: Record<string, unknown>` | 调用 `submit()` 且校验通过后触发 |
| `reset` | `values: Record<string, unknown>` | 调用 `resetFields()` 后触发 |
| `valuesChange` | `changedValues`, `allValues` | 任意字段值变化时，传出变更键值对与当前全量值 |

---

## 插槽

| 插槽名 | 作用域 | 说明 |
|--------|--------|------|
| `form-header` | — | 表单顶部区域 |
| `form-footer` | `{ submit, reset, validate }` | 表单底部，常用于提交/重置按钮 |
| `group-extra` | `{ group?: string }` | 分组标题右侧扩展内容 |
| `field-prefix` | 字段 slot 上下文 | 表单项前缀 |
| `field-suffix` | 字段 slot 上下文 | 表单项后缀 |
| `field-help` | 字段 slot 上下文 | 表单项帮助文案 |
| `custom-render` | 字段 slot 上下文 | 提供后**所有**字段仅渲染此插槽（见 [字段类插槽作用域](#字段类插槽作用域)）；未注册组件可在分支内直接写 |

### 字段类插槽作用域

以下插槽由 `ProFormField` 透出，在页面侧统一写在 `<ProForm>` 上即可（会逐字段转发）。

| 属性 | 类型 | 说明 |
|------|------|------|
| `field` | `string` | 当前字段 `meta.field` |
| `schema` | `FormFieldSchema` | 当前字段完整 Schema |
| `value` | `unknown` | 当前字段在 model 中的值 |
| `disabled` | `boolean` | 是否禁用（含 `loading`、`mode="readonly"`、`runtime.disabled` 等合并结果） |
| `readonly` | `boolean` | 是否只读（含 `mode`、`runtime.readonly`、`ui.readonly` 等合并结果） |
| `on-update` | `(v: unknown) => void` | 更新当前字段值时调用，内部会 `emit('update:modelValue')` |

`custom-render` 与上述字段类插槽使用**相同**作用域对象。一旦在 `<ProForm>` 上声明该插槽，每个字段都会进入此分支（不再渲染注册表组件），请在插槽内按 `field` 或 `schema.ui.slot` 等约定区分自定义与默认表现。

字段只读时，Input、InputNumber、DatePicker 使用原生 `readonly`；Select、Switch、Checkbox、CheckboxGroup 通过 `disabled` 阻止交互。插槽仍分别接收原有 `disabled` 与 `readonly` 状态，调用方据此呈现控件；`on-update` 在任一状态为 true 时忽略更新。

---

## 行为说明（实现细节）

- 根节点为 Element Plus `ElForm`，`validate-on-rule-change` 固定为 `false`，避免规则对象引用变化导致整表反复校验。
- 依赖字段（`runtime.dependencies`）变化时，会对 `revalidateOnDependencyChange !== false` 的字段调用 `validateField`，用于刷新依赖型校验的展示；**不会**把 Promise 错误向外抛出。依赖按 model 的精确 key 匹配，支持模型替换、字段赋值和普通对象/数组内的原地修改。
- `resetFields()` 执行期间会跳过上述依赖重校验，避免与 `clearValidate` 打架产生闪烁错误。
- 校验失败时会展开含有错误字段的折叠分组，短暂延迟后再 `scrollToField` 到第一个错误字段，以保证折叠动画结束后的可见性。

---

## 暴露方法（ref）

通过 `ref` 调用以下方法：

| 方法 | 说明 |
|------|------|
| `setFieldsValue(values)` | 批量设置字段值，与当前 model 合并；清空全部旧服务端错误 |
| `setFieldErrors(errors: Record<string, string[]>): void` | 全量替换服务端字段错误；仅接受当前可见 schema 字段的精确 key，同字段消息按数组顺序换行合并，并展开所在分组 |
| `clearFieldErrors(fields?: string[]): void` | 只清指定字段的服务端错误；不传时清全部，空数组不清任何字段；保留本地校验结果 |
| `getFieldsValue()` | 获取当前表单值副本 |
| `resetFields()` | 恢复为初始值（首次合并 schema 默认值时的快照）并清空本地校验、服务端错误，触发 `reset` 事件 |
| `validate()` | 执行全表本地校验，通过返回 `true`，失败返回 `false` 并滚动到首个错误；保留服务端错误 |
| `validateField(field?)` | 执行指定字段的本地校验（不传则校验全部）；保留服务端错误 |
| `clearValidate(field?)` | 清除指定字段的本地校验及服务端错误；不传或空数组时清全部 |
| `submit()` | 开始时清空旧服务端错误，再 `validate()`，通过后 `emit('submit', getFieldsValue())` |

### 服务端字段错误

ProForm 独立保存服务端消息。未改值的聚焦、失焦或成功的依赖校验不会隐藏消息，相同消息再次注入仍可显示；本地规则继续执行，服务端消息优先呈现。字段值发生变化时只清对应字段的服务端错误，其他字段保留。

`setFieldErrors` 只匹配 `schema.meta.field` 已声明且 `runtime.visible !== false` 的字段；未知或隐藏 key 被忽略，字段随后隐藏或移出 schema 时也会清理旧错误。匹配不会拆分点号路径或写入 model。未定位明细的汇总与业务错误码映射由调用方处理，组件只接收纯文本消息。

```ts
formRef.value?.setFieldErrors({
  email: ['邮箱已被占用', '请使用其他邮箱'],
})
formRef.value?.clearFieldErrors(['email'])
```

---

## Schema 结构

每个字段对应一个 `FormFieldSchema`：

```ts
interface FormFieldSchema {
  meta: FormFieldMeta   // 标识、展示、值类型、必填、默认值
  ui: FormFieldUi       // 组件、props、布局、tooltip、options、只读、插槽
  runtime?: FormFieldRuntime  // 可见性、禁用、依赖、动态 options、转换类型预留、校验
}
```

### meta（FormFieldMeta）

| 属性 | 类型 | 说明 |
|------|------|------|
| `field` | `string` | 字段唯一键，对应 model 的 key |
| `label` | `string` | 表单项标签 |
| `valueType` | `FormFieldValueType` | 值类型：如 `'string'`、`'number'`、`'boolean'`、`'date'`、`'dateRange'`、`'array'` 等 |
| `defaultValue` | `unknown` | 默认值，在首次合并时会填充到 model |
| `required` | `boolean` | 必须显式提供；为 true 时显示红星并生成非空校验规则 |

### ui（FormFieldUi）

| 属性 | 类型 | 说明 |
|------|------|------|
| `component` | `string` | 组件注册名，如 `'Input'`、`'Select'`、`'DatePicker'` |
| `props` | `Record<string, unknown>` | 透传给该控件的 props |
| `layout` | `FormFieldLayout` | 见下方 [布局](#布局) |
| `tooltip` | `FormFieldTooltip` | 标签旁提示：`content`、`placement?` |
| `options` | `FormFieldOption[]` | 内置 Select 将数组渲染为 ElOption。其他控件需要选项时，由注册组件或自定义渲染插槽提供 |
| `readonly` | `boolean` | 字段级只读 |
| `slot` | `string` | 语义占位（如 `'custom-render'`），便于在页面级 `#custom-render` 插槽内分支；**是否走自定义渲染以是否提供 `#custom-render` 插槽为准**，见上文说明 |

### runtime（FormFieldRuntime，可选）

| 属性 | 类型 | 说明 |
|------|------|------|
| `visible` | `boolean` | 为 `false` 时隐藏该字段 |
| `disabled` | `boolean` | 字段级禁用 |
| `readonly` | `boolean` | 字段级只读 |
| `dependencies` | `string[]` | 依赖的 field 列表，用于触发字段重校验 |
| `options` | `(formValues, context) => FormFieldOption[] \| Promise<FormFieldOption[]>` | 内置 Select 仅消费同步数组；有 `ui.options` 时优先使用静态选项 |
| `transform` | `FormFieldTransform` | 类型预留 input / submit / display；当前 ProForm 不执行这些转换 |
| `validation` | `ValidationConfig` | 校验配置，见 [校验](#校验) |

同步选项函数读取的 model/context 变化后会重新计算；没有异步加载、loading 或过期请求保护。需要异步选项时，由页面加载并回填 `ui.options`。值转换也由调用方完成；ProDetail 会独立消费 `transform.display`，SearchBar 使用自己的查询转换协议。

---

## 布局

### 表单级（ProFormLayout）

- `labelWidth`：标签宽度，默认 `'120px'`
- `labelPosition`：`'left'` | `'right'` | `'top'`

### 字段级（FormFieldLayout）

- `group`：分组名，同组字段渲染在同一折叠面板内；不设或同名的在同一组
- `span`：栅格占位（24 栅格），默认 24（一整行）
- `align`：类型中与「标签/内容对齐」预留；**当前 ProForm 未读取该字段**，不影响渲染
- `labelWidth`：覆盖表单级标签宽度
- `breakpoints`：响应式 span（`xs`、`sm`、`md`、`lg`、`xl`），透传至 `ElCol`

多列示例：`span: 12` 表示半行，`span: 8` 表示 1/3 行；加入下一字段后同行 span 之和超过 24 时换行。

---

## 校验

字段校验通过 `runtime.validation` 配置，最终会转换为 Element Plus Form 的 rules。

### ValidationConfig

| 属性 | 类型 | 说明 |
|------|------|------|
| `rules` | `ValidationRule[]` | 规则列表 |
| `validateFirst` | `boolean` | 类型预留，当前未传给校验器，不控制首错停止 |
| `validateWhenHidden` | `boolean` | 默认 false；为 true 时保留隐藏字段的 rules，但字段项已卸载，不保证隐藏字段实际参与 ElForm 校验 |
| `revalidateOnDependencyChange` | `boolean` | 依赖字段变化时是否重新校验，默认 true |
| `debounce` | `number` | 类型预留，当前未执行防抖 |

### ValidationRule

| 属性 | 类型 | 说明 |
|------|------|------|
| `trigger` | `'change' \| 'blur' \| 'submit'` 或数组 | 触发时机 |
| `when` | `boolean \| (formValues, context) => boolean` | 为 false 时该规则不生效 |
| `validator` | 见下 | 校验函数 |
| `message` | `string` | 失败时的错误文案 |

`validator` 支持：

- 同步/异步返回 `boolean` 或 `Promise<boolean>`
- Callback 风格：`(value, formValues, context, done) => void`，调用 `done(ok)` 表示结果

---

## 默认值与初始值

- 若 model 中缺少某字段且 schema 中该字段有 `meta.defaultValue`，ProForm 会在初始化时合并进 model 并触发一次 `update:modelValue`。
- `resetFields()` 会恢复到「首次合并默认值后的快照」状态。普通对象、数组和日期会独立复制；原地编辑及上次重置后继续编辑均不会改变后续重置结果。

---

## 示例页面

完整示例（分组、栅格、条件必填、动态选项、只读模式、提交/重置）见：

- **页面**：`src/pages/pro-form-demo.vue`
- **路由**：`/pro-form-demo`，声明位于 `src/router/app-route-schema.ts`

---

## 相关文件

| 文件 | 说明 |
|------|------|
| `src/types/pro-form.ts` | 类型定义 |
| `src/components/pro-form/ProForm.vue` | 根组件 |
| `src/components/pro-form/ProFormField.vue` | 单字段渲染 |
| `src/components/pro-form/form-registry.ts` | 字段组件注册表 |
| `src/components/pro-form/validation/` | 校验规则适配（转 Element rules） |

---

## 与 ProDetail 的关系

二者可共用同一份 `FormFieldSchema[]`（例如编辑页与详情页）。详情展示、复制按钮、`meta.emptyText` 等由 [ProDetail](./pro-detail.md) 与 `DetailFieldSchema` 扩展字段说明；表单侧会忽略未消费的扩展字段。
