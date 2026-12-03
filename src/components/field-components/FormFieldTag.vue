<script setup lang="ts">
defineOptions({ name: 'FormFieldTag' })

defineProps<{
  modelValue?: unknown
}>()

defineEmits<{
  (e: 'update:modelValue', value: unknown): void
}>()
</script>

<template>
  <ElTag>
    {{ modelValue != null && modelValue !== '' ? String(modelValue) : '-' }}
  </ElTag>
</template>
