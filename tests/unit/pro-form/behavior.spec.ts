// @vitest-environment jsdom

import type { Slots } from 'vue'
import type { FormFieldSchema, ProFormContext, ProFormExpose, ValidationRuleValidator } from '@/types/pro-form'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { registerDefaultFieldComponents } from '@/components/pro-form/form-registry'
import ProForm from '@/components/pro-form/ProForm.vue'

const cleanups: (() => void)[] = []

afterEach(() => cleanups.splice(0).forEach(cleanup => cleanup()))

function field(key = 'value', component = 'Input'): FormFieldSchema {
  return {
    meta: {
      field: key,
      label: key,
      valueType: 'string',
      required: false,
    },
    ui: {
      component,
      props: { 'aria-label': key },
    },
  }
}

function setReadonly(schema: FormFieldSchema, source: 'ui' | 'runtime', value: boolean) {
  if (source === 'ui')
    schema.ui.readonly = value
  else schema.runtime = { ...schema.runtime, readonly: value }
}

async function flush() {
  for (let index = 0; index < 10; index++)
    await nextTick()
}

function mountForm(schema: FormFieldSchema[], initial: Record<string, unknown>, slots?: Slots) {
  registerDefaultFieldComponents()
  const model = ref(initial)
  const fields = ref(schema)
  const formRef = ref<ProFormExpose | null>(null)
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp({
    setup: () => () => h(ProForm, {
      'ref': formRef,
      'schema': fields.value,
      'modelValue': model.value,
      'onUpdate:modelValue': (value: Record<string, unknown>) => { model.value = value },
    }, slots),
  })
  app.mount(container)
  cleanups.push(() => {
    app.unmount()
    container.remove()
  })
  return { model, fields, formRef, container }
}

describe('proForm behavior', () => {
  it.each(['promise', 'callback'])('waits for a later failing %s rule after an earlier passing rule', async (kind) => {
    let finishSecond!: (valid: boolean) => void
    const validator: ValidationRuleValidator = kind === 'promise'
      ? () => new Promise<boolean>((resolve) => { finishSecond = resolve })
      : (_value: unknown, _values: Record<string, unknown>, _context: ProFormContext, done: (valid: boolean) => void) => {
          finishSecond = done
        }
    const second = vi.fn(validator)
    const schema = field()
    schema.runtime = {
      validation: {
        rules: [
          {
            message: '第一条通过',
            validator: () => true,
          },
          { message: '第二条失败', validator: second },
        ],
      },
    }
    const form = mountForm([schema], { value: 'present' })
    await flush()

    const onComplete = vi.fn()
    const validation = form.formRef.value!.validateField('value').then(onComplete, onComplete)
    await flush()
    expect(second).toHaveBeenCalledTimes(1)
    expect(onComplete).not.toHaveBeenCalled()

    finishSecond(false)
    await validation
    expect(onComplete).toHaveBeenCalledWith({
      value: [
        expect.objectContaining({ message: '第二条失败' }),
      ],
    })
  })

  it.each(['ui', 'runtime'] as const)('enforces %s readonly for controls without a readonly prop', async (source) => {
    const schemas = [
      'Select',
      'Switch',
      'Checkbox',
      'CheckboxGroup',
    ].map((component) => {
      const schema = field(component, component)
      schema.ui.props = {
        ...schema.ui.props,
        options: ['a'],
        disabled: false,
      }
      setReadonly(schema, source, true)
      return schema
    })
    const initial = {
      Select: 'a',
      Switch: false,
      Checkbox: false,
      CheckboxGroup: [],
    }
    const form = mountForm(schemas, initial)
    await flush()

    for (const input of form.container.querySelectorAll('input'))
      expect(input.disabled).toBe(true)
    expect(form.container.querySelector('.el-select__wrapper')?.classList.contains('is-disabled')).toBe(true)
    form.container.querySelector<HTMLElement>('[role="switch"]')!.click()
    form.container.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click()
    await flush()
    expect(form.model.value).toEqual(initial)

    for (const schema of form.fields.value)
      schema[source]!.readonly = false
    await flush()
    expect([
      ...form.container.querySelectorAll('input'),
    ].every(input => !input.disabled)).toBe(true)
    form.container.querySelector<HTMLElement>('[role="switch"]')!.click()
    await flush()
    expect(form.model.value.Switch).toBe(true)
  })

  it.each(['ui', 'runtime'] as const)('preserves custom renderer %s readonly context and guards its update callback', async (source) => {
    const schema = field()
    setReadonly(schema, source, true)
    const form = mountForm([schema], { value: 'initial' }, {
      'custom-render': context => [
        h('button', {
          'data-disabled': String(context.disabled),
          'data-readonly': String(context.readonly),
          'onClick': () => context.onUpdate('changed'),
        }, '修改'),
      ],
    })
    await flush()
    const button = form.container.querySelector('button')!
    expect(button.dataset).toMatchObject({ disabled: 'false', readonly: 'true' })
    button.click()
    await flush()
    expect(form.model.value.value).toBe('initial')

    form.fields.value[0]![source]!.readonly = false
    await flush()
    button.click()
    await flush()
    expect(form.model.value.value).toBe('changed')

    form.model.value.value = 'before-disabled'
    form.fields.value[0]!.runtime = { disabled: true }
    await flush()
    button.click()
    await flush()
    expect(form.model.value.value).toBe('before-disabled')
    expect(button.dataset.disabled).toBe('true')
  })

  it('uses native readonly for input controls while keeping them enabled', async () => {
    const schemas = ['Input', 'InputNumber', 'DatePicker'].map((component) => {
      const schema = field(component, component)
      schema.ui.readonly = true
      schema.ui.props = { ...schema.ui.props, readonly: false }
      return schema
    })
    const form = mountForm(schemas, { Input: 'text', InputNumber: 1, DatePicker: '2026-01-01' })
    await flush()
    const inputs = [
      ...form.container.querySelectorAll('input'),
    ]
    expect(inputs).toHaveLength(3)
    for (const input of inputs) {
      expect(input.readOnly).toBe(true)
      expect(input.disabled).toBe(false)
    }
  })

  it.each([
    'replace-model',
    'replace-field',
    'replace-file',
    'nested-object',
    'nested-array',
    'remove-field',
  ])(
    'revalidates dependencies after %s while ignoring unrelated fields and opted-out rules',
    async (operation) => {
      const validator = vi.fn(() => true)
      const skippedValidator = vi.fn(() => true)
      const dependent = field('dependent')
      dependent.runtime = {
        dependencies: ['source.value'],
        validation: {
          rules: [
            { message: '依赖校验', validator },
          ],
        },
      }
      const skipped = field('skipped')
      skipped.runtime = {
        dependencies: ['source.value'],
        validation: {
          revalidateOnDependencyChange: false,
          rules: [
            { message: '跳过校验', validator: skippedValidator },
          ],
        },
      }
      const form = mountForm([
        field('source.value', 'Tag'),
        dependent,
        skipped,
      ], {
        'source.value': operation === 'replace-file'
          ? new File(['same contents'], 'source.txt')
          : {
              nested: { count: 1 },
              tags: ['a'],
            },
        'dependent': 'present',
        'skipped': 'present',
        'unrelated': 'initial',
      })
      await flush()
      expect(validator).not.toHaveBeenCalled()

      const source = form.model.value['source.value'] as { nested: { count: number }, tags: string[] }
      if (operation === 'replace-file') {
        form.model.value['source.value'] = new File(['same contents'], 'source.txt')
      }
      else if (operation === 'replace-model') {
        form.model.value = { ...form.model.value, 'source.value': 'changed' }
      }
      else if (operation === 'replace-field') {
        form.model.value['source.value'] = 'changed'
      }
      else if (operation === 'nested-object') {
        source.nested.count++
      }
      else if (operation === 'nested-array') {
        source.tags.push('b')
      }
      else {
        delete form.model.value['source.value']
      }
      await flush()
      expect(validator).toHaveBeenCalledTimes(1)
      expect(skippedValidator).not.toHaveBeenCalled()

      form.model.value.unrelated = 'changed'
      await flush()
      expect(validator).toHaveBeenCalledTimes(1)
    },
  )

  it('clears dependency validation on reset and resumes it for later changes', async () => {
    const validator = vi.fn(() => false)
    const dependent = field('dependent')
    dependent.runtime = {
      dependencies: ['source'],
      validation: {
        rules: [
          { message: '依赖无效', validator },
        ],
      },
    }
    const form = mountForm([
      field('source'),
      dependent,
    ], { source: 'initial', dependent: 'present' })
    await flush()
    form.model.value.source = 'changed'
    await vi.waitFor(() => expect(form.container.textContent).toContain('依赖无效'))
    expect(validator).toHaveBeenCalledTimes(1)

    form.formRef.value!.resetFields()
    await vi.waitFor(() => expect(form.container.textContent).not.toContain('依赖无效'))
    expect(form.model.value.source).toBe('initial')
    expect(validator).toHaveBeenCalledTimes(1)

    form.model.value.source = 'changed again'
    await flush()
    expect(validator).toHaveBeenCalledTimes(2)
  })

  it('restores independent initial arrays, objects, dates and schema defaults on every reset', async () => {
    const defaults = field('defaults', 'Tag')
    defaults.meta.defaultValue = ['seed']
    const original = {
      list: ['first'],
      profile: {
        nested: { name: 'Ada' },
        choices: [1],
      },
      date: new Date('2026-01-01T00:00:00Z'),
      explicit: undefined,
    }
    const expected = {
      ...original,
      list: ['first'],
      profile: {
        nested: { name: 'Ada' },
        choices: [1],
      },
      date: new Date('2026-01-01T00:00:00Z'),
      defaults: ['seed'],
    }
    const form = mountForm([
      ...Object.keys(original).map(key => field(key, 'Tag')),
      defaults,
    ], original)
    await flush()
    const mutate = () => {
      ;(form.model.value.list as string[]).push('second')
      const profile = form.model.value.profile as typeof original.profile
      profile.nested.name = 'Grace'
      profile.choices.push(2)
      ;(form.model.value.date as Date).setUTCFullYear(2030)
      ;(form.model.value.defaults as string[]).push('later')
    }

    mutate()
    await flush()
    form.formRef.value!.resetFields()
    await flush()
    expect(form.model.value).toEqual(expected)
    expect(form.model.value).toHaveProperty('explicit', undefined)

    mutate()
    await flush()
    form.formRef.value!.resetFields()
    await flush()
    expect(form.model.value).toEqual(expected)
  })
})
