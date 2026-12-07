<script setup lang="ts">
const { t } = useI18n()
const router = useRouter()

function goHome() {
  void router.push('/')
}
</script>

<template>
  <section class="not-found" data-testid="not-found-page">
    <div class="not-found__card">
      <h1 class="not-found__title">
        {{ t('notFoundPage.title') }}
      </h1>
      <p class="not-found__description">
        {{ t('notFoundPage.description') }}
      </p>
      <el-button type="primary" data-testid="not-found-back-home" @click="goHome">
        {{ t('notFoundPage.backHome') }}
      </el-button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 24px;
  background: var(--el-bg-color-page, #f5f7fa);
}

.not-found__card {
  max-width: 420px;
  width: 100%;
  padding: 32px;
  border-radius: 12px;
  background: var(--el-bg-color, #fff);
  box-shadow: var(--el-box-shadow-light);
  text-align: center;
}

.not-found__title {
  margin: 0 0 12px;
  font-size: 24px;
  line-height: 1.3;
  color: var(--el-text-color-primary);
}

.not-found__description {
  margin: 0 0 24px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}
</style>
