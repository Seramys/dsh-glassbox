import { expect, it } from 'vitest'
import {
  createDictionaryStore,
  DICTIONARY_KEY,
  DICTIONARY_MAX,
} from '../../src/client/store/dictionary.ts'

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem'> & { map: Map<string, string> } {
  const map = new Map<string, string>()
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) }
}

it('adds, persists and reloads entries', () => {
  const storage = memoryStorage()
  const store = createDictionaryStore(storage)
  expect(store.add({ value: 'glassbox 项目', category: 'identity', note: '公司名' })).toBe(true)
  expect(store.get()).toEqual([
    { value: 'glassbox 项目', category: 'identity', note: '公司名' },
  ])
  // Persisted under the right key and survives a reload.
  expect(storage.map.has(DICTIONARY_KEY)).toBe(true)
  const reloaded = createDictionaryStore(storage)
  expect(reloaded.get()).toHaveLength(1)
})

it('rejects duplicates case-insensitively and trims the value', () => {
  const store = createDictionaryStore(null)
  expect(store.add({ value: 'GlassBox', category: 'dictionary' })).toBe(true)
  expect(store.add({ value: '  glassbox  ', category: 'dictionary' })).toBe(false)
  expect(store.get()).toHaveLength(1)
})

it('skips entries with an unknown category', () => {
  const store = createDictionaryStore(null)
  expect(
    store.add({ value: 'ok', category: 'not-a-category' as never }),
  ).toBe(true)
  expect(store.get()[0]!.category).toBe('dictionary')
})

it('caps the dictionary and keeps the newest entries', () => {
  const store = createDictionaryStore(null)
  for (let i = 0; i < DICTIONARY_MAX + 10; i += 1) {
    store.add({ value: `term-${i}`, category: 'dictionary' })
  }
  expect(store.get().length).toBe(DICTIONARY_MAX)
  expect(store.get()[0]!.value).toBe('term-10')
})

it('removes and clears', () => {
  const store = createDictionaryStore(null)
  store.add({ value: 'term-a', category: 'dictionary' })
  store.add({ value: 'term-b', category: 'dictionary' })
  store.remove('term-a')
  expect(store.get().map((entry) => entry.value)).toEqual(['term-b'])
  store.clear()
  expect(store.get()).toEqual([])
})

it('import replaces the whole dictionary and sanitizes the payload', () => {
  const store = createDictionaryStore(null)
  store.add({ value: 'old', category: 'dictionary' })
  const imported = store.import([
    { value: 'new-1', category: 'identity' },
    { value: 'new-2', category: 'dictionary', note: '代号' },
    { value: '', category: 'dictionary' },
    { value: 'bad-category', category: 'who-knows' },
    'not an object',
  ])
  expect(imported).toBe(2)
  expect(store.get()).toEqual([
    { value: 'new-1', category: 'identity' },
    { value: 'new-2', category: 'dictionary', note: '代号' },
  ])
})

it('survives malformed stored JSON', () => {
  const storage = memoryStorage()
  storage.map.set(DICTIONARY_KEY, '{oops')
  expect(createDictionaryStore(storage).get()).toEqual([])
})
