import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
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
    'flow.title': '隐私数据流',
    'flow.note': '每个节点是一步，连线是同一份数据从一步流到下一步。',
    'flow.meta': '{n} 个节点',
    'flow.detail.step': '第几步',
    'flow.detail.note': '节点里的彩色圆点是命中的类别。',
    'workflow.title': '隐私工作流',
    'workflow.meta': '{turns} 轮 · {steps} 个环节',
    'workflow.note': '按时间顺序列出敏感信息流经的每一步',
    'workflow.all': '全部',
    'workflow.turn': '第 {n} 轮',
    'workflow.turnMeta': '{n} 个环节',
    'workflow.kind.user': '用户消息',
    'workflow.kind.toolCall': '工具调用',
    'workflow.kind.toolResult': '工具结果',
    'workflow.kind.assistant': '助手回复',
    'workflow.kind.context': '上下文',
    'workflow.kind.system': '系统',
    'workflow.detail.total': '本环节命中',
    'workflow.detail.tool': '工具',
    'workflow.detail.error': '状态',
    'workflow.detail.errorYes': '调用失败',
    'workflow.emptyFilter': '这个类别没有流经任何环节。',
    'privacy.seam.redacted': '已脱敏',
    'privacy.seam.unhandled': '未经过脱敏',
    'privacy.autoRefresh': '自动刷新',
    'privacy.bound': '这条已脱敏',
    'privacy.boundHint': '绑定说明',
    'privacy.alert.title': '有内容绕过了输入框',
    'privacy.alert.body': '{n} 处接缝观测到敏感信息',
    'category.email': '邮箱',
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
        observations: [{ at: 1700000000000, seam: 'tool', kind: 'tool-result', tool: 'bash', counts: { phone: 2 }, total: 2 }],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    ),
  )
  const seams = createSeamClient(fetchImpl as unknown as typeof fetch)
  render(<PrivacyView sessionId="s1" t={t} records={records} seams={seams} store={createSettingsStore(null)} />)

  await act(async () => {
    await Promise.resolve()
  })
  // The flow graph renders each step as an SVG node.
  expect(document.querySelector('.dshgb-flow')).not.toBeNull()
  expect(document.querySelectorAll('.dshgb-flow-node').length).toBeGreaterThan(0)
  expect(document.body.textContent).toContain('手机号×2')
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

// ---------------------------------------------------------------------------
// Auto-refresh, seam binding and the bypass alert
// ---------------------------------------------------------------------------

/** A seam client that answers from a mutable list. */
function fakeSeams(list: () => unknown[]) {
  const fetchImpl = vi.fn(async () =>
    new Response(JSON.stringify({ observations: list() }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }),
  )
  return { client: createSeamClient(fetchImpl as unknown as typeof fetch), fetchImpl }
}

it('refreshes the seam list on its own while the tab is open', async () => {
  vi.useFakeTimers()
  const observations: unknown[] = [
    { at: 1, seam: 'tool', kind: 'tool-result', tool: 'bash', counts: { phone: 1 }, total: 1, fingerprint: 'aaaa' },
  ]
  const { client, fetchImpl } = fakeSeams(() => observations)
  render(
    <PrivacyView
      sessionId="s1"
      t={t}
      records={createRecordStore(null)}
      seams={client}
      store={createSettingsStore(null)}
    />,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  expect(fetchImpl).toHaveBeenCalledTimes(1)

  // A new seam arrives; the poll must pick it up without any click. Advance
  // past both the poll interval and the client's own 5s response cache, which
  // is what decides whether a request is actually made.
  observations.push({ at: 2, seam: 'llm', kind: 'assistant', counts: { email: 1 }, total: 1, fingerprint: 'bbbb' })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(9000)
  })
  expect(fetchImpl.mock.calls.length).toBeGreaterThan(1)
  // The second observation became a second node.
  expect(document.querySelectorAll('.dshgb-flow-node').length).toBe(2)
  vi.useRealTimers()
})

it('stops polling when auto-refresh is turned off', async () => {
  vi.useFakeTimers()
  const { client, fetchImpl } = fakeSeams(() => [])
  render(
    <PrivacyView
      sessionId="s1"
      t={t}
      records={createRecordStore(null)}
      seams={client}
      store={createSettingsStore(null)}
    />,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  const before = fetchImpl.mock.calls.length
  await act(async () => {
    fireEvent.click(screen.getByLabelText('自动刷新'))
  })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(12000)
  })
  // No further requests: the interval is gone, not merely cached.
  expect(fetchImpl.mock.calls.length).toBe(before)
  vi.useRealTimers()
})

it('treats every seam observation as a bypass, by construction', async () => {
  // A redacted draft contains only placeholders, so the detector finds nothing
  // in it and the host records no seam for it. Any observation that does exist
  // is therefore text that left with sensitive content still in it.
  const records = createRecordStore(null)
  records.append({
    session: hashSessionId('s1'),
    via: 'replace',
    items: [
      { category: 'phone', ruleId: 'phone.cn', count: 1, previews: ['138****8000'], placeholder: '【手机号】' },
    ],
    fingerprint: 'redacted-text-hash',
  })
  const { client } = fakeSeams(() => [
    { at: 1, seam: 'user', kind: 'user', counts: { phone: 1 }, total: 1, fingerprint: 'observed-text-hash' },
  ])
  render(
    <PrivacyView sessionId="s1" t={t} records={records} seams={client} store={createSettingsStore(null)} />,
  )
  await act(async () => {
    await Promise.resolve()
  })
  expect(document.body.textContent).toContain('138****8000')
  expect(document.body.textContent).toContain('有内容绕过了输入框')
  // The workflow shows the step; the alert above it is what marks it a bypass.
  expect(document.body.textContent).toContain('用户消息')
})

it('warns about a seam with no matching redaction', async () => {
  const { client } = fakeSeams(() => [
    { at: 1, seam: 'tool', kind: 'tool-result', tool: 'bash', counts: { phone: 2 }, total: 2 },
  ])
  render(
    <PrivacyView
      sessionId="s1"
      t={t}
      records={createRecordStore(null)}
      seams={client}
      store={createSettingsStore(null)}
    />,
  )
  await act(async () => {
    await Promise.resolve()
  })
  expect(document.body.textContent).toContain('有内容绕过了输入框')
  expect(document.querySelectorAll('.dshgb-flow-node').length).toBe(1)
})
