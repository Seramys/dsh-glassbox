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

When the draft contains sensitive data, a card floats on the composer's top edge (no layout shift, and dsh-cost's whale and edge light stay put). A small shield beside the send button shows how many items are still unhandled:

![Detection bar and badge](assets/readme/detect.png)

Expand to review each item. Every row explains **why** it matched — hover the rule name for the reason (`phone.cn · fixed shape`, `id.cn18 · checksum verified`); the row's "Ignore" link hides that item for the session (false-positive memory):

![Expanded items](assets/readme/expanded.png)

After one click:

![Applied](assets/readme/applied.png)

The draft becomes `call me at 【手机号】, key 【API Key】` and the badge disappears. Editing the draft afterwards clears the applied summary and detection takes over again.

The card matches the composer's width exactly and sits flush on its top edge; it follows the composer live when a sidebar or the right panel opens, the window resizes, or the session changes:

![Follows the composer](assets/readme/follow.png)

Click "Receipts" to see what each item became — the right column is what the model received:

![Privacy receipts](assets/readme/receipt.png)

The session's "Privacy" tab lays every redaction on a timeline, and draws the host-observed flow as a graph — each node is a step, each edge the same data moving to the next one. Click a node for detail:

![Data flow](assets/readme/privacy-flow.png)

## Custom dictionary

Company names, project codenames and internal terms are not in any general rule set. The sidebar's **DSHG → Dictionary** tab adds one; the placeholder carries your note (`【自定义：项目代号】`), and the list imports/exports as JSON.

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
dsh plugin --profile <profile> add ./dsh-glassbox-0.3.13.tgz
```

Fully restart DSH afterwards (on desktop, quit from the tray) so the client bundle loads. The entry is **DSHG** in the left sidebar, beside DSHQ and DSHC; the settings dialog no longer carries a Glassbox section.

## What it detects

All local and deterministic: **282 rules** (61 hand-written + 221 ported gitleaks vendor signatures). Every hit carries a rule id, a human-readable name and a confidence; the library layout is documented in [docs/rules.md](docs/rules.md).

| Category | Rule | Confidence |
|---|---|---|
| Phone (CN) | Mainland `1[3-9]` + 9 digits; optional `+86`; separator forms `138 0013 8000` / `138-0013-8000`; not adjacent to letters/digits | high |
| International | E.164 (`+44 20 7946 0958`), North American `(415) 555-0132`, UK local numbers | medium |
| Landline (CN) | Real area code (3–4 digits) + 7–8 digit number, separators allowed; area-code allowlist filters order numbers | medium |
| ID card (CN) | 18 digits + MOD 11-2 checksum + valid birth date + area code (medium when unusual); 15-digit legacy checked by birth date, unchecked by default | high |
| Bank card | 13–19 digits + Luhn + leading 2–6; IBAN mod-97 | medium / high |
| Crypto | BTC / ETH addresses, labelled BIP-39 mnemonics | medium / high |
| Email | Standard addresses; placeholder addresses such as `example.com` and `noreply@` excluded | high |
| Network | Public IPv4 (private downgraded to a hint), IPv6, MAC; loopback and broadcast excluded | medium / low |
| Other IDs | Hong Kong ID, Taiwan ID, Chinese passport, HK/Macau/Taiwan permits, driver licence, military ID, foreign permanent-resident ID, licence plate, unified social credit code (checksum- or label-verified) | medium / high |
| Chinese PII | Labelled names, addresses, WeChat IDs, QQ numbers, student/staff numbers, medical record numbers, policy numbers, securities accounts | medium |
| Overseas PII | US SSN, UK NINO, Japanese My Number, Korean RRN, EU VAT, Canadian SIN | medium |
| API keys / tokens | Built-in rules + **221 ported gitleaks vendor signatures** (Stripe, Anthropic, Alibaba Cloud, Tencent Cloud, DingTalk, WeCom, Feishu and 129 vendor families) | high |
| Generic assignments | English key names (`api_key=`, `password:`, `token=`; value ≥6 chars) and Chinese labels (`密码：`, `密钥：`, `口令：`, `卡号：`, `验证码：`); placeholders excluded | medium |
| Private keys | PEM `BEGIN … PRIVATE KEY` blocks (RSA / EC / OPENSSH) | high |
| Connection strings | `postgres://user:pass@`, `mongodb+srv://…`, credentials in URLs, secrets in URL query strings, WeCom/DingTalk/Feishu/Slack webhooks | high |
| High-entropy suspect | 32–128 chars, ≥3 character classes, Shannon entropy ≥3.5; hint only, unchecked | low |

False-positive defences: boundaries, ID/passport/credit-code checksums, Luhn, bare hex-digest exclusion (git hashes, sha256), placeholder exclusions, `sha256:` / `md5:` / `integrity=` / `data:image/` context exclusions, and a scan view that blanks unbroken runs over 2048 chars (regex-backtracking guard: a 512KB blob went from 9.3s to 56ms). Anything still wrong can be dismissed.

## Replacement and records

- Placeholders: `【手机号】`, `【身份证号】`, `【银行卡号】`, `【邮箱】`, `【网络地址】`, `【证件号】`, `【API Key】`, `【密钥】`, `【私钥】`, `【连接串】`, `【疑似密钥】`; duplicates of the same category are numbered (`【手机号1】`).
- Mask style (switchable in settings): phone `138****8000`, ID/other IDs first 3 + last 4, bank card first 4 + last 4, email `zh***@domain`, IP first 4 + last 2, key first 4 + `…`.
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

- DSH `>=0.2.0-rc.1` (no upper bound); tested on 0.2.2-rc.5 desktop and web, 0.3.0-rc.2 pending.
- The client plugin injects only `slots` and `locale`; every slot registration is guarded and unload leaves no residue (`dshq test:contract` passes all 7 checks).
- Browser half only; the host entry registers one disposable no-op effect so the bundle can mount.

## Updates

The plugin checks npm for a newer release itself, without waiting for the
marketplace catalogue to refresh.

- When one exists, an **Update** pill appears at the top right of the DSHG page.
  Clicking it downloads and installs into the current profile; the pill shows the
  measured percentage and transfer rate, then "Updated — restarting the plugin".
- **Settings → About** offers a manual check and shows the current version,
  install kind and package name.
- The pill disappears as soon as the install succeeds, and the installed version
  is remembered so the still-running old bundle cannot offer it again.

## The DSHG page

**DSHG** in the left sidebar opens the full page, with five tabs:

- **Overview**: protection ring (categories on), redactions this session, categories covered, records kept, outbound observations, recent records and shortcuts.
- **Records**: the current session's masked timeline (all sessions when none is retained), filterable by category.
- **Data flow**: host-observed outbound and tool steps on the same flow graph, with auto-refresh.
- **Dictionary**: custom terms with JSON import/export.
- **Settings**: master switch plus 13 category switches (phone / ID card / bank card / crypto address / custom term / email / IP & MAC / other ID / API key / secret / PEM private key / connection string / suspicious key), replacement style (placeholder / mask) and duplicate numbering, high-entropy level (off / hint / include in checks), record mode (persist / this session only / off) with a two-step clear, and the host-observation switch. Language follows the host.

## Known boundaries

- The editor has no public inline-highlight API, so marking is a list above the input.
- No semantic detection (names, addresses, company names); v1 only promises the rules above.
- No automatic replacement and no send interception; protection starts when you click.
- High-entropy strings are hints only, to avoid flagging hashes and Base64.
- Drafts over 512KB are not auto-scanned; a manual scan button is provided.

## Development

```bash
npm ci
npm test          # 163 tests: detector, replacement, components, privacy sentinel, page, performance
npm run typecheck
npm run build     # lib/index.js + lib/client.js (window.__ModuleLoader__ wrapper)
node D:/dshq/packages/cli/dist/index.js test:contract --plugin .
```

Layout:

- `src/client/index.ts`: registers `conversation.input.dock` (order 20, zero-height seat), `main` and `sidebar.panellist` for the DSHG page; injects the stylesheet and removes it on unload.
- `src/client/detector/`: rule table, checksums, entropy, overlap resolution, replacement builder.
- `src/client/store/`: settings and masked records (localStorage).
- `src/client/ui/`: detection card, item rows, the DSHG page (overview / records / flow / dictionary / settings), injected stylesheet.
- `src/client/kit.ts`: structural host-contract types; no `@deepseek-ai/*` runtime imports.

### The entry must export `name`

```ts
export const name = 'dsh-glassbox'
export const inject = ['webServer', 'sessions']
export function apply(ctx) { /* … */ }
```

Cordis names a plugin's fiber from the entry module's exported `name`. Without it,
`fiber.name` is not yours at all — it resolves to the **nearest named ancestor**
(measured as `Include`; which one wins depends on load order). The plugin works fine
either way, but **every tool that watches plugins by name misidentifies it**: the
dependency graph, HMR state preservation, and `dshq`'s probe all match on the fiber
name — in dshq that once read as "did not load within 60 s", every DSH version failing
compatibility, and a score of 30. One line fixes it (measured 30 → 97 on 0.2.3).

> dshq 2.0.6+ identifies plugins by the loader's package name (`entry.options.name`)
> instead, so a missing `name` now only raises a warning there — but for the dependency
> graph, HMR and any other name-based tooling, this export is still required.

## License

MIT. Logo and brand assets belong to the author.
