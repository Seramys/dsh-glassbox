import { CN_PROVINCE_CODES } from './rules/data.ts'

const CN_ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
const CN_ID_CHECK = '10X98765432'

export function luhnValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false
  let sum = 0
  let doubled = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48
    if (doubled) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    doubled = !doubled
  }
  return sum % 10 === 0
}

export function cnIdChecksumChar(digits17: string): string {
  let sum = 0
  for (const [i, w] of CN_ID_WEIGHTS.entries()) {
    sum += Number(digits17.charAt(i)) * w
  }
  return CN_ID_CHECK.charAt(sum % 11)
}

export function cnIdChecksumOk(value: string): boolean {
  if (!/^\d{17}[\dXx]$/.test(value)) return false
  return cnIdChecksumChar(value.slice(0, 17)) === value.charAt(17).toUpperCase()
}

export function cnIdBirthDateOk(value: string, now: Date = new Date()): boolean {
  const s = value.slice(6, 14)
  if (!/^\d{8}$/.test(s)) return false
  const year = Number(s.slice(0, 4))
  const month = Number(s.slice(4, 6))
  const day = Number(s.slice(6, 8))
  if (year < 1900) return false
  if (month < 1 || month > 12) return false
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return false
  return date.getTime() <= now.getTime()
}

const CN_ID_AREA_CODES = CN_PROVINCE_CODES

export function cnIdAreaOk(value: string): boolean {
  return CN_ID_AREA_CODES.has(value.slice(0, 2))
}

/**
 * 15-digit legacy ID cards carry a two-digit year (`YYMMDD` in positions 6–11).
 * The century is inferred the way the standard does: 19xx for cards issued
 * before the 18-digit switch, so a `YY` of 00–30 reads as 20xx only when that
 * date is not in the future.
 * @param value - the 15-digit candidate.
 * @param now - reference date for the future check.
 * @returns whether the embedded birth date is real and not in the future.
 */
export function cnOldIdBirthDateOk(value: string, now: Date = new Date()): boolean {
  if (!/^\d{15}$/.test(value)) return false
  const yy = Number(value.slice(6, 8))
  const month = Number(value.slice(8, 10))
  const day = Number(value.slice(10, 12))
  if (month < 1 || month > 12) return false
  const candidates = [1900 + yy, 2000 + yy]
  for (const year of candidates) {
    const date = new Date(year, month - 1, day)
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) continue
    if (date.getTime() <= now.getTime()) return true
  }
  return false
}

/**
 * Hong Kong ID: one or two letters, six digits, and a check digit that may be
 * wrapped in parentheses. Weights 9..2 over the letter values and digits.
 * @param value - candidate such as `A123456(3)` or `AB987654(1)`.
 * @returns whether the check digit matches.
 */
export function hkIdChecksumOk(value: string): boolean {
  const match = /^([A-Z]{1,2})(\d{6})\(?(\d|A)\)?$/i.exec(value.trim())
  if (match === null) return false
  const letters = match[1]!.toUpperCase()
  const digits = match[2]!
  const check = match[3]!.toUpperCase()
  let sum = 0
  let weight = 9
  for (const ch of letters) {
    sum += (ch.charCodeAt(0) - 55) * weight
    weight -= 1
  }
  for (const ch of digits) {
    sum += Number(ch) * weight
    weight -= 1
  }
  const remainder = sum % 11
  const expected = remainder === 0 ? '0' : remainder === 1 ? 'A' : String(11 - remainder)
  return check === expected
}

/**
 * Taiwan ID: one letter, a sex digit (1 or 2), eight digits. The letter maps to
 * a two-digit code and the whole thing is checked modulo 10.
 * @param value - candidate such as `A123456789`.
 * @returns whether the check digit matches.
 */
export function twIdChecksumOk(value: string): boolean {
  const match = /^([A-Z])([12])(\d{8})$/i.exec(value.trim())
  if (match === null) return false
  const letters = 'ABCDEFGHJKLMNPQRSTUVXYWZIO'
  const index = letters.indexOf(match[1]!.toUpperCase())
  if (index < 0) return false
  const code = index + 10
  let sum = Math.floor(code / 10) + (code % 10) * 9
  const rest = match[2]! + match[3]!
  for (let i = 0; i < 9; i += 1) sum += Number(rest.charAt(i)) * (8 - i)
  return (sum + Number(rest.charAt(8))) % 10 === 0
}

/** GB 32100-2015 charset (no I, O, Z, S, V). */
const USCC_CHARSET = '0123456789ABCDEFGHJKLMNPQRTUWXY'
const USCC_WEIGHTS = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28]

/**
 * Unified social credit code (统一社会信用代码): 18 chars, GB 32100-2015
 * checksum. Department codes are not verified — the checksum alone already
 * makes a random 18-char token a 1-in-31 coincidence.
 * @param value - candidate such as `91350100M000100Y43`.
 * @returns whether the check character matches.
 */
export function usccChecksumOk(value: string): boolean {
  if (!/^[0-9A-HJ-NP-RT-Y]{18}$/i.test(value)) return false
  const chars = value.toUpperCase()
  let sum = 0
  for (let i = 0; i < 17; i += 1) {
    const index = USCC_CHARSET.indexOf(chars.charAt(i))
    if (index < 0) return false
    sum += index * USCC_WEIGHTS[i]!
  }
  const expected = USCC_CHARSET.charAt((31 - (sum % 31)) % 31)
  return chars.charAt(17) === expected
}
