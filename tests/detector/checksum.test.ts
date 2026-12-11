import { expect, it } from 'vitest'
import { cnIdBirthDateOk, cnIdAreaOk, cnIdChecksumOk, luhnValid } from '../../src/client/detector/checksum.ts'

it('luhn', () => {
  expect(luhnValid('4111111111111111')).toBe(true)
  expect(luhnValid('4111111111111112')).toBe(false)
})
it('cn id checksum + birth + area', () => {
  expect(cnIdChecksumOk('11010519491231002X')).toBe(true)
  expect(cnIdChecksumOk('110105194912310021')).toBe(false)
  expect(cnIdBirthDateOk('11010519491231002X')).toBe(true)
  expect(cnIdBirthDateOk('11010519491331002X')).toBe(false)
  expect(cnIdAreaOk('11010519491231002X')).toBe(true)
  expect(cnIdAreaOk('99010519491231002X')).toBe(false)
})
