/** 表单值仅复制普通对象、数组和日期，保留 undefined 等原始值。 */
export function cloneFormValue<T>(value: T): T {
  if (value instanceof Date)
    return new Date(value.getTime()) as T
  if (Array.isArray(value))
    return value.map(item => cloneFormValue(item)) as T
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        cloneFormValue(item),
      ]),
    ) as T
  }
  return value
}

export function equalFormValues(left: unknown, right: unknown): boolean {
  if (Object.is(left, right))
    return true
  if (left instanceof Date || right instanceof Date)
    return left instanceof Date && right instanceof Date && Object.is(left.getTime(), right.getTime())
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object')
    return false
  if (Array.isArray(left) !== Array.isArray(right))
    return false
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((value, index) => equalFormValues(value, right[index]))
  }
  if (Object.getPrototypeOf(left) !== Object.prototype || Object.getPrototypeOf(right) !== Object.prototype)
    return false
  const leftEntries = Object.entries(left)
  const rightRecord = right as Record<string, unknown>
  return leftEntries.length === Object.keys(right).length && leftEntries.every(
    ([key, value]) => Object.hasOwn(right, key) && equalFormValues(value, rightRecord[key]),
  )
}
