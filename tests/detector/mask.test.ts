import { expect, it } from 'vitest'
import { maskValue } from '../../src/client/detector/mask.ts'

it('masks by category', () => {
  expect(maskValue('phone', '13800138000')).toBe('138****8000')
  expect(maskValue('idcard', '11010519491231002X')).toBe('110***********002X')
  expect(maskValue('bankcard', '6222020200112233445')).toBe('6222***********3445')
  expect(maskValue('apikey', 'sk-abcdef1234567890')).toBe('sk-a…')
  expect(maskValue('secret', 'abcdefghijklmnop')).toBe('ab…op')
})
