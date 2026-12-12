import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createRecordStore, hashSessionId } from '../../src/client/store/records.ts'
import { createSeamClient } from '../../src/client/store/seams.ts'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { PrivacyView } from '../../src/client/ui/PrivacyView.tsx'

afterEach(() => {
  cleanup()
})

const t = (key: string, vars?: Record<string, string>): string => {
  const table: Record<string, string> = {
    'privacy.title': '会话隐私',
    'privacy.empty': '这个会话还没有脱敏动作。',
    'privacy.summary': '共 {actions} 次脱敏，{items} 项',
    'privacy.via.replace': '替换草稿',
    'privacy.tab': '隐私',
    'category.phone': '手机号',
    'category.apikey': 'API Key',
    'privacy.seamsTitle': '出网与工具侧（Host 观测）',
    'privacy.seamsNote': '只记数量，不记内容。',
    'privacy.seam.tool': '工具结果',
    'privacy.seam.llm': '模型流',
    'privacy.refresh': '刷新',
  }
  let out = table[key] ?? key
  for (const [name, value] of Object.entries(vars ?? {})) out = out.replace(`{${name}}`, value)
  return out
}

/** A records store with one redaction action. */
function recordsWithOneAction() {
  const store = createRecordStore(null)
  store.append({
    session: hashSessionId('s1'),
    via: 'replace',
    items: [
      {
        category: 'phone',
        ruleId: 'phone.cn',
        count: 1,
        previews: ['138****8000'],
        placeholder: '【手机号】',
      },
    ],
  })
  return store
}

it('renders the session timeline from records', () => {
  const records = recordsWithOneAction()
  render(<PrivacyView sessionId="s1" t={t} records={records} />)
  expect(document.body.textContent).toContain('会话隐私')
  expect(document.body.textContent).toContain('138****8000')
  expect(document.body.textContent).toContain('【手机号】')
  expect(document.body.textContent).toContain('替换草稿')
})

it('shows an empty state when nothing was redacted', () => {
  const records = createRecordStore(null)
  render(<PrivacyView sessionId="s1" t={t} records={records} />)
  expect(document.body.textContent).toContain('这个会话还没有脱敏动作。')
})

it('merges host seam counts and never shows their text', async () => {
  const records = recordsWithOneAction()
  const fetchImpl = vi.fn(async () =>
    new Response(
      JSON.stringify({
        session: 's1',
        observations: [{ at: 1700000000000, seam: 'tool', counts: { phone: 2 }, total: 2 }],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    ),
  )
  const seams = createSeamClient(fetchImpl as unknown as typeof fetch)
  render(<PrivacyView sessionId="s1" t={t} records={records} seams={seams} store={createSettingsStore(null)} />)

  await act(async () => {
    await Promise.resolve()
  })
  expect(document.body.textContent).toContain('出网与工具侧（Host 观测）')
  expect(document.body.textContent).toContain('工具结果')
  expect(document.body.textContent).toContain('手机号 ×2')
})

it('skips the seam fetch when host observation is off', async () => {
  const fetchImpl = vi.fn(async () => new Response('{"observations":[]}', { status: 200 }))
  const seams = createSeamClient(fetchImpl as unknown as typeof fetch)
  const store = createSettingsStore(null)
  store.set({ hostObserve: false })
  render(<PrivacyView sessionId="s1" t={t} records={createRecordStore(null)} seams={seams} store={store} />)
  await act(async () => {
    await Promise.resolve()
  })
  expect(fetchImpl).not.toHaveBeenCalled()
})

it('renders nothing from a failed seam fetch', async () => {
  const fetchImpl = vi.fn(async () => new Response('nope', { status: 500 }))
  const seams = createSeamClient(fetchImpl as unknown as typeof fetch)
  render(<PrivacyView sessionId="s1" t={t} records={createRecordStore(null)} seams={seams} store={createSettingsStore(null)} />)
  await act(async () => {
    await Promise.resolve()
  })
  expect(document.body.textContent).not.toContain('出网与工具侧')
})

it('degrades when records are disabled entirely', () => {
  render(<PrivacyView sessionId="s1" t={(key) => (key === 'privacy.disabled' ? '记录已关闭' : key)} />)
  expect(screen.getByText('记录已关闭')).toBeTruthy()
})
