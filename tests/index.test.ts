import { expect, it, vi } from 'vitest'
import { apply } from '../src/index.ts'

it('host entry registers one disposable no-op effect', () => {
  const disposers: Array<() => void> = []
  const ctx = {
    effect: vi.fn((fn: () => (() => void) | void) => {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    }),
  }
  apply(ctx as never)
  expect(ctx.effect).toHaveBeenCalledTimes(1)
  expect(disposers).toHaveLength(1)
  expect(() => disposers[0]!()).not.toThrow()
})
