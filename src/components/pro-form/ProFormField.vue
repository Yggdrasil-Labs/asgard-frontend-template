<script setup lang="ts">
import type { FormFieldOption, FormFieldSchema, ProFormContext } from '@/types/pro-form'
import { getFieldComponent } from './form-registry'

defineOptions({ name: 'ProFormField' })

const props = defineProps<ProFormFieldProps>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: Record<string, unknown>): void
  (e: 'valueChange'): void
}>()

interface ProFormFieldProps {
  schema: FormFieldSchema
  modelValue: Record<string, unknown>
  disabled?: boolean
  readonly?: boolean
  context?: ProFormContext
  serverError?: string
}

const slots = useSlots()

const fieldKey = computed(() => props.schema.meta.field)
const fieldLabel = computed(() => props.schema.meta.label)
const fieldRequired = computed(() => props.schema.meta.required)
const fieldTooltip = computed(() => props.schema.ui.tooltip)
/** 字段级标签宽度，有则覆盖表单级 */
const fieldLabelWidth = computed(() => props.schema.ui.layout?.labelWidth)

const isVisible = computed(() => props.schema.runtime?.visible !== false)

const effectiveDisabled = computed(
  () => props.disabled || props.schema.runtime?.disabled || false,
)

const effectiveReadonly = computed(
  () => props.readonly || props.schema.runtime?.readonly || props.schema.ui.readonly || false,
)

/** 无 readonly 能力的内置控件通过 disabled 阻止交互，插槽仍分别接收两种状态。 */
const controlDisabled = computed(() => effectiveDisabled.value || (
  effectiveReadonly.value
  && [
    'Select',
    'Switch',
    'Checkbox',
    'CheckboxGroup',
  ].includes(props.schema.ui.component)
))

const fieldComponent = computed(() =>
  getFieldComponent(props.schema.ui.component),
)

const fieldValue = computed({
  get() {
    return props.modelValue[fieldKey.value]
  },
  set(value: unknown) {
    if (effectiveDisabled.value || effectiveReadonly.value)
      return
    const nextValue: Record<string, unknown> = {
      ...props.modelValue,
      [fieldKey.value]: value,
    }
    emit('update:modelValue', nextValue)
  },
})

// 深度观察当前字段，包含数组/对象的原地编辑；相同值的 blur 不触发清理。
watch(fieldValue, () => emit('valueChange'), { deep: true })

function handleValueUpdate(value: unknown) {
  fieldValue.value = value
}

const hasCustomRender = computed(() => Boolean(slots['custom-render']))

const isSelect = computed(() => props.schema.ui.component === 'Select')

const selectOptions = computed<FormFieldOption[]>(() => {
  const opts = props.schema.ui.options
  if (Array.isArray(opts))
    return opts
  const runtimeOpts = props.schema.runtime?.options
  if (typeof runtimeOpts !== 'function')
    return []
  const result = runtimeOpts(props.modelValue, props.context ?? {})
  return Array.isArray(result)
    ? result
    : []
})

function optionValue(opt: FormFieldOption): string | number | boolean {
  return opt.value as string | number | boolean
}

const selectModelValue = computed(() => {
  const v = fieldValue.value
  return v === undefined || v === null
    ? undefined
    : (v as string | number | boolean)
})

/** 合并 schema.ui.props，并保证 readonly/disabled 由 ProForm 控制，不被 schema 覆盖 */
const mergedFieldProps = computed(() => ({
  ...(props.schema.ui.props ?? {}),
  disabled: controlDisabled.value,
  readonly: effectiveReadonly.value,
}))
</script>

<template>
  <ElFormItem
    v-if="isVisible"
    :prop="schema.meta.field"
    :required="fieldRequired"
    :label-width="fieldLabelWidth"
    :class="{ 'is-error': serverError }"
    :show-message="!serverError"
  >
    <template #label>
      <span class="pro-form-field__label-inner">
        <ElTooltip
          v-if="fieldTooltip"
          :content="fieldTooltip.content"
          :placement="fieldTooltip.placement || 'top'"
        >
          <span class="pro-form-field__label-text">{{ fieldLabel }}</span>
        </ElTooltip>
        <template v-else>
          <span>{{ fieldLabel }}</span>
        </template>
      </span>
    </template>

    <template v-if="hasCustomRender">
      <slot
        name="custom-render"
        :field="schema.meta.field"
        :schema="schema"
        :value="fieldValue"
        :disabled="effectiveDisabled"
        :readonly="effectiveReadonly"
        :on-update="handleValueUpdate"
      />
    </template>
    <template v-else>
      <slot
        name="field-prefix"
        :field="schema.meta.field"
        :schema="schema"
        :value="fieldValue"
        :disabled="effectiveDisabled"
        :readonly="effectiveReadonly"
        :on-update="handleValueUpdate"
      />

      <ElSelect
        v-if="isSelect"
        v-bind="schema.ui.props"
        :model-value="selectModelValue"
        :disabled="controlDisabled"
        @update:model-value="handleValueUpdate"
      >
        <ElOption
          v-for="opt in selectOptions"
          :key="String(opt.value)"
          :label="opt.label"
          :value="optionValue(opt)"
        />
      </ElSelect>
      <component
        :is="fieldComponent"
        v-else-if="fieldComponent"
        v-bind="mergedFieldProps"
        v-model="fieldValue"
      />

      <slot
        name="field-suffix"
        :field="schema.meta.field"
        :schema="schema"
        :value="fieldValue"
        :disabled="effectiveDisabled"
        :readonly="effectiveReadonly"
        :on-update="handleValueUpdate"
      />

      <slot
        name="field-help"
        :field="schema.meta.field"
        :schema="schema"
        :value="fieldValue"
        :disabled="effectiveDisabled"
        :readonly="effectiveReadonly"
        :on-update="handleValueUpdate"
      />
    </template>

    <template v-if="!fieldComponent">
      <span class="pro-form-field__missing-component">
        未找到字段组件：{{ schema.ui.component }}
      </span>
    </template>

    <!-- 不使用 ElFormItem 的 error watch/slot；本地校验成功不能清除服务端提示。 -->
    <div
      v-if="serverError"
      class="el-form-item__error pro-form-field__server-error"
      role="alert"
    >
      {{ serverError }}
    </div>
  </ElFormItem>
</template>

<style scoped>
.pro-form-field__label-inner {
  display: inline-flex;
  align-items: center;
}

.pro-form-field__label-text {
  cursor: help;
  text-decoration: underline dotted var(--el-border-color, #e8eaed);
  text-underline-offset: 3px;
}

.pro-form-field__missing-component {
  color: var(--el-color-danger, #dc2626);
  font-size: var(--shell-text-xs);
}

.pro-form-field__server-error {
  position: static;
  width: 100%;
  white-space: pre-line;
}
</style>
