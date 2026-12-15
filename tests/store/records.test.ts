import { expect, it } from 'vitest'
import type { RedactionItemRecord } from '../../src/client/store/records.ts'
import { createRecordStore, hashSessionId, RECORDS_KEY } from '../../src/client/store/records.ts'

it('appends, lists per session hash and prunes', () => {
  const mem = new Map<string, string>()
  const store = createRecordStore({ getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } as never, { now: () => 1, id: () => 'r1' })
  const rec = store.append({ session: hashSessionId('s1'), via: 'replace', items: [{ category: 'phone', ruleId: 'phone.cn', count: 2, previews: ['138****8000'], placeholder: '【手机号1】' }] })
  expect(rec).toMatchObject({ id: 'r1', at: 1 })
  expect(store.list(hashSessionId('s1'))).toHaveLength(1)
  store.markUndone('r1')
  expect(store.list(hashSessionId('s1'))[0]!.undone).toBe(true)
})

it('persists only the schema fields (no raw value field)', () => {
  const mem = new Map<string, string>()
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
  const store = createRecordStore(storage as never)
  const leaky: RedactionItemRecord & { value: string } = {
    category: 'phone',
    ruleId: 'phone.cn',
    count: 2,
    previews: ['138****8000'],
    placeholder: '【手机号1】',
    value: '13800008000',
  }
  store.append({ session: hashSessionId('s1'), via: 'replace', items: [leaky] })
  expect([...mem.keys()]).toEqual([RECORDS_KEY])
  const persisted = JSON.parse(mem.get(RECORDS_KEY) ?? '[]') as Array<Record<string, unknown>>
  expect(persisted).toHaveLength(1)
  expect(Object.keys(persisted[0]!).sort()).toEqual(['at', 'id', 'items', 'session', 'via'])
  const items = persisted[0]!.items as Array<Record<string, unknown>>
  expect(items).toHaveLength(1)
  expect(Object.keys(items[0]!).sort()).toEqual(['category', 'count', 'placeholder', 'previews', 'ruleId'])
  expect(items[0]!.value).toBeUndefined()
  store.markUndone(String(persisted[0]!.id))
  const after = JSON.parse(mem.get(RECORDS_KEY) ?? '[]') as Array<Record<string, unknown>>
  expect(Object.keys(after[0]!).sort()).toEqual(['at', 'id', 'items', 'session', 'undone', 'via'])
  expect(after[0]!.undone).toBe(true)
})

it('hashes session ids with djb2 over UTF-16 code units, base36', () => {
  expect(hashSessionId('s1')).toBe('3hoi1')
  expect(hashSessionId('s2')).toBe('3hoi2')
  expect(hashSessionId('')).toBe('45h')
  expect(hashSessionId('会话-1')).toBe('1b6psai')
})

it('keeps the latest 200 records per session', () => {
  const mem = new Map<string, string>()
  let tick = 0
  const store = createRecordStore({ getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } as never, { now: () => tick, id: () => `r${++tick}` })
  for (let i = 0; i < 202; i++) store.append({ session: 'h1', via: 'replace', items: [] })
  const ids = store.list('h1').map((r) => r.id)
  expect(ids).toHaveLength(200)
  expect(ids[0]).toBe('r202')
  expect(ids[199]).toBe('r3')
  expect(ids).not.toContain('r1')
  expect(ids).not.toContain('r2')
  const persisted = JSON.parse(mem.get(RECORDS_KEY) ?? '[]') as unknown[]
  expect(persisted).toHaveLength(200)
})

it('keeps at most 30 sessions, evicting the stalest', () => {
  const mem = new Map<string, string>()
  let tick = 0
  const store = createRecordStore({ getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } as never, { now: () => tick, id: () => `r${++tick}` })
  for (let i = 1; i <= 31; i++) store.append({ session: `s${i}`, via: 'copy', items: [] })
  expect(store.list('s1')).toHaveLength(0)
  expect(store.list('s2')).toHaveLength(1)
  expect(store.list('s31')).toHaveLength(1)
  const persisted = JSON.parse(mem.get(RECORDS_KEY) ?? '[]') as Array<{ session: string }>
  expect(persisted).toHaveLength(30)
  expect(persisted.some((r) => r.session === 's1')).toBe(false)
})

it('works in memory when storage is null, newest first with append-order tiebreak', () => {
  let tick = 0
  const store = createRecordStore(null, { now: () => 100, id: () => `r${++tick}` })
  store.append({ session: 'h', via: 'replace', items: [] })
  store.append({ session: 'h', via: 'copy', items: [] })
  store.append({ session: 'h', via: 'replace', items: [] })
  expect(store.list('h').map((r) => r.id)).toEqual(['r3', 'r2', 'r1'])
  expect(store.list('other')).toHaveLength(0)
})

it('never throws when storage access fails', () => {
  const boom = {
    getItem: () => { throw new Error('unreadable') },
    setItem: () => { throw new Error('unwritable') },
  }
  const store = createRecordStore(boom as never, { now: () => 1, id: () => 'r1' })
  const rec = store.append({ session: 'h', via: 'replace', items: [] })
  expect(rec.id).toBe('r1')
  expect(store.list('h')).toHaveLength(1)
  expect(() => store.markUndone('r1')).not.toThrow()
  expect(store.list('h')[0]!.undone).toBe(true)
  expect(() => store.clear()).not.toThrow()
  expect(store.list('h')).toHaveLength(0)
})

it('clear removes records and the storage key', () => {
  const mem = new Map<string, string>()
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  }
  const store = createRecordStore(storage as never, { now: () => 1, id: () => 'r1' })
  store.append({ session: 'h', via: 'replace', items: [] })
  expect(mem.has(RECORDS_KEY)).toBe(true)
  store.clear()
  expect(store.list('h')).toHaveLength(0)
  expect(mem.has(RECORDS_KEY)).toBe(false)
})

it('markUndone with an unknown id is a no-op', () => {
  const mem = new Map<string, string>()
  const before = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
  const store = createRecordStore(before as never, { now: () => 1, id: () => 'r1' })
  store.append({ session: 'h', via: 'replace', items: [] })
  const raw = mem.get(RECORDS_KEY)
  store.markUndone('missing')
  expect(store.list('h')[0]!.undone).toBeUndefined()
  expect(mem.get(RECORDS_KEY)).toBe(raw)
})

it('reloads persisted records into a new store', () => {
  const mem = new Map<string, string>()
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
  const first = createRecordStore(storage as never, { now: () => 5, id: () => 'r1' })
  first.append({ session: 'h', via: 'replace', items: [{ category: 'phone', ruleId: 'phone.cn', count: 1, previews: ['139****9000'], placeholder: '【手机号1】' }] })
  const second = createRecordStore(storage as never)
  const list = second.list('h')
  expect(list).toHaveLength(1)
  expect(list[0]).toMatchObject({ id: 'r1', at: 5, via: 'replace' })
})

it('counts loaded and appended records and reflects pruning', () => {
  const mem = new Map<string, string>()
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
  mem.set(RECORDS_KEY, JSON.stringify([{ id: 'seed', at: 0, session: 'h1', items: [], via: 'replace' }]))
  let tick = 0
  const store = createRecordStore(storage as never, { now: () => ++tick, id: () => `r${tick}` })
  expect(store.count()).toBe(1)
  for (let i = 0; i < 200; i++) store.append({ session: 'h1', via: 'replace', items: [] })
  expect(store.count()).toBe(200)
})

it('lists every session newest first and returns clones', () => {
  let tick = 0
  const store = createRecordStore(null, { now: () => ++tick, id: () => `r${tick}` })
  store.append({ session: 'a', via: 'replace', items: [] })
  store.append({ session: 'b', via: 'copy', items: [] })
  store.append({ session: 'a', via: 'replace', items: [] })
  const all = store.listAll()
  expect(all.map((record) => record.id)).toEqual(['r2', 'r1', 'r0'])
  all[0]!.via = 'copy'
  expect(store.listAll()[0]!.via).toBe('replace')
})
