<script setup lang="ts">
import type { SemanticIconName } from './icon.types'
import { getIconComponent } from './icon-provider'

interface Props {
  /** 语义化图标名，不绑定具体库 */
  name: SemanticIconName
}

const props = defineProps<Props>()

const iconComponent = computed(() => getIconComponent(props.name))
</script>

<template>
  <component
    :is="iconComponent"
    v-if="iconComponent"
    class="app-icon"
  />
</template>

<style scoped>
.app-icon {
  display: inline-block;
  vertical-align: middle;
}
</style>
