// @vitest-environment jsdom
import type { App, Ref } from 'vue'
import type { ProDialogBeforeCloseContext, ProDialogExpose, ProDialogProps } from '@/components/pro-dialog/types'
import { ElDialog, ElMessageBox } from 'element-plus'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import ProDialog from '@/components/pro-dialog/ProDialog.vue'

interface MountedDialog {
  app: App<Element>
  container: HTMLDivElement
  visible: Ref<boolean>
  dialogRef: Ref<ProDialogExpose | null>
  events: {
    open: ReturnType<typeof vi.fn>
    opened: ReturnType<typeof vi.fn>
    confirm: ReturnType<typeof vi.fn>
    cancel: ReturnType<typeof vi.fn>
    close: ReturnType<typeof vi.fn>
    closed: ReturnType<typeof vi.fn>
  }
  pageClicks: Ref<number>
  flush: () => Promise<void>
  unmount: () => void
}

const mountedDialogs: MountedDialog[] = []

afterEach(() => {
  ElMessageBox.close()
  mountedDialogs.splice(0).forEach((dialog) => {
    dialog.unmount()
  })
  document.body.innerHTML = ''
})

function flush() {
  return Promise.resolve().then(() => nextTick())
}

function click(target: Element | null) {
  expect(target).not.toBeNull()
  for (const type of ['mousedown', 'mouseup', 'click'])
    target?.dispatchEvent(new MouseEvent(type, { bubbles: true }))
}

function pressEscape() {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

function mountDialog(
  props: Partial<ProDialogProps> = {},
  slots: Record<string, () => unknown> = {},
  options: { withPageButton?: boolean } = {},
): MountedDialog {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const visible = ref(props.modelValue ?? false)
  const dialogRef = ref<ProDialogExpose | null>(null)
  const pageClicks = ref(0)
  const events = {
    open: vi.fn(),
    opened: vi.fn(),
    confirm: vi.fn(),
    cancel: vi.fn(),
    close: vi.fn(),
    closed: vi.fn(),
  }

  const Host = defineComponent({
    setup() {
      return () =>
        h('div', { class: 'host-shell' }, [
          options.withPageButton
            ? h(
                'button',
                {
                  'type': 'button',
                  'data-testid': 'page-button',
                  'onClick': () => {
                    pageClicks.value += 1
                  },
                },
                'Page button',
              )
            : null,
          h(
            ProDialog,
            {
              'ref': dialogRef,
              'modelValue': visible.value,
              'title': props.title,
              'mode': props.mode,
              'width': props.width,
              'placement': props.placement,
              'showClose': props.showClose,
              'maskClosable': props.maskClosable,
              'escClosable': props.escClosable,
              'showFooter': props.showFooter,
              'loading': props.loading,
              'confirmLoading': props.confirmLoading,
              'confirmDisabled': props.confirmDisabled,
              'confirmText': props.confirmText,
              'cancelText': props.cancelText,
              'confirmType': props.confirmType,
              'closeOnConfirm': props.closeOnConfirm,
              'destroyOnClose': props.destroyOnClose,
              'bodyClass': props.bodyClass,
              'footerAlign': props.footerAlign,
              'beforeClose': props.beforeClose,
              'onUpdate:modelValue': (next: boolean) => {
                visible.value = next
              },
              'onOpen': events.open,
              'onOpened': events.opened,
              'onConfirm': events.confirm,
              'onCancel': events.cancel,
              'onClose': events.close,
              'onClosed': events.closed,
            },
            {
              'default': slots.default ?? (() => h('div', { class: 'dialog-body-copy' }, 'ProDialog body')),
              'footer': slots.footer,
              'header-extra': slots['header-extra'],
              'body-prefix': slots['body-prefix'],
              'body-suffix': slots['body-suffix'],
              'footer-extra': slots['footer-extra'],
            },
          ),
        ])
    },
  })

  const app = createApp(Host)
  app.mount(container)
  let unmounted = false

  const dialog = {
    app,
    container,
    visible,
    dialogRef,
    events,
    pageClicks,
    async flush() {
      await flush()
      await flush()
    },
    unmount() {
      if (unmounted)
        return
      unmounted = true
      app.unmount()
      container.remove()
    },
  }

  mountedDialogs.push(dialog)
  return dialog
}

describe('pro-dialog', () => {
  it('捕获与冒泡之间执行微任务时，禁用遮罩仍可由 Escape 关闭', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({
      modelValue: true,
      maskClosable: false,
      escClosable: true,
      beforeClose,
    })
    await dialog.flush()

    // 原生键盘事件会在监听器之间执行微任务；jsdom 的 dispatchEvent 不会。
    vi.useFakeTimers({
      toFake: ['queueMicrotask'],
    })
    const flushCaptureMicrotasks = () => vi.runAllTicks()
    document.addEventListener('keydown', flushCaptureMicrotasks, true)
    try {
      pressEscape()
      await dialog.flush()

      expect(dialog.visible.value).toBe(false)
      expect(beforeClose).toHaveBeenCalledExactlyOnceWith('esc', expect.objectContaining({ reason: 'esc' }))
    }
    finally {
      document.removeEventListener('keydown', flushCaptureMicrotasks, true)
      vi.useRealTimers()
    }
  })

  it('在 Escape 分派完成后的同轮遮罩点击保留 mask 来源', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, escClosable: false, beforeClose })
    await dialog.flush()

    pressEscape()
    click(document.querySelector('.el-overlay-dialog'))
    await dialog.flush()

    expect(dialog.visible.value).toBe(false)
    expect(beforeClose).toHaveBeenCalledExactlyOnceWith('mask', expect.objectContaining({ reason: 'mask' }))
  })

  it('点击上层确认框的保留输入按钮不会关闭编辑弹窗', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()

    const confirmation = ElMessageBox.confirm('放弃编辑？', '未保存的输入', {
      cancelButtonText: '保留输入',
    }).catch(action => action)
    await dialog.flush()

    const cancelButton = document.querySelector<HTMLButtonElement>('.el-message-box__btns .el-button')
    expect(cancelButton?.textContent).toContain('保留输入')
    cancelButton?.click()
    await dialog.flush()

    expect(await confirmation).toBe('cancel')
    expect(dialog.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()
    expect(dialog.events.cancel).not.toHaveBeenCalled()
  })

  it.each(['esc', 'mask'] as const)('上层 MessageBox 的 %s 关闭不会影响编辑弹窗', async (reason) => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()

    const confirmation = ElMessageBox.confirm('放弃编辑？').catch(action => action)
    await dialog.flush()
    if (reason === 'esc')
      pressEscape()
    else
      click(document.querySelector('.el-overlay-message-box'))
    await dialog.flush()

    expect(await confirmation).toBe('cancel')
    expect(dialog.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()
  })

  it('原生 ElDialog 在顶层时由它处理 Escape', async () => {
    const nativeVisible = ref(false)
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose }, {
      default: () => h(ElDialog, {
        'modelValue': nativeVisible.value,
        'title': '原生弹窗',
        'appendToBody': true,
        'onUpdate:modelValue': (value: boolean) => { nativeVisible.value = value },
      }, () => '原生弹窗正文'),
    })
    await dialog.flush()
    nativeVisible.value = true
    await dialog.flush()

    pressEscape()
    await vi.waitFor(() => expect(nativeVisible.value).toBe(false))

    expect(dialog.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()
  })

  it.each(['esc', 'mask'] as const)('多个 ProDialog 只关闭收到 %s 操作的顶层实例', async (reason) => {
    const lowerBeforeClose = vi.fn().mockReturnValue(true)
    const lower = mountDialog({ modelValue: true, title: '底层弹窗', beforeClose: lowerBeforeClose })
    await lower.flush()
    const upperBeforeClose = vi.fn().mockReturnValue(true)
    const upper = mountDialog({ modelValue: true, title: '顶层弹窗', beforeClose: upperBeforeClose })
    await upper.flush()

    if (reason === 'esc')
      pressEscape()
    else
      click(document.querySelector('[role="dialog"][aria-label="顶层弹窗"]'))
    await upper.flush()

    expect(upper.visible.value).toBe(false)
    expect(lower.visible.value).toBe(true)
    expect(upperBeforeClose).toHaveBeenCalledExactlyOnceWith(reason, expect.objectContaining({ reason }))
    expect(lowerBeforeClose).not.toHaveBeenCalled()
    expect(upper.events.cancel).not.toHaveBeenCalled()
  })

  it('顶层禁用 Escape 时不会关闭下面的 ProDialog', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const lower = mountDialog({ modelValue: true, beforeClose })
    await lower.flush()
    const upper = mountDialog({ modelValue: true, escClosable: false })
    await upper.flush()

    pressEscape()
    await upper.flush()

    expect(upper.visible.value).toBe(true)
    expect(lower.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()
  })

  it('正文点击及从正文拖到遮罩的手势不会关闭弹窗', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()

    click(document.querySelector('[data-testid="dialog-body"]'))
    const mask = document.querySelector('.el-overlay-dialog')
    document.querySelector('[data-testid="dialog-body"]')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    mask?.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    mask?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(dialog.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()
  })

  it.each(['resolve', 'context'] as const)('外部关闭并重新打开后，旧请求的 %s 不能关闭新会话', async (completion) => {
    const pending = deferred<boolean>()
    let context!: ProDialogBeforeCloseContext
    const beforeClose = vi.fn().mockImplementation((_reason, closeContext) => {
      context = closeContext
      return pending.promise
    })
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()
    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()

    dialog.visible.value = false
    await dialog.flush()
    dialog.visible.value = true
    await dialog.flush()
    if (completion === 'context')
      context.close()
    pending.resolve(completion === 'resolve')
    await dialog.flush()

    expect(dialog.visible.value).toBe(true)
    expect(dialog.events.cancel).not.toHaveBeenCalled()
  })

  it('卸载后旧钩子的完成与 context.close 不再触发取消事件', async () => {
    const pending = deferred<boolean>()
    let context!: ProDialogBeforeCloseContext
    const dialog = mountDialog({
      modelValue: true,
      beforeClose: (_reason, closeContext) => {
        context = closeContext
        return pending.promise
      },
    })
    await dialog.flush()
    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()

    dialog.unmount()
    context.close()
    pending.resolve(true)
    await dialog.flush()

    expect(dialog.events.cancel).not.toHaveBeenCalled()
  })

  it('后一次关闭请求会取代前一次等待中的请求', async () => {
    const pending = deferred<boolean>()
    const beforeClose = vi.fn().mockReturnValueOnce(pending.promise).mockReturnValue(false)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()
    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()
    dialog.dialogRef.value?.close()
    await dialog.flush()

    pending.resolve(true)
    await dialog.flush()

    expect(beforeClose).toHaveBeenCalledTimes(2)
    expect(dialog.visible.value).toBe(true)
    expect(dialog.events.cancel).not.toHaveBeenCalled()
  })

  it('旧请求延迟拒绝不会使新的关闭请求失效', async () => {
    const first = deferred<boolean>()
    const second = deferred<boolean>()
    const beforeClose = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()
    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()
    dialog.dialogRef.value?.close()
    await dialog.flush()

    first.reject(new Error('旧确认请求失败'))
    await dialog.flush()
    second.resolve(true)
    await dialog.flush()

    expect(dialog.visible.value).toBe(false)
    expect(dialog.events.cancel).not.toHaveBeenCalled()
  })

  it.each(['close-icon', 'cancel', 'programmatic'] as const)('保留 %s 关闭来源和取消事件语义', async (reason) => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()
    if (reason === 'programmatic')
      dialog.dialogRef.value?.close()
    else if (reason === 'cancel')
      click(document.querySelector('[data-testid="dialog-cancel"]'))
    else
      click(document.querySelector('[data-testid="dialog-close"]'))
    await dialog.flush()

    expect(beforeClose).toHaveBeenCalledExactlyOnceWith(reason, expect.objectContaining({ reason }))
    expect(dialog.visible.value).toBe(false)
    expect(dialog.events.cancel).toHaveBeenCalledTimes(Number(reason === 'cancel'))
  })

  it.each(['throw', 'reject'] as const)('beforeClose %s 时保持打开并允许下一次正常关闭', async (failure) => {
    let failedContext!: ProDialogBeforeCloseContext
    const beforeClose = vi.fn().mockImplementationOnce((_reason, context) => {
      failedContext = context
      if (failure === 'throw')
        throw new Error('关闭确认失败')
      return Promise.reject(new Error('关闭确认失败'))
    }).mockReturnValue(true)
    const dialog = mountDialog({ modelValue: true, beforeClose })
    await dialog.flush()

    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()
    failedContext.close()
    await dialog.flush()

    expect(dialog.visible.value).toBe(true)
    expect(dialog.events.cancel).not.toHaveBeenCalled()

    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()

    expect(dialog.visible.value).toBe(false)
    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
  })

  it('禁用遮罩和 Escape 时保留弹窗，显式取消仍经过钩子', async () => {
    const beforeClose = vi.fn().mockReturnValue(true)
    const dialog = mountDialog({
      modelValue: true,
      maskClosable: false,
      escClosable: false,
      beforeClose,
    })
    await dialog.flush()

    click(document.querySelector('.el-overlay-dialog'))
    pressEscape()
    await dialog.flush()
    expect(dialog.visible.value).toBe(true)
    expect(beforeClose).not.toHaveBeenCalled()

    click(document.querySelector('[data-testid="dialog-cancel"]'))
    await dialog.flush()
    expect(dialog.visible.value).toBe(false)
    expect(beforeClose).toHaveBeenCalledExactlyOnceWith('cancel', expect.objectContaining({ reason: 'cancel' }))
    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
  })

  it.each([true, false])('destroyOnClose=%s 时保留对应的内容生命周期', async (destroyOnClose) => {
    const DraftInput = defineComponent({
      setup() {
        const draft = ref('初始输入')
        return () => h('input', {
          'data-testid': 'draft',
          'value': draft.value,
          'onInput': (event: Event) => { draft.value = (event.target as HTMLInputElement).value },
        })
      },
    })
    const dialog = mountDialog({ modelValue: true, destroyOnClose }, {
      default: () => h(DraftInput),
    })
    await dialog.flush()
    const input = document.querySelector<HTMLInputElement>('[data-testid="draft"]')
    expect(input).not.toBeNull()
    input!.value = '未保存的输入'
    input!.dispatchEvent(new Event('input', { bubbles: true }))

    dialog.dialogRef.value?.close()
    await vi.waitFor(() => expect(dialog.events.closed).toHaveBeenCalledTimes(1))
    expect(dialog.events.close).toHaveBeenCalledTimes(1)
    expect(Boolean(document.querySelector('[data-testid="draft"]'))).toBe(!destroyOnClose)

    dialog.dialogRef.value?.open()
    await dialog.flush()
    expect(document.querySelector<HTMLInputElement>('[data-testid="draft"]')?.value)
      .toBe(destroyOnClose ? '初始输入' : '未保存的输入')
  })

  it('applies width and renders the default footer', async () => {
    const dialog = mountDialog({
      title: '编辑状态',
      modelValue: false,
      width: 720,
    })

    dialog.dialogRef.value?.open()
    await dialog.flush()

    const dialogElement = document.body.querySelector('.el-dialog') as HTMLElement | null
    expect(dialog.visible.value).toBe(true)
    expect(dialog.events.open).toHaveBeenCalledTimes(1)
    expect(dialogElement).not.toBeNull()
    expect(dialogElement?.getAttribute('style')).toContain('--el-dialog-width: 720px')
    expect(document.body.querySelector('[data-testid="dialog-title"]')?.textContent).toContain('编辑状态')
    expect(document.body.querySelector('[data-testid="dialog-body"]')?.textContent).toContain('ProDialog body')
    expect(document.body.querySelector('[data-testid="dialog-cancel"]')).not.toBeNull()
    expect(document.body.querySelector('[data-testid="dialog-confirm"]')).not.toBeNull()

    dialog.unmount()
  })

  it('keeps footer slots working while overriding the default footer', async () => {
    const dialog = mountDialog(
      {
        modelValue: true,
        title: '自定义 footer',
      },
      {
        footer: () => h('div', { class: 'custom-footer' }, 'Custom footer'),
      },
    )

    await dialog.flush()

    expect(document.body.querySelector('[data-testid="dialog-cancel"]')).toBeNull()
    expect(document.body.querySelector('[data-testid="dialog-confirm"]')).toBeNull()
    expect(document.body.querySelector('.custom-footer')).not.toBeNull()
    expect(document.body.querySelector('.custom-footer')?.textContent).toContain('Custom footer')

    dialog.unmount()
  })

  it('emits cancel only for explicit cancel actions', async () => {
    const dialog = mountDialog({
      modelValue: true,
      title: '取消语义',
      showClose: true,
      maskClosable: true,
      escClosable: true,
    })

    await dialog.flush()

    document.body.querySelector('[data-testid="dialog-cancel"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.dialogRef.value?.open()
    await dialog.flush()

    document.body.querySelector('[data-testid="dialog-close"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.dialogRef.value?.open()
    await dialog.flush()

    click(document.body.querySelector('.el-overlay-dialog'))
    await dialog.flush()

    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.dialogRef.value?.open()
    await dialog.flush()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await dialog.flush()

    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.unmount()
  })

  it('supports sync and async beforeClose interception', async () => {
    const syncBeforeClose = vi.fn().mockReturnValue(false)
    const syncDialog = mountDialog({
      modelValue: true,
      beforeClose: syncBeforeClose,
    })

    await syncDialog.flush()

    document.body.querySelector('[data-testid="dialog-cancel"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await syncDialog.flush()

    expect(syncBeforeClose).toHaveBeenCalledTimes(1)
    expect(syncDialog.visible.value).toBe(true)
    expect(syncDialog.events.cancel).not.toHaveBeenCalled()

    syncDialog.unmount()

    const asyncBeforeClose = vi.fn().mockResolvedValue(false)
    const asyncDialog = mountDialog({
      modelValue: true,
      beforeClose: asyncBeforeClose,
    })

    await asyncDialog.flush()

    document.body.querySelector('[data-testid="dialog-close"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await asyncDialog.flush()

    expect(asyncBeforeClose).toHaveBeenCalledTimes(1)
    expect(asyncDialog.visible.value).toBe(true)
    expect(asyncDialog.events.close).not.toHaveBeenCalled()

    asyncDialog.unmount()
  })

  it('still emits cancel when beforeClose closes through context.close()', async () => {
    const beforeClose = vi.fn().mockImplementation(async (_reason, context) => {
      context.close()
      return true
    })
    const dialog = mountDialog({
      modelValue: true,
      beforeClose,
    })

    await dialog.flush()

    document.body.querySelector('[data-testid="dialog-cancel"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(beforeClose).toHaveBeenCalledTimes(1)
    expect(dialog.events.cancel).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.unmount()
  })

  it('does not keep blocking the page when destroyOnClose is false', async () => {
    const dialog = mountDialog(
      {
        modelValue: true,
        title: '关闭后保留',
        destroyOnClose: false,
      },
      {},
      { withPageButton: true },
    )

    await dialog.flush()

    dialog.dialogRef.value?.close()
    await dialog.flush()

    const overlay = document.body.querySelector('.el-overlay') as HTMLElement | null
    expect(overlay).not.toBeNull()

    document.body.querySelector('[data-testid="page-button"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(dialog.pageClicks.value).toBe(1)
    expect(dialog.visible.value).toBe(false)

    dialog.unmount()
  })

  it('keeps confirm mode on the default footer, uses a compact default width, and closes after confirm', async () => {
    const dialog = mountDialog({
      modelValue: true,
      mode: 'confirm',
      title: '删除记录',
      confirmType: 'danger',
      confirmText: '删除',
    })

    await dialog.flush()

    const confirmButton = document.body.querySelector('[data-testid="dialog-confirm"]') as HTMLButtonElement | null
    const dialogElement = document.body.querySelector('.el-dialog') as HTMLElement | null
    expect(confirmButton).not.toBeNull()
    expect(confirmButton?.className).toContain('el-button--danger')
    expect(dialogElement?.getAttribute('style')).toContain('--el-dialog-width: 480px')

    confirmButton?.click()
    await dialog.flush()

    expect(dialog.events.confirm).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(false)

    dialog.unmount()
  })

  it('toggle(false) closes through the shared close pipeline', async () => {
    const dialog = mountDialog({
      modelValue: true,
    })

    await dialog.flush()

    dialog.dialogRef.value?.toggle(false)
    await dialog.flush()

    expect(dialog.visible.value).toBe(false)

    dialog.unmount()
  })

  it('keeps dialog open when closeOnConfirm is false', async () => {
    const dialog = mountDialog({
      modelValue: true,
      closeOnConfirm: false,
    })

    await dialog.flush()

    document.body.querySelector('[data-testid="dialog-confirm"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await dialog.flush()

    expect(dialog.events.confirm).toHaveBeenCalledTimes(1)
    expect(dialog.visible.value).toBe(true)

    dialog.unmount()
  })
})
