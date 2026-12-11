<div align="center">

<img src="assets/readme/hero.png" alt="dsh-glassbox — gateways hide it, the glass box lets you see it" width="100%" />

# dsh-glassbox

**A glass box for DSH** · local detection · per-item confirm · one-click placeholders · undo · masked records only

[![CI](https://github.com/Seramys/dsh-glassbox/actions/workflows/dshq.yml/badge.svg?branch=main)](https://github.com/Seramys/dsh-glassbox/actions/workflows/dshq.yml)
[![Release](https://github.com/Seramys/dsh-glassbox/actions/workflows/release.yml/badge.svg)](https://github.com/Seramys/dsh-glassbox/actions/workflows/release.yml)
[![npm](https://img.shields.io/npm/v/dsh-glassbox?color=4F46E5&label=npm)](https://www.npmjs.com/package/dsh-glassbox)
[![License: MIT](https://img.shields.io/badge/License-MIT-635BFF?style=flat-square)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.x-4F46E5?style=flat-square)](#compatibility)
[![Local only](https://img.shields.io/badge/network-zero-B0740F?style=flat-square)](#privacy-promises)

> "Gateways hide it for you; the glass box lets you see it."

**See exactly what you are about to send, before you send it.** Phone numbers, ID cards, bank cards, API keys, private keys and connection strings are detected locally above the composer, listed item by item, and replaced with placeholders only when you tick them — undoable at any time, with masked-only records.

[See it](#see-it) · [Quick start](#quick-start) · [Detection](#what-it-detects) · [Privacy](#privacy-promises) · [Gateways](#relation-to-gateway-plugins) · [Development](#development) · [中文](README.md)

</div>

---

## Why glassbox

Most redaction plugins in the DSH ecosystem work at the request layer: they silently replace values in undici, `agent/pre-step` or `tools/pre-execute`, then restore them in the display layer. That is strong protection, but you cannot see what happened — you can only trust it.

glassbox moves the same job one step earlier, to the composer:

- **You see it**: what matched, what the mask looks like, which placeholder it becomes — all before sending.
- **You decide**: per-item checkboxes, no automatic edits; keep anything you want to send as-is.
- **You can undo**: one replacement, one undo; the draft goes back exactly as it was.
- **It never touches your clipboard and never goes online**: rules run locally, records hold masks only.

In one line: **other plugins hide it for you; glassbox lets you watch them do it.**

## See it

When the draft contains sensitive data, a card floats on the composer's top edge (zero-height seat: no layout shift, and dsh-cost's whale and edge light stay put):

![Detection bar](assets/readme/detect.png)

Expand to review each item:

![Expanded items](assets/readme/expanded.png)

After one click:

![Applied](assets/readme/applied.png)

The draft becomes `call me at 【手机号】, key 【API Key】`. Editing the draft afterwards clears the applied summary and detection takes over again.

The card matches the composer's width exactly and sits flush on its top edge; it follows the composer live when a sidebar or the right panel opens, the window resizes, or the session changes:

![Follows the composer](assets/readme/follow.png)

## Quick start

1. Paste or type content; the card appears within 250ms of a match.
2. Open "View" and untick anything you do not want to redact.
3. Click "Redact all" to replace with placeholders; "Undo" restores the draft.

## Install

```bash
dsh plugin --profile <profile> add dsh-glassbox
```

From a local tarball:

```bash
dsh plugin --profile <profile> add ./dsh-glassbox-0.1.2.tgz
```

Fully restart DSH afterwards (on desktop, quit from the tray) so the client bundle loads. Settings live under the account menu → Settings → Glassbox.

## What it detects

All local and deterministic; every hit carries a rule id and a confidence.

| Category | Rule | Confidence |
|---|---|---|
| Phone (CN) | Mainland `1[3-9]` + 9 digits, optional `+86`; not adjacent to letters/digits | high |
| ID card (CN) | 18 digits + MOD 11-2 checksum + valid birth date + area code (medium when the area is unusual) | high |
| Bank card | 13–19 digits + Luhn + leading 2–6 | medium |
| API keys / tokens | `sk-`, `ghp_`/`github_pat_`, `AKIA`, Slack, Google, JWT, Bearer | high |
| Generic assignments | `api_key=`, `password:`, `token=` and friends; placeholder values excluded | medium |
| Private keys | PEM `BEGIN … PRIVATE KEY` blocks | high |
| Connection strings | `postgres://user:pass@`, `mongodb+srv://…`, etc. | high |
| High-entropy suspect | 32–128 chars, ≥3 character classes, Shannon entropy ≥3.5; hint only, unchecked | low |

False-positive defences: boundaries, ID checksum and birth date, Luhn, placeholder exclusions, and `sha256:` / `md5:` / `integrity=` / `data:image/` context exclusions. Anything still wrong can be dismissed.

## Replacement and records

- Placeholders: `【手机号】`, `【身份证号】`, `【银行卡号】`, `【API Key】`, `【密钥】`, `【私钥】`, `【连接串】`, `【疑似密钥】`; duplicates of the same category are numbered (`【手机号1】`).
- Mask style (switchable in settings): phone `138****8000`, ID first 3 + last 4, bank card first 4 + last 4, key first 4 + `…`.
- Records keep category, time, rule id, masked preview and placeholder only — never raw values. Max 200 records per session and 30 sessions in `localStorage` under `dshgb.records.v1`.
- Drafts with `@` file references cannot be whole-draft replaced without dropping the chips: the card then offers "Copy redacted version" and records only after the clipboard write succeeds.
- Quote chips are flattened to plain text on replacement; their content is preserved.

## Privacy promises

- **Zero network requests**: no fetch, WebSocket or telemetry; verified with the network panel before release.
- **No clipboard reads**: the clipboard is written only when the user clicks "Copy redacted version".
- **No raw values stored**: `localStorage` holds masked previews and category counts only; a privacy sentinel test asserts raw values never reach localStorage, the console or the DOM.
- **Zero runtime dependencies**: React and Cordis come from the host; detection and UI are bundled into `lib/client.js`.
- No `eval`, `new Function` or dynamic code.

## Relation to gateway plugins

Not a replacement — a different layer:

| Layer | Owner | What the user sees |
|---|---|---|
| Composer (before send) | glassbox | hit list, per-item confirmation, undo |
| Request / tools / logs (at egress) | gateway plugins (e.g. dsh-privacy-gateway, dsh-mask) | silent replacement, display-layer restore |

They can be installed together: glassbox cleans the draft, gateways cover the egress paths. **What you see is what is sent** is glassbox's boundary and its point.

## Compatibility

- DSH `>=0.2.2-rc.3 <0.3.0`; tested on 0.2.2-rc.5 desktop and web.
- The client plugin injects only `slots` and `locale`; every slot registration is guarded and unload leaves no residue (`dshq test:contract` passes all 7 checks).
- Browser half only; the host entry registers one disposable no-op effect so the bundle can mount.

## Settings

Settings → Glassbox:

- Master switch plus 8 category switches (phone / ID card / bank card / API keys & tokens / generic secrets / private keys / connection strings / high entropy).
- Replacement style (placeholder / mask) and duplicate numbering.
- High-entropy level (off / hint / include in checks).
- Record mode (persist / this session only / off) and a two-step clear.
- Language follows the host.

## Known boundaries

- The editor has no public inline-highlight API, so marking is a list above the input.
- No semantic detection (names, addresses, company names); v1 only promises the rules above.
- No automatic replacement and no send interception; protection starts when you click.
- High-entropy strings are hints only, to avoid flagging hashes and Base64.
- Drafts over 512KB are not auto-scanned; a manual scan button is provided.

## Development

```bash
npm ci
npm test          # 50 tests: detector, replacement, components, privacy sentinel, performance
npm run typecheck
npm run build     # lib/index.js + lib/client.js (window.__ModuleLoader__ wrapper)
node D:/dshq/packages/cli/dist/index.js test:contract --plugin .
```

Layout:

- `src/client/index.ts`: registers `conversation.input.dock` (order 20, zero-height seat) and `settings.section`; injects the stylesheet and removes it on unload.
- `src/client/detector/`: rule table, checksums, entropy, overlap resolution, replacement builder.
- `src/client/store/`: settings and masked records (localStorage).
- `src/client/ui/`: detection card, item rows, settings section, injected stylesheet.
- `src/client/kit.ts`: structural host-contract types; no `@deepseek-ai/*` runtime imports.

## Roadmap

- **v1.1**: explainable hits (rule name / checksum result), per-item session dismissal, custom dictionary, an unhandled-count badge beside the send button.
- **v1.2**: privacy receipts (per-message redaction diff) and a session privacy view.
- **v2**: host-side seams (request / tools / logs) and the full data-flow visualization.

## License

MIT. Logo and brand assets belong to the author.
