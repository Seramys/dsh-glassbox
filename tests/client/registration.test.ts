import { describe, expect, it, vi } from 'vitest'
import { apply, inject } from '../../src/client/index.ts'

it('declares slots+locale and registers the composer dock once', () => {
  const disposers: Array<() => void> = []
  const slots = {
    inject: vi.fn((name: string, cb: () => () => void) => { const d = cb(); disposers.push(d); return d }),
    register: vi.fn(() => () => {}),
  }
  const ctx = { slots, locale: undefined, effect: vi.fn((fn: () => () => void) => fn()) }
  apply(ctx as never)
  expect(inject).toEqual(['slots', 'locale'])
  expect(slots.inject).toHaveBeenCalledWith('conversation.input.dock', expect.any(Function))
  expect(slots.register).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'conversation.input.dock', id: 'glassbox', order: 20 }),
    expect.any(Function),
  )
})

it('registers the DSHG sidebar entry and page, never a settings section', () => {
  const disposeDock = vi.fn()
  const disposeMain = vi.fn()
  const disposeRail = vi.fn()
  const disposeBadge = vi.fn()
  const disposeView = vi.fn()
  const disposeLocale = vi.fn()
  const slots = {
    inject: vi.fn((_name: string, cb: () => () => void) => cb()),
    register: vi.fn((options: Record<string, unknown>) =>
      options.name === 'main'
        ? disposeMain
        : options.name === 'sidebar.panellist'
          ? disposeRail
          : options.name === 'conversation.input.right'
            ? disposeBadge
            : options.name === 'conversation.view'
              ? disposeView
              : disposeDock),
  }
  let unload: (() => void) | undefined
  const ctx = {
    slots,
    locale: { register: vi.fn(() => disposeLocale), bind: () => (key: string) => key },
    effect: vi.fn((fn: () => (() => void) | void) => { unload = fn() as (() => void) | undefined }),
  }
  apply(ctx as never)
  expect(slots.inject).not.toHaveBeenCalledWith('settings.section', expect.any(Function))
  expect(slots.inject).toHaveBeenCalledWith('main', expect.any(Function))
  expect(slots.inject).toHaveBeenCalledWith('sidebar.panellist', expect.any(Function))
  expect(slots.inject).toHaveBeenCalledWith('conversation.input.right', expect.any(Function))
  expect(slots.inject).toHaveBeenCalledWith('conversation.view', expect.any(Function))
  expect(slots.register).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'main', key: 'dsh-glassbox' }),
    expect.any(Function),
  )
  expect(slots.register).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'sidebar.panellist', id: 'dsh-glassbox', order: 40 }),
    expect.any(Function),
  )
  expect(unload).toBeTypeOf('function')
  expect(document.querySelector('style[data-dshgb-styles]')).not.toBeNull()
  unload!()
  expect(disposeDock).toHaveBeenCalledTimes(1)
  expect(disposeMain).toHaveBeenCalledTimes(1)
  expect(disposeRail).toHaveBeenCalledTimes(1)
  expect(disposeBadge).toHaveBeenCalledTimes(1)
  expect(disposeView).toHaveBeenCalledTimes(1)
  expect(disposeLocale).toHaveBeenCalledTimes(1)
  expect(document.querySelector('style[data-dshgb-styles]')).toBeNull()
})
