import { describe, expect, it } from 'vitest'
import { isValidCustomerEmail, mapCustomerValidation } from '@/pages/customer/validation'

describe('customer validation mapping', () => {
  it('maps only visible exact FIELD keys and preserves order, keeping other details in summary', () => {
    const detail = (source: string, path: string, message: string) => ({
      source,
      path,
      message,
      parameterIndex: 0,
      constraint: 'Validation',
    })
    expect(mapCustomerValidation({
      errors: [
        detail('FIELD', 'email', 'first'),
        detail('FIELD', 'email', 'second'),
        detail('OBJECT', '$', 'empty'),
        detail('FIELD', 'hidden', 'hidden error'),
        detail('FIELD', '__proto__', 'bad path'),
        detail('OTHER', 'email', 'unknown'),
      ],
      totalCount: 9,
      truncated: true,
    }, ['email'])).toEqual({
      fields: {
        email: ['first', 'second'],
      },
      summary: [
        'empty',
        'hidden error',
        'bad path',
        'unknown',
        '校验错误较多，仅展示部分，请检查其余输入',
      ],
    })
  })
  it('handles missing details without inventing fields', () => {
    expect(mapCustomerValidation(undefined, ['name'])).toEqual({ fields: {}, summary: [] })
  })
})

// 共享邮箱校验边界样本：单一契约来源为 midgard-backend-template/docs/design-docs/arch-api-contract.md#校验错误，
// 并与后端 CustomerHttpContractTest.java 保持逐项同步。
describe('customer email validation', () => {
  it.each([
    'one@example.com',
    'user.name+tag%1@sub-1.example.co',
    'a@b.com',
    `${'a'.repeat(50)}@${'d'.repeat(45)}.com`,
  ])('accepts valid email %s', (email) => {
    expect(isValidCustomerEmail(email)).toBe(true)
  })

  it.each([
    'a@b.c',
    'a@b.123',
    'a@b..com',
    'user!@example.com',
    '.a@example.com',
    'a.@example.com',
    'a..b@example.com',
    'a@-b.com',
    'a@b-.com',
    `${'a'.repeat(65)}@example.com`,
    `${'a'.repeat(50)}@${'d'.repeat(46)}.com`,
    '',
    null,
    undefined,
  ])('rejects invalid email %j', (email) => {
    expect(isValidCustomerEmail(email)).toBe(false)
  })
})
