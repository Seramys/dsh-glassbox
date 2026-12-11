# Changelog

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
