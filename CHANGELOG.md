# Changelog

## 0.1.3 — 2026-12-11

- The detection card is a fully rounded, floating card with a 10px gap above the
  composer, a hairline divider before the detail list, softer elevation and a
  reduced-motion-aware entrance.
- The card is rendered through a portal on `<body>`, so no transformed ancestor
  can break its fixed positioning.


## 0.1.2 — 2026-12-11

- The detection bar is now anchored to the live composer card: exact width match,
  no seam above the input, and it follows the card when sidebars or the right
  panel open/close, when the session changes, or when the window resizes.
- The dock seat no longer occupies a flex item, so dsh-cost's whale and edge
  light stay flush with the card.


## 0.1.1 — 2026-12-11

- README：顶部新增品牌 hero 图（logo + 主张 + 产品卡），「看效果」换成桌面端/网页端的真实运行截图，与 GitHub 页面保持一致。

## 0.1.0 — 2026-12-11

Initial release.

- Composer dock card: detected items are listed above the input with masked
  previews, per-item checkboxes, one-click placeholder replacement, undo and
  dismiss; drafts with `@` file references get copy-only mode.
- Local deterministic detector: CN phone, 18-digit ID card (MOD 11-2 checksum +
  birth date + area code), bank card (Luhn), API keys/tokens (`sk-`, GitHub,
  AWS, Slack, Google, JWT, Bearer), generic secret assignments, PEM private
  keys, connection strings and high-entropy suspects.
- Settings section: 8 category switches, placeholder/mask style, numbering,
  high-entropy level, record mode and a two-step clear.
- Masked-only records in localStorage (200 per session, 30 sessions); zero
  network, no clipboard reads, no raw values in logs, storage or the DOM.
- Brand logo, Chinese and English READMEs, CI (Ubuntu + Windows, typecheck,
  tests, build, dshq quality gate) and a tag-driven npm release workflow with
  provenance.
