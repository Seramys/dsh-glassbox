/**
 * Plugin stylesheet, injected once at load and removed on unload.
 *
 * The bar lives in the composer's input dock as a zero-height seat (like
 * dsh-cost's whale), so it never pushes the composer down and never detaches
 * dsh-cost's edge light from the card's top edge. Tokens fall back to the
 * plugin's own palette when dsh-cost's `--dc-*` tokens are absent, and follow
 * the host's dark-theme attribute.
 */

/** Style element marker; one per page. */
const STYLE_ATTR = 'data-dshgb-styles'

/** The plugin's complete CSS. */
export const GLASSBOX_CSS = `
.dshgb-scope {
  --dshgb-gap: var(--dsh-composer-stack-gap, 6px);
  --dshgb-accent: var(--dc-accent, #4f46e5);
  --dshgb-surface: #ffffff;
  --dshgb-ink: #17181c;
  --dshgb-muted: #8b93a1;
  --dshgb-line: rgba(23, 24, 28, 0.10);
  --dshgb-hover: rgba(23, 24, 28, 0.055);
  --dshgb-shadow: 0 10px 30px rgba(15, 23, 42, 0.12), 0 1px 2px rgba(15, 23, 42, 0.06);
  --dshgb-accent-ink: color-mix(in oklch, var(--dshgb-accent) 78%, var(--dshgb-ink));
  --dshgb-tint: color-mix(in oklch, var(--dshgb-accent) 11%, transparent);
  font-family: inherit;
}
body[data-ds-dark-theme] .dshgb-scope {
  --dshgb-surface: #1b1d24;
  --dshgb-ink: #e9ebf1;
  --dshgb-muted: #878e9c;
  --dshgb-line: rgba(233, 235, 241, 0.12);
  --dshgb-hover: rgba(233, 235, 241, 0.07);
  --dshgb-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* ---- The composer seat ------------------------------------------------- */
.dshgb-seat {
  /* Out of flow: contributes no flex item, so dsh-cost's whale seat and edge
     light stay flush with the card. The bar itself is fixed and anchored by JS. */
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.dshgb-bar {
  /* Width comes from the measured composer card: keep padding inside it so the
     bar's edges land exactly on the card's edges. */
  box-sizing: border-box;
  position: fixed;
  /* Fallback before the first measurement; inline styles take over. */
  left: 16px;
  right: 16px;
  bottom: 96px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  padding: 7px 10px 7px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 14px;
  background: var(--dshgb-surface);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.05);
  color: var(--dshgb-ink);
  font-size: 12.5px;
  line-height: 1.45;
  pointer-events: auto;
  overflow: hidden;
  backdrop-filter: saturate(1.2) blur(12px);
  animation: dshgb-rise 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
body[data-ds-dark-theme] .dshgb-bar {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.3);
}
.dshgb-bar[data-whale="true"] { padding-right: 64px; }
@keyframes dshgb-rise {
  from { opacity: 0; transform: translateY(6px) scale(0.995); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dshgb-bar { animation: none; }
}

.dshgb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 24px;
}
.dshgb-shield {
  flex: none;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent);
}
.dshgb-shield svg { width: 15px; height: 15px; display: block; }

.dshgb-head {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
}
.dshgb-title { font-weight: 600; white-space: nowrap; }
.dshgb-chips { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.dshgb-chip {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font-size: 11px;
  white-space: nowrap;
}
.dshgb-muted { color: var(--dshgb-muted); }
.dshgb-body {
  margin: 8px 0 2px 34px;
  padding-top: 8px;
  border-top: 1px solid var(--dshgb-line);
}
.dshgb-hint { margin-top: 3px; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-hint.is-notice { color: var(--dshgb-accent-ink); }

.dshgb-actions { display: flex; align-items: center; gap: 4px; flex: none; }
.dshgb-btn {
  height: 24px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11.5px;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
}
.dshgb-btn:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-btn:focus-visible {
  outline: 2px solid var(--dshgb-accent);
  outline-offset: 1px;
}
.dshgb-btn[disabled] { opacity: 0.45; cursor: default; }
.dshgb-btn[disabled]:hover { background: transparent; color: var(--dshgb-muted); }
.dshgb-btn-primary {
  background: var(--dshgb-accent);
  color: #fff;
  font-weight: 600;
}
.dshgb-btn-primary:hover {
  background: color-mix(in oklch, var(--dshgb-accent) 88%, #000);
  color: #fff;
}

.dshgb-list {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 176px;
  overflow-y: auto;
}
.dshgb-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px 2px 6px;
  border-radius: 7px;
}
.dshgb-item:hover { background: var(--dshgb-hover); }
.dshgb-item-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
  cursor: pointer;
}
.dshgb-item input {
  flex: none;
  width: 13px;
  height: 13px;
  margin: 0;
  accent-color: var(--dshgb-accent);
  cursor: pointer;
}
.dshgb-item-cat { font-weight: 600; }
.dshgb-item-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  color: var(--dshgb-muted);
}
.dshgb-item-rule {
  margin-left: auto;
  font-size: 10.5px;
  color: color-mix(in oklch, var(--dshgb-muted) 70%, transparent);
  cursor: help;
  text-decoration: underline dotted transparent;
  text-underline-offset: 2px;
}
.dshgb-item-rule:hover {
  color: var(--dshgb-muted);
  text-decoration-color: color-mix(in oklch, var(--dshgb-muted) 50%, transparent);
}
/* Per-item ignore: quiet until the row is hovered, then a small ghost button. */
.dshgb-item-ignore {
  flex: none;
  height: 20px;
  padding: 0 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: color-mix(in oklch, var(--dshgb-muted) 80%, transparent);
  font: inherit;
  font-size: 10.5px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.12s ease;
}
.dshgb-item:hover .dshgb-item-ignore,
.dshgb-item-ignore:focus-visible { opacity: 1; }
.dshgb-item-ignore:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-item-ignore:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 1px; }
.dshgb-apply-inline { margin-top: 6px; align-self: flex-start; }

/* ---- Composer badge (beside the send button) ---------------------------- */
.dshgb-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 5px;
  border-radius: 7px;
  color: color-mix(in oklch, var(--dshgb-muted) 85%, transparent);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  cursor: default;
  user-select: none;
}
.dshgb-badge svg { width: 15px; height: 15px; display: block; }
.dshgb-badge[data-risky="true"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
}
.dshgb-badge-count {
  font-variant-numeric: tabular-nums;
  min-width: 9px;
  text-align: center;
}

/* ---- Privacy view (session tab) ------------------------------------------ */
.dshgb-privacy-view {
  padding: 18px 20px;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.55;
  max-width: 760px;
  margin: 0 auto;
}
.dshgb-privacy-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.dshgb-privacy-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.dshgb-privacy-empty { color: var(--dshgb-muted); }
.dshgb-privacy-summary { margin: 6px 0 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-privacy-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.dshgb-privacy-timeline {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dshgb-privacy-entry {
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: var(--dshgb-surface);
}
.dshgb-privacy-time { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-privacy-via {
  margin-left: 8px;
  color: var(--dshgb-muted);
  font-size: 11px;
}
.dshgb-privacy-items { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.dshgb-privacy-items li { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dshgb-privacy-cat { font-weight: 600; font-size: 12px; }
.dshgb-privacy-preview {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  color: var(--dshgb-muted);
}
.dshgb-privacy-arrow { color: var(--dshgb-muted); }
.dshgb-privacy-placeholder { font-size: 12px; font-weight: 600; }

/* ---- Receipt card -------------------------------------------------------- */
.dshgb-receipt {
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-surface) 96%, var(--dshgb-ink));
}
.dshgb-receipt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.dshgb-receipt-title { font-weight: 600; }
.dshgb-receipt-note {
  margin: 4px 0 0;
  color: var(--dshgb-muted);
  font-size: 11px;
}
.dshgb-receipt-empty { margin: 6px 0 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-receipt-entry { margin-top: 8px; }
.dshgb-receipt-time { color: var(--dshgb-muted); font-size: 10.5px; margin-bottom: 3px; }
.dshgb-receipt-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.dshgb-receipt-table td { padding: 2px 4px; }
.dshgb-receipt-masked {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: var(--dshgb-muted);
}
.dshgb-receipt-arrow { color: var(--dshgb-muted); width: 16px; text-align: center; }
.dshgb-receipt-placeholder { font-weight: 600; }
.dshgb-receipt-cat {
  text-align: right;
  color: color-mix(in oklch, var(--dshgb-muted) 75%, transparent);
  font-size: 10.5px;
}

/* ---- Dictionary manager ------------------------------------------------- */
.dshgb-dictionary { display: flex; flex-direction: column; gap: 8px; }
.dshgb-dictionary-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 160px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dshgb-dictionary-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 6px;
  border-radius: 6px;
}
.dshgb-dictionary-list li:hover { background: var(--dshgb-hover); }
.dshgb-dictionary-value { font-weight: 600; }
.dshgb-dictionary-cat { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-dictionary-note {
  color: color-mix(in oklch, var(--dshgb-muted) 80%, transparent);
  font-size: 11px;
}
.dshgb-dictionary-remove {
  margin-left: auto;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-dictionary-remove:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-dictionary-empty { margin: 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-dictionary-add { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dshgb-dictionary-input, .dshgb-dictionary-note, .dshgb-dictionary-cat-select {
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 7px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12px;
}
.dshgb-dictionary-input { flex: 1 1 140px; }
.dshgb-dictionary-note { flex: 1 1 110px; }
.dshgb-dictionary-cat-select { flex: 0 0 auto; }
.dshgb-dictionary-error { margin: 0; color: var(--dshgb-accent-ink); font-size: 11.5px; }
.dshgb-dictionary-io { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dshgb-dictionary-count { margin-left: auto; color: var(--dshgb-muted); font-size: 11px; }

/* ---- Settings section -------------------------------------------------- */
.dshgb-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 640px;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.5;
}
.dshgb-settings h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dshgb-settings fieldset {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-surface) 96%, var(--dshgb-ink));
}
.dshgb-settings legend {
  padding: 0 4px;
  color: var(--dshgb-muted);
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-settings label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  cursor: pointer;
}
.dshgb-settings input[type="checkbox"],
.dshgb-settings input[type="radio"] {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--dshgb-accent);
  cursor: pointer;
}
.dshgb-settings select {
  margin-left: auto;
  min-width: 160px;
  padding: 4px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 7px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12.5px;
}
.dshgb-settings-btn {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.dshgb-settings-btn:hover { background: var(--dshgb-hover); }
.dshgb-settings-btn[disabled] { opacity: 0.45; cursor: default; }
.dshgb-settings-status { color: var(--dshgb-muted); font-size: 12px; }
`

/** Inject the stylesheet once; safe to call from every mount. */
export function ensureStyles(): void {
  if (typeof document === 'undefined') return
  if (document.querySelector(`style[${STYLE_ATTR}]`) !== null) return
  const style = document.createElement('style')
  style.setAttribute(STYLE_ATTR, '')
  style.textContent = GLASSBOX_CSS
  document.head.appendChild(style)
}

/** Remove the stylesheet (plugin unload). */
export function removeStyles(): void {
  if (typeof document === 'undefined') return
  for (const style of document.querySelectorAll(`style[${STYLE_ATTR}]`)) style.remove()
}
