import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import type { Category, DetectOptions } from '../../src/client/detector/types.ts'

/**
 * Deterministic performance gate for the local detector.
 *
 * The scans are pure CPU work (no timers, no I/O), so `performance.now()` is a
 * fair measure. We warm up once to let JIT settle, then take the best of three
 * runs to reduce noise. The bounds (150ms / 800ms) are deliberately loose so
 * the gate is CI-safe on slow shared machines; the actual numbers are logged.
 */

const ALL_CATEGORIES: Record<Category, boolean> = {
  phone: true,
  idcard: true,
  bankcard: true,
  apikey: true,
  secret: true,
  pem: true,
  dsn: true,
  suspicious: true,
}

const OPTIONS: DetectOptions = { categories: ALL_CATEGORIES, highEntropy: 'hint' }

/** A line with one phone plus assorted prose; repeated to build large drafts. */
const BLOCK = '用户来电 13800138001，订单号 202406010001，请尽快回电确认后处理。\n'

/** Deterministic text of exactly `chars` UTF-16 code units. */
function makeText(chars: number): string {
  const repeats = Math.ceil(chars / BLOCK.length)
  return BLOCK.repeat(repeats).slice(0, chars)
}

/** Best-of-three wall-clock milliseconds for a single full scan. */
function bestOfThree(text: string): number {
  let best = Number.POSITIVE_INFINITY
  for (let i = 0; i < 3; i += 1) {
    const start = performance.now()
    scanDraft(text, OPTIONS)
    const elapsed = performance.now() - start
    if (elapsed < best) best = elapsed
  }
  return best
}

const KB = 1024
const SMALL_CHARS = 100 * KB
const LARGE_CHARS = 1024 * KB

const smallText = makeText(SMALL_CHARS)
const largeText = makeText(LARGE_CHARS)

it('scans 100KB under 150ms and 1MB under 800ms (CI-safe bounds; log actual)', () => {
  // Sanity: we really built the intended sizes and the detector actually fires.
  expect(smallText.length).toBe(SMALL_CHARS)
  expect(largeText.length).toBe(LARGE_CHARS)
  expect(scanDraft(smallText, OPTIONS).length).toBeGreaterThan(0)

  // Warm up once so JIT compilation is not attributed to the measurement.
  scanDraft(smallText, OPTIONS)
  scanDraft(largeText, OPTIONS)

  const smallMs = bestOfThree(smallText)
  const largeMs = bestOfThree(largeText)

  console.info(
    `[perf] scanDraft 100KB (${SMALL_CHARS} chars): ${smallMs.toFixed(2)}ms ` +
      `(bound 150ms); 1MB (${LARGE_CHARS} chars): ${largeMs.toFixed(2)}ms (bound 800ms)`,
  )

  expect(smallMs).toBeLessThan(150)
  expect(largeMs).toBeLessThan(800)
})
