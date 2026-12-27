import type { ValidationErrorData } from '@/types/api'

const EMAIL_LOCAL_PATTERN = /^[\w.+%-]+$/
const EMAIL_DOMAIN_LABEL_PATTERN = /^[\w-]+$/
const EMAIL_TLD_PATTERN = /^[a-z]{2,}$/i

export function isValidCustomerEmail(value: unknown): boolean {
  if (typeof value !== 'string' || value.length === 0 || value.length > 100)
    return false
  const parts = value.split('@')
  if (parts.length !== 2)
    return false
  const [local, domain] = parts
  if (local.length > 64 || !EMAIL_LOCAL_PATTERN.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..'))
    return false
  const labels = domain.split('.')
  if (labels.length < 2 || !EMAIL_TLD_PATTERN.test(labels.at(-1)!))
    return false
  return labels.every(label =>
    label.length > 0 && label.length <= 63 && !label.startsWith('-') && !label.endsWith('-') && EMAIL_DOMAIN_LABEL_PATTERN.test(label),
  )
}

export function mapCustomerValidation(details: ValidationErrorData | undefined, visibleFields: string[]) {
  const fields: Record<string, string[]> = Object.create(null)
  const summary: string[] = []
  const visible = new Set(visibleFields)
  for (const error of details?.errors ?? []) {
    if (error.source === 'FIELD' && visible.has(error.path)) {
      fields[error.path] ??= []
      fields[error.path]!.push(error.message)
    }
    else {
      summary.push(error.message)
    }
  }
  if (details?.truncated)
    summary.push('校验错误较多，仅展示部分，请检查其余输入')
  return { fields, summary }
}
