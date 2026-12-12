import type { Category } from './types.ts'

function starMask(value: string, head: number, tail: number): string {
  const len = value.length
  if (head + tail >= len) {
    const keep = Math.min(head, len)
    return value.slice(0, keep) + '*'.repeat(len - keep)
  }
  return value.slice(0, head) + '*'.repeat(len - head - tail) + value.slice(len - tail)
}

function headEllipsisTail(value: string, head: number, tail: number): string {
  if (value.length <= head + tail) return value.slice(0, head) + '…'
  return value.slice(0, head) + '…' + value.slice(-tail)
}

export function maskValue(category: Category, value: string): string {
  switch (category) {
    case 'phone':
    case 'idcard':
    case 'identity':
      return starMask(value, 3, 4)
    case 'bankcard':
      return starMask(value, 4, 4)
    case 'crypto':
      return headEllipsisTail(value, 4, 4)
    case 'email':
      return emailMask(value)
    case 'network':
      return headEllipsisTail(value, 4, 2)
    case 'apikey':
      return value.slice(0, 4) + '…'
    case 'secret':
    case 'pem':
    case 'dsn':
    case 'suspicious':
    case 'dictionary':
      return headEllipsisTail(value, 2, 2)
  }
}

/** Keeps the first two local chars and the domain's TLD shape, hides the rest. */
function emailMask(value: string): string {
  const at = value.lastIndexOf('@')
  if (at <= 0) return headEllipsisTail(value, 2, 2)
  const local = value.slice(0, at)
  const domain = value.slice(at)
  return local.slice(0, 2) + '***' + domain
}
