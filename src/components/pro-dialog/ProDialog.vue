<script setup lang="ts">
import type {
  ProDialogBeforeCloseContext,
  ProDialogCloseReason,
  ProDialogEmits,
  ProDialogExpose,
  ProDialogProps,
  ProDialogSlotProps,
} from './types'
import {
  canCloseByReason,
  resolveConfirmButtonType,
  resolveDialogWidth,
  resolveFooterVisibility,
} from './pro-dialog.utils'

defineOptions({ name: 'ProDialog' })

const props = withDefaults(defineProps<ProDialogProps>(), {
  mode: 'custom',
  placement: 'center',
  showClose: true,
  maskClosable: true,
  escClosable: true,
  showFooter: true,
  loading: false,
  confirmLoading: false,
  confirmDisabled: false,
  confirmType: 'primary',
  closeOnConfirm: true,
  destroyOnClose: true,
  footerAlign: 'right',
})

const emit = defineEmits<ProDialogEmits>()

const slots = useSlots()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const hasHeaderExtras = computed(() => Boolean(slots['header-extra']))
const shouldRenderCustomHeader = computed(() => props.showClose || hasHeaderExtras.value)
const hasFooterSlot = computed(() => Boolean(slots.footer))
const footerVisible = computed(() => props.showFooter !== false)
const renderDefaultFooter = computed(() =>
  resolveFooterVisibility(hasFooterSlot.value, props.showFooter),
)
const confirmButtonType = computed(() => resolveConfirmButtonType(props.confirmType))
const resolvedWidth = computed(() => resolveDialogWidth(props.mode, props.width))
const bodyBusy = computed(() => props.loading || props.confirmLoading)
const confirmDisabled = computed(() =>
  props.confirmDisabled || props.confirmLoading || props.loading,
)

const dialogSlotProps = computed<ProDialogSlotProps>(() => ({
  close: handleClose,
  confirm: handleConfirm,
  loading: props.loading,
  confirmLoading: props.confirmLoading,
  confirmDisabled: confirmDisabled.value,
}))

let closeRequestToken = 0
let hasDocumentListeners = false
let escapeEvent: KeyboardEvent | undefined

function syncDocumentListeners(visible: boolean) {
  if (typeof document === 'undefined')
    return

  if (visible && !hasDocumentListeners) {
    document.addEventListener('keydown', handleDocumentKeydown, true)
    hasDocumentListeners = true
    return
  }

  if (!visible && hasDocumentListeners) {
    document.removeEventListener('keydown', handleDocumentKeydown, true)
    hasDocumentListeners = false
    escapeEvent = undefined
  }
}

function emitVisibilityChange(nextVisible: boolean) {
  dialogVisible.value = nextVisible
}

function finalizeClose(options: { emitCancel?: boolean } = {}) {
  if (options.emitCancel)
    emit('cancel')
  emitVisibilityChange(false)
}

async function attemptClose(
  reason: ProDialogCloseReason,
  options: { emitCancel?: boolean } = {},
) {
  if (!props.modelValue || !canCloseByReason(reason, props))
    return

  const token = ++closeRequestToken
  let committed = false

  const context: ProDialogBeforeCloseContext = {
    reason,
    close: () => {
      if (token !== closeRequestToken || committed || !props.modelValue)
        return
      committed = true
      finalizeClose(options)
    },
  }

  if (props.beforeClose) {
    let result: boolean
    try {
      result = await props.beforeClose(reason, context)
    }
    catch {
      if (token === closeRequestToken)
        closeRequestToken += 1
      return
    }
    if (token !== closeRequestToken || committed)
      return
    if (result === false)
      return
  }

  if (token !== closeRequestToken || committed)
    return

  context.close()
}

function handleClose() {
  void attemptClose('programmatic')
}

function handleCancel() {
  void attemptClose('cancel', { emitCancel: true })
}

function handleCloseIcon() {
  void attemptClose('close-icon')
}

function handleConfirm() {
  emit('confirm')
  if (props.closeOnConfirm !== false)
    void attemptClose('programmatic')
}

function handleNativeClose() {
  // 事件分派期间的微任务不会结束分派，分派后的同轮点击则应恢复为遮罩来源。
  const isEscapeDispatch = escapeEvent && escapeEvent.eventPhase !== Event.NONE
  void attemptClose(isEscapeDispatch ? 'esc' : 'mask')
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' && event.code !== 'Escape')
    return

  // 只记录本次事件的来源；是否允许当前弹层关闭仍由 ElDialog 的焦点栈判断。
  escapeEvent = event
}

watch(
  () => props.modelValue,
  (visible) => {
    closeRequestToken += 1
    syncDocumentListeners(visible)
  },
  { immediate: true, flush: 'sync' },
)

onBeforeUnmount(() => {
  closeRequestToken += 1
  syncDocumentListeners(false)
})

defineExpose<ProDialogExpose>({
  open() {
    emitVisibilityChange(true)
  },
  close() {
    void attemptClose('programmatic')
  },
  toggle(force?: boolean) {
    const nextVisible = typeof force === 'boolean'
      ? force
      : !props.modelValue
    if (nextVisible)
      emitVisibilityChange(true)
    else
      void attemptClose('programmatic')
  },
})
</script>

<template>
  <ElDialog
    v-model="dialogVisible"
    :title="title"
    :width="resolvedWidth"
    :show-close="false"
    :center="placement === 'center'"
    :destroy-on-close="destroyOnClose"
    :close-on-click-modal="maskClosable"
    :close-on-press-escape="escClosable"
    :before-close="handleNativeClose"
    :body-class="bodyClass"
    @open="emit('open')"
    @opened="emit('opened')"
    @close="emit('close')"
    @closed="emit('closed')"
  >
    <template
      v-if="shouldRenderCustomHeader"
      #header
    >
      <header class="dialog-header">
        <div class="dialog-header__main">
          <h2
            v-if="title"
            class="dialog-title"
            data-testid="dialog-title"
          >
            {{ title }}
          </h2>
          <slot name="header-extra" />
        </div>

        <button
          v-if="showClose"
          type="button"
          class="dialog-close"
          data-testid="dialog-close"
          aria-label="关闭"
          @click="handleCloseIcon"
        >
          ×
        </button>
      </header>
    </template>

    <template #default>
      <ElScrollbar
        class="dialog-body__scrollbar"
        wrap-class="dialog-body__scrollbar-wrap"
      >
        <section
          class="dialog-body"
          data-testid="dialog-body"
          :aria-busy="bodyBusy"
        >
          <slot
            name="body-prefix"
            v-bind="dialogSlotProps"
          />
          <div class="dialog-body__content">
            <slot v-bind="dialogSlotProps" />
          </div>
          <slot
            name="body-suffix"
            v-bind="dialogSlotProps"
          />
        </section>
      </ElScrollbar>
    </template>

    <template v-if="footerVisible" #footer>
      <footer
        class="dialog-footer"
        :class="[`dialog-footer--${footerAlign}`]"
        data-testid="dialog-footer"
      >
        <slot
          v-if="hasFooterSlot"
          name="footer"
          v-bind="dialogSlotProps"
        />
        <template v-else-if="renderDefaultFooter">
          <div class="dialog-footer__extra">
            <slot
              name="footer-extra"
              v-bind="dialogSlotProps"
            />
          </div>
          <div class="dialog-footer__actions">
            <ElButton
              data-testid="dialog-cancel"
              :disabled="loading"
              @click="handleCancel"
            >
              {{ cancelText || '取消' }}
            </ElButton>
            <ElButton
              data-testid="dialog-confirm"
              :type="confirmButtonType"
              :loading="confirmLoading"
              :disabled="confirmDisabled"
              @click="handleConfirm"
            >
              {{ confirmText || '确认' }}
            </ElButton>
          </div>
        </template>
      </footer>
    </template>
  </ElDialog>
</template>

<style scoped lang="scss">
.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--shell-space-4);
  width: 100%;
}

.dialog-header__main {
  min-width: 0;
  flex: 1;
}

.dialog-title {
  margin: 0;
  color: var(--el-text-color-primary, #1a1f36);
  font-size: var(--shell-text-xl);
  font-weight: 600;
  line-height: 1.4;
}

.dialog-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--el-text-color-regular, #5e6578);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.dialog-close:hover {
  background: rgb(0 0 0 / 6%);
  color: var(--el-text-color-primary, #1a1f36);
}

.dialog-close:focus-visible {
  outline: 2px solid var(--el-color-primary, #4f6ef7);
  outline-offset: 2px;
}

.dialog-body__scrollbar {
  height: 100%;
}

.dialog-body__scrollbar :deep(.el-scrollbar__bar.is-vertical .el-scrollbar__thumb) {
  width: 6px;
  border-radius: 3px;
}

.dialog-body__scrollbar :deep(.el-scrollbar__bar.is-horizontal .el-scrollbar__thumb) {
  height: 6px;
  border-radius: 3px;
}

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: var(--shell-space-3);
  min-height: 0;
}

.dialog-body__content {
  min-height: 0;
}

.dialog-footer {
  display: flex;
  align-items: center;
  gap: var(--shell-space-3);
}

.dialog-footer--left {
  justify-content: flex-start;
}

.dialog-footer--center {
  justify-content: center;
}

.dialog-footer--right {
  justify-content: flex-end;
}

.dialog-footer__extra {
  margin-right: auto;
}

.dialog-footer__actions {
  display: inline-flex;
  gap: var(--shell-space-3);
}
</style>
