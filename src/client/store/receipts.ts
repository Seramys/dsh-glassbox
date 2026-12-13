/**
 * Session receipts: what one redaction action actually did, in masked form.
 *
 * A receipt answers "what did the model see?" — the masked before-value and
 * the placeholder it became. Receipts live in memory only, grouped by the
 * session they happened in, and are capped: they are a working tool, not an
 * audit log (the records store is the durable one, and it holds masks only).
 */
import type { Category } from '../detector/types.ts'

/** One redacted item inside a receipt: masked before → placeholder after. */
export interface ReceiptItem {
  readonly category: Category
  /** The masked preview of the original value (`138****8000`). */
  readonly masked: string
  /** The placeholder the model actually received (`【手机号】`). */
  readonly placeholder: string
  /** The human-readable rule name, when available. */
  readonly label?: string
}

/** One redaction action: an atomic batch of items with its timestamp. */
export interface Receipt {
  readonly id: string
  readonly at: number
  readonly items: readonly ReceiptItem[]
  /**
   * Fingerprint of the redacted draft this action produced.
   *
   * Not currently used for matching (a redacted draft has no sensitive text,
   * so no seam observation can correspond to it); it is recorded so a receipt
   * and a record can be proven to describe the same action.
   */
  readonly fingerprint?: string
}

/** Upper bound per session; the oldest receipt is dropped first. */
export const RECEIPTS_MAX = 50

/**
 * In-memory receipts for the current page lifetime. No storage: closing the
 * window forgets them, which is the right retention for a UI affordance.
 */
export function createReceiptStore() {
  const bySession = new Map<string, Receipt[]>()
  let seq = 0

  return {
    /** Adds one receipt; returns it. Capping drops the oldest in that session. */
    append(
      sessionId: string,
      items: readonly ReceiptItem[],
      fingerprint?: string,
    ): Receipt | null {
      if (items.length === 0) return null
      seq += 1
      const receipt: Receipt = {
        id: `r${seq}`,
        at: Date.now(),
        items: [...items],
        ...(fingerprint !== undefined ? { fingerprint } : {}),
      }
      const list = bySession.get(sessionId) ?? []
      list.push(receipt)
      if (list.length > RECEIPTS_MAX) list.splice(0, list.length - RECEIPTS_MAX)
      bySession.set(sessionId, list)
      return receipt
    },
    list(sessionId: string): readonly Receipt[] {
      return bySession.get(sessionId) ?? []
    },
    /** Receipts that have not been used yet (the privacy view consumes all). */
    count(sessionId: string): number {
      return (bySession.get(sessionId) ?? []).length
    },
  }
}

export type ReceiptStore = ReturnType<typeof createReceiptStore>
