<script setup lang="ts">
import type { Locale } from '@/locales/types'
import { DEFAULT_LOCALE } from '@/locales/config'

const { locale } = defineProps<{ locale: Locale }>()

// 启动失败文案随入口打包，两份语言包均不可用时也能显示。
const chinese = computed(() => locale === DEFAULT_LOCALE)

function reloadPage() {
  window.location.reload()
}
</script>

<template>
  <main class="startup-error">
    <h1>
      {{ chinese ? '无法加载语言包' : 'Unable to load translations' }}
    </h1>
    <button type="button" @click="reloadPage">
      {{ chinese ? '重新加载页面' : 'Reload page' }}
    </button>
  </main>
</template>

<style scoped>
.startup-error {
  display: grid;
  min-height: 100dvh;
  align-content: center;
  justify-items: center;
  gap: var(--shell-space-4);
  padding: var(--shell-space-4);
  text-align: center;
}

.startup-error h1 {
  margin: 0;
  font-size: var(--shell-text-xl);
}

.startup-error button {
  padding: var(--shell-space-2) var(--shell-space-4);
  border: 1px solid var(--shell-border-strong);
  border-radius: var(--shell-radius-sm);
  background: var(--shell-surface-strong);
  color: var(--shell-text);
  cursor: pointer;
}
</style>
