import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  buildIssueUrl,
  composeIssueBody,
  formatDiagnostics,
  ISSUE_NEW_URL,
  truncate,
} from '../../src/client/store/feedback.ts'
import { FeedbackTab } from '../../src/client/ui/FeedbackTab.tsx'

afterEach(cleanup)

const t = (key: string): string => key

const DIAG = {
  version: '0.3.7',
  dshVersion: '0.2.2-rc.5',
  profile: 'desktop',
  system: 'win32 x64 · Node 24.22.3',
  page: 'feedback',
  lastError: '无',
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    version: '0.3.7',
    profile: 'desktop',
    installKind: 'npm',
    platform: 'win32',
    arch: 'x64',
    node: '24.22.3',
    dshVersion: '0.2.2-rc.5',
  }), { status: 200, headers: { 'content-type': 'application/json' } })))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('formats the diagnostics block with every fact', () => {
  const block = formatDiagnostics(DIAG)
  expect(block).toContain('- dsh-glassbox：0.3.7')
  expect(block).toContain('- DSH：0.2.2-rc.5')
  expect(block).toContain('- Profile：desktop')
})

it('joins the description and diagnostics, and drops the block when disabled', () => {
  const withBlock = composeIssueBody('问题描述', DIAG)
  expect(withBlock.startsWith('问题描述')).toBe(true)
  expect(withBlock).toContain('### 诊断信息')
  expect(composeIssueBody('问题描述', null)).toBe('问题描述')
  expect(composeIssueBody('  ', null)).toBe('')
})

it('targets the YAML form field and the category template', () => {
  const url = buildIssueUrl('bug', '标题', '正文')
  expect(url.startsWith(ISSUE_NEW_URL)).toBe(true)
  expect(url).toContain('template=bug.yml')
  expect(url).toContain('title=%E6%A0%87%E9%A2%98')
  expect(url).toContain('details=')
})

it('collapses whitespace and ellipsises a long value', () => {
  expect(truncate('a\n\n b', 40)).toBe('a b')
  expect(truncate('x'.repeat(50), 10)).toBe(`${'x'.repeat(9)}…`)
})

it('renders the form with the three categories and a disabled submit', async () => {
  render(<FeedbackTab t={t} fromPage="feedback" />)
  for (const key of ['bug', 'feature', 'question']) {
    expect(screen.getByRole('radio', { name: new RegExp(`feedback.cat.${key}`) })).toBeTruthy()
  }
  const submit = screen.getByRole('button', { name: 'feedback.submit' }) as HTMLButtonElement
  expect(submit.disabled).toBe(true)
  // The diagnostics fill in from the host.
  await waitFor(() => expect(screen.getByText('0.2.2-rc.5')).toBeTruthy())
})

it('enables submit once a title and description exist and opens the issue url', async () => {
  const open = vi.fn()
  vi.stubGlobal('open', open)
  render(<FeedbackTab t={t} fromPage="feedback" />)
  fireEvent.change(screen.getByPlaceholderText('feedback.cat.bug.titlePlaceholder'), { target: { value: '检测漏了' } })
  fireEvent.change(screen.getByPlaceholderText(/发生了什么/), { target: { value: '手机号没识别' } })
  const submit = screen.getByRole('button', { name: 'feedback.submit' }) as HTMLButtonElement
  expect(submit.disabled).toBe(false)
  fireEvent.click(submit)
  expect(open).toHaveBeenCalledTimes(1)
  expect(String(open.mock.calls[0]![0])).toContain('template=bug.yml')
})

it('keeps a hand-edited preview instead of overwriting it', async () => {
  render(<FeedbackTab t={t} fromPage="feedback" />)
  const preview = screen.getByDisplayValue(/### 诊断信息/) as HTMLTextAreaElement
  fireEvent.change(preview, { target: { value: '我自己的正文' } })
  fireEvent.change(screen.getByPlaceholderText(/发生了什么/), { target: { value: '新描述' } })
  expect((screen.getByDisplayValue('我自己的正文') as HTMLTextAreaElement).value).toBe('我自己的正文')
  fireEvent.click(screen.getByRole('button', { name: 'feedback.resetBody' }))
  // The description field also contains the text now, so query the preview by
  // its class instead of by value.
  const restored = document.querySelector('.dshgb-fb-preview-text') as HTMLTextAreaElement
  expect(restored.value).toContain('新描述')
})
