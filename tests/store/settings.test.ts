import { expect, it } from 'vitest'
import { createSettingsStore, DEFAULT_SETTINGS } from '../../src/client/store/settings.ts'

it('loads defaults, persists patches, survives bad JSON', () => {
  const mem = new Map<string, string>()
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
  const store = createSettingsStore(storage as never)
  expect(store.get()).toEqual(DEFAULT_SETTINGS)
  store.set({ style: 'mask' })
  expect(createSettingsStore(storage as never).get().style).toBe('mask')
  mem.set('dshgb.settings.v1', '{oops')
  expect(createSettingsStore(storage as never).get()).toEqual(DEFAULT_SETTINGS)
})
