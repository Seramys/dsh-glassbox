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

const CN_ID_AREA_CODES = new Set([
  '11', '12', '13', '14', '15',
  '21', '22', '23',
  '31', '32', '33', '34', '35', '36', '37',
  '41', '42', '43', '44', '45', '46',
  '50', '51', '52', '53', '54',
  '61', '62', '63', '64', '65',
  '71',
  '81', '82',
  '91',
])

export function cnIdAreaOk(value: string): boolean {
  return CN_ID_AREA_CODES.has(value.slice(0, 2))
}
