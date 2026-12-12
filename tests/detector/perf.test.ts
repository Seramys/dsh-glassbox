import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import type { Category, DetectOptions } from '../../src/client/detector/types.ts'

/**
 * Deterministic performance gate for the local detector.
 *
 * The scans are pure CPU work (no timers, no I/O), so `performance.now()` is a
 * fair measure. We warm up once to let JIT settle, then take the best of three
 * runs to reduce noise. The bounds are deliberately loose so the gate is
 * CI-safe on slow shared machines; the actual numbers are logged.
 *
 * Two shapes are measured separately because they stress different things:
 * ordinary prose (all rules, keyword gate doing its job) and pathological
 * blobs (one unbroken 512KB run, where regex backtracking used to cost
 * seconds before the scan view blanked long runs).
 */

const ALL_CATEGORIES: Record<Category, boolean> = {
  phone: true,
  idcard: true,
  bankcard: true,
  crypto: true,
  dictionary: true,
  email: true,
  network: true,
  identity: true,
  apikey: true,
  secret: true,
  pem: true,
  dsn: true,
  suspicious: true,
}

const OPTIONS: DetectOptions = { categories: ALL_CATEGORIES, highEntropy: 'hint' }

/** A line with one phone plus assorted prose; repeated to build large drafts. */
const BLOCK = '用户来电 13800138000，订单号 202406010001，请尽快回电确认后处理。\n'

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

it('scans 100KB under 250ms and 1MB under 1200ms (CI-safe bounds; log actual)', () => {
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
      `(bound 250ms); 1MB (${LARGE_CHARS} chars): ${largeMs.toFixed(2)}ms (bound 1200ms)`,
  )

  expect(smallMs).toBeLessThan(250)
  expect(largeMs).toBeLessThan(1200)
})

it('stays under 200ms on a 512KB unbroken run (backtracking guard)', () => {
  // A single 512KB token is what used to take ~9s: gitleaks' context windows
  // backtrack quadratically across it. The scan view blanks long runs.
  //
  // The bound is best-of-three because a full `npm test` run keeps other
  // suites' work on the same cores; a single cold scan under load is not a
  // measurement of this code. The guard being tested is a 100x regression,
  // so a 200ms ceiling still catches it with three runs.
  const blob = 'x'.repeat(512 * KB)
  const digits = '1234567890'.repeat((512 * KB) / 10)
  const base64 = 'QUJD'.repeat((512 * KB) / 4)
  for (const text of [blob, digits, base64]) {
    scanDraft(text, OPTIONS) // warm
    let best = Number.POSITIVE_INFINITY
    for (let i = 0; i < 3; i += 1) {
      const start = performance.now()
      scanDraft(text, OPTIONS)
      best = Math.min(best, performance.now() - start)
    }
    console.info(`[perf] 512KB unbroken run: ${best.toFixed(2)}ms (bound 200ms)`)
    expect(best).toBeLessThan(200)
  }
})

it('still finds a real secret next to a 512KB blob', () => {
  // Blanking must not swallow real hits: the phone number sits in normal text
  // after the blob, so its offsets are preserved.
  const text = 'x'.repeat(512 * KB) + ' 电话 13800138000'
  const hits = scanDraft(text, OPTIONS)
  expect(hits.some((hit) => hit.ruleId === 'phone.cn' && hit.value === '13800138000')).toBe(true)
  const hit = hits.find((h) => h.ruleId === 'phone.cn')!
  expect(text.slice(hit.start, hit.end)).toBe('13800138000')
})
