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

/* ---- Privacy flow (dependency-graph canvas) ------------------------------ */
.dshgb-flow {
  margin-top: 18px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: var(--dshgb-surface);
  overflow: hidden;
}
.dshgb-flow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px 12px;
}
.dshgb-flow-head h4 { margin: 0; font-size: 13.5px; font-weight: 600; }
.dshgb-flow-meta {
  flex: none;
  color: var(--dshgb-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.dshgb-flow-note { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

/* The canvas: dot grid, drag-to-pan, wheel-zoom with Ctrl/Meta, clipped. */
.dshgb-flow-canvas {
  position: relative;
  height: 420px;
  overflow: hidden;
  border-top: 1px solid var(--dshgb-line);
  background-color: var(--dshgb-surface-subtle, #fbfcfe);
  background-image: radial-gradient(circle, #d9ddea 1px, transparent 1px);
  background-size: 18px 18px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.dshgb-flow-canvas:active { cursor: grabbing; }
.dshgb-flow-stage {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  will-change: transform;
}
/* A short graph is centred by the component's own offset; a wide one starts
   at the top-left so the first lane label is never clipped. */
.dshgb-flow-edges { position: absolute; left: 0; top: 0; overflow: visible; }
/* Lane labels live in a fixed overlay, not in the pannable SVG: an SVG label
   moves with the graph and gets clipped at the stage edge. */
.dshgb-flow-lanelabel {
  position: absolute;
  left: 0;
  width: 66px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  padding-right: 6px;
  pointer-events: none;
  text-align: right;
}
.dshgb-flow-lanename {
  font-size: 9.5px;
  font-weight: 600;
  color: var(--dshgb-muted);
  white-space: nowrap;
}
.dshgb-flow-lanemeta {
  font-size: 8.5px;
  color: color-mix(in oklch, var(--dshgb-muted) 70%, transparent);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dshgb-flow-edgelabel {
  font-size: 9px;
  fill: #98a2b3;
  font-family: inherit;
  pointer-events: none;
}

/* Node card: white, soft border, tinted glyph square, kind over name — the
   shape the dependency graph uses for a plugin or service. */
.dshgb-flow-node {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 0 9px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: box-shadow 0.16s ease, border-color 0.16s ease;
}
.dshgb-flow-node:hover { box-shadow: 0 2px 8px rgba(16, 24, 40, 0.1); }
.dshgb-flow-node:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-flow-glyph {
  display: grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
}
.dshgb-flow-glyph svg { width: 14px; height: 14px; display: block; }
.dshgb-flow-glyph-sm { width: 22px; height: 22px; border-radius: 6px; }
.dshgb-flow-glyph-sm svg { width: 12px; height: 12px; }
.dshgb-flow-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dshgb-flow-kind {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.dshgb-flow-badge {
  padding: 0 4px;
  border-radius: 4px;
  background: #ffe4e6;
  color: #be123c;
  font-size: 8.5px;
}
.dshgb-flow-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--dshgb-ink);
}
.dshgb-flow-count {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--dshgb-muted);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dshgb-flow-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; display: inline-block; }

/* Legend pills, top-left, exactly the dependency graph's shape. */
.dshgb-flow-legend {
  position: absolute;
  left: 12px;
  top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  pointer-events: none;
  max-width: calc(100% - 24px);
}
.dshgb-flow-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-surface) 88%, transparent);
  backdrop-filter: blur(6px);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.dshgb-flow-pilldot { width: 5px; height: 5px; border-radius: 50%; flex: none; }

/* Controls, bottom-left: a vertical stack of three square buttons. */
.dshgb-flow-controls {
  position: absolute;
  left: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--dshgb-line);
  border-radius: 9px;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);
  overflow: hidden;
}
.dshgb-flow-controls button {
  width: 26px;
  height: 26px;
  border: 0;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.dshgb-flow-controls button + button { border-top: 1px solid var(--dshgb-line); }
.dshgb-flow-controls button:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-flow-controls button:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: -2px; }
.dshgb-flow-fit svg { width: 13px; height: 13px; }

/* Selected-node card, top-right under the legend: bottom-right is where the
   newest steps are, and the card would cover them. */
.dshgb-flow-detail {
  position: absolute;
  right: 12px;
  top: 52px;
  width: min(300px, calc(100% - 24px));
  padding: 10px 12px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 11px;
  background: color-mix(in oklch, var(--dshgb-surface) 97%, transparent);
  backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(16, 24, 40, 0.14);
}
.dshgb-flow-detailhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 7px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-flow-detailtitle {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-flow-close {
  flex: none;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-flow-close:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-flow-props { margin: 9px 0 0; display: grid; gap: 4px; }
.dshgb-flow-props > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 10.5px;
}
.dshgb-flow-props dt { color: var(--dshgb-muted); }
.dshgb-flow-props dd { margin: 0; font-variant-numeric: tabular-nums; text-align: right; }
.dshgb-flow-props dd[data-error="true"] { color: #be123c; font-weight: 600; }
.dshgb-flow-breakdown { margin-top: 10px; display: grid; gap: 5px; }
.dshgb-flow-bar {
  display: grid;
  grid-template-columns: minmax(50px, auto) 1fr 28px;
  align-items: center;
  gap: 7px;
  font-size: 10.5px;
}
.dshgb-flow-barlabel { white-space: nowrap; }
.dshgb-flow-bartrack {
  height: 5px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  overflow: hidden;
}
.dshgb-flow-barfill { display: block; height: 100%; border-radius: 999px; }
.dshgb-flow-barvalue { text-align: right; color: var(--dshgb-muted); font-variant-numeric: tabular-nums; }

/* Totals under the canvas: what crossed this session, by category. */
.dshgb-flow-totals {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 0;
  padding: 10px 16px 12px;
  border-top: 1px solid var(--dshgb-line);
  font-size: 11px;
}
.dshgb-flow-totals > div { display: flex; align-items: center; gap: 6px; }
.dshgb-flow-totals dt {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dshgb-muted);
}
.dshgb-flow-totals dd { margin: 0; font-variant-numeric: tabular-nums; }

/* ---- Privacy workflow (waterfall + detail pane) -------------------------- */
.dshgb-workflow {
  margin-top: 18px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: var(--dshgb-surface);
  overflow: hidden;
}
.dshgb-workflow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px 0;
}
.dshgb-workflow-head h4 { margin: 0; font-size: 13.5px; font-weight: 600; }
.dshgb-workflow-meta {
  flex: none;
  color: var(--dshgb-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.dshgb-workflow-note { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

.dshgb-workflow-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-filter {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.dshgb-workflow-filter:hover { color: var(--dshgb-ink); border-color: var(--dshgb-muted); }
.dshgb-workflow-filter[data-active="true"] {
  background: var(--dshgb-accent);
  border-color: var(--dshgb-accent);
  color: #fff;
}
.dshgb-workflow-filter[data-active="true"] .dshgb-workflow-dot { background: #fff !important; }
.dshgb-workflow-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }

/* Two panes on a wide tab, stacked on a narrow one. The list keeps its own
   scroll so the detail pane stays put while you walk the timeline. */
.dshgb-workflow-body { display: flex; align-items: stretch; min-height: 0; }
.dshgb-workflow-list { flex: 1 1 auto; min-width: 0; padding: 8px 12px 12px; }
.dshgb-workflow-body[data-has-detail="true"] .dshgb-workflow-list {
  border-right: 1px solid var(--dshgb-line);
}
@media (max-width: 860px) {
  .dshgb-workflow-body { flex-direction: column; }
  .dshgb-workflow-body[data-has-detail="true"] .dshgb-workflow-list {
    border-right: 0;
    border-bottom: 1px solid var(--dshgb-line);
  }
}

.dshgb-workflow-turn { margin-top: 8px; }
.dshgb-workflow-turn:first-child { margin-top: 0; }
.dshgb-workflow-turnhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 4px 4px;
  color: var(--dshgb-ink);
  font-size: 11px;
  font-weight: 600;
}
.dshgb-workflow-turnmeta { color: var(--dshgb-muted); font-weight: 400; }
.dshgb-workflow-turnline {
  flex: 1 1 auto;
  height: 1px;
  background: var(--dshgb-line);
}

.dshgb-workflow-rows { list-style: none; margin: 0; padding: 0; }
.dshgb-workflow-row { border-radius: 8px; }
.dshgb-workflow-row[data-open="true"] {
  background: color-mix(in oklch, var(--dshgb-accent) 9%, transparent);
  box-shadow: inset 2px 0 0 var(--dshgb-accent);
}
.dshgb-workflow-line {
  display: grid;
  grid-template-columns: 62px auto minmax(0, 88px) minmax(60px, 1fr) 34px 58px;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 5px 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 11.5px;
  text-align: left;
  cursor: pointer;
}
.dshgb-workflow-line:hover { background: var(--dshgb-hover); }
.dshgb-workflow-line:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: -2px; }
.dshgb-workflow-time {
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
  font-size: 10.5px;
}
.dshgb-workflow-kind {
  justify-self: start;
  padding: 1px 7px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--kind, #5b6275);
  background: color-mix(in oklch, var(--kind, #98a0b3) 14%, transparent);
}
.dshgb-workflow-kind[data-error="true"] {
  color: #a82445;
  background: #fde5ea;
}
.dshgb-workflow-tool {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  color: var(--dshgb-muted);
}
/* The time axis: a hairline with a marker at the step's real offset. */
.dshgb-workflow-axis {
  position: relative;
  height: 14px;
  min-width: 0;
}
.dshgb-workflow-axis::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: color-mix(in oklch, var(--dshgb-muted) 22%, transparent);
}
.dshgb-workflow-marker {
  position: absolute;
  top: 50%;
  width: 9px;
  height: 9px;
  margin-left: -4.5px;
  margin-top: -4.5px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--dshgb-surface);
}
.dshgb-workflow-count {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  font-size: 11px;
}
.dshgb-workflow-gap {
  text-align: right;
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
  font-size: 10px;
}
.dshgb-workflow-empty { color: var(--dshgb-muted); font-size: 11.5px; padding: 8px 4px; }

/* Detail pane: the selected step, its properties, and the category breakdown. */
.dshgb-workflow-detail {
  flex: 0 0 clamp(240px, 38%, 380px);
  min-width: 0;
  padding: 12px 14px 16px;
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
  overflow-y: auto;
}
.dshgb-workflow-detailhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-detailtitle {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-workflow-detailclose {
  flex: none;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-workflow-detailclose:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-workflow-props {
  margin: 10px 0 0;
  display: grid;
  gap: 5px;
}
.dshgb-workflow-props > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
}
.dshgb-workflow-props dt { color: var(--dshgb-muted); }
.dshgb-workflow-props dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.dshgb-workflow-props dd[data-error="true"] { color: #a82445; font-weight: 600; }

.dshgb-workflow-breakdown { margin-top: 14px; }
.dshgb-workflow-breakdownhead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-breakdownsum { color: var(--dshgb-muted); font-weight: 400; }
.dshgb-workflow-bar {
  display: grid;
  grid-template-columns: minmax(52px, auto) 1fr 32px;
  align-items: center;
  gap: 8px;
  padding-top: 6px;
  font-size: 11px;
}
.dshgb-workflow-barlabel { color: var(--dshgb-ink); white-space: nowrap; }
.dshgb-workflow-bartrack {
  height: 6px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  overflow: hidden;
}
.dshgb-workflow-barfill { display: block; height: 100%; border-radius: 999px; }
.dshgb-workflow-barvalue {
  text-align: right;
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
}
.dshgb-workflow-detailnote {
  margin: 14px 0 0;
  padding-top: 10px;
  border-top: 1px solid var(--dshgb-line);
  color: var(--dshgb-muted);
  font-size: 10.5px;
  line-height: 1.5;
}

/* ---- Privacy view (session tab) ------------------------------------------ */
.dshgb-privacy-view {
  /* The host's view area is a flex column that fills the tab; the view has to
     take that height and own its scrolling, or short content floats at the top
     of a tall pane and long content overflows without a scrollbar. */
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  /* Symmetric padding so a wide pane centres the column and a narrow one keeps
     breathing room; the host's views use the same 24px rhythm. */
  padding: 20px 24px 32px;
  box-sizing: border-box;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.55;
}
/* No max-width: the host's own views (轨迹) fill the pane at any width, and a
   centred fixed column reads as a different product bolted into the tab. The
   inner box exists only to group content; it inherits the full width. */
.dshgb-privacy-inner {
  width: 100%;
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

/* ---- Privacy view: alert, seam state, auto-refresh ---------------------- */
.dshgb-privacy-actions { display: flex; align-items: center; gap: 10px; }
/* A switch, not a checkbox: the native box reads as "form field" and its
   platform styling is the one thing that never matches the surrounding UI. */
.dshgb-switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 2px;
  border: 0;
  background: none;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  user-select: none;
  border-radius: 6px;
}
.dshgb-switch:hover .dshgb-switch-label { color: var(--dshgb-ink); }
.dshgb-switch:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-switch-track {
  position: relative;
  flex: none;
  width: 26px;
  height: 15px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 32%, transparent);
  transition: background 0.16s ease;
}
.dshgb-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 2px color-mix(in oklch, #000 22%, transparent);
  transition: transform 0.16s ease;
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-track {
  background: var(--dshgb-accent);
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-knob {
  transform: translateX(11px);
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-label { color: var(--dshgb-ink); }
.dshgb-privacy-alert {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid color-mix(in oklch, var(--dshgb-accent) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-accent) 8%, transparent);
}
.dshgb-privacy-alert strong { display: block; font-size: 12.5px; }
.dshgb-privacy-alert p { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-privacy-seam {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 4px 6px;
  border-radius: 7px;
}
.dshgb-privacy-seam[data-unhandled="true"] {
  background: color-mix(in oklch, var(--dshgb-accent) 7%, transparent);
}
.dshgb-privacy-seamcount { color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-privacy-seamstate {
  margin-left: auto;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 999px;
}
.dshgb-privacy-seamstate[data-bound="true"] {
  color: var(--dshgb-muted);
  background: color-mix(in oklch, var(--dshgb-muted) 12%, transparent);
}
.dshgb-privacy-seamstate[data-bound="false"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
  font-weight: 600;
}
.dshgb-privacy-bound {
  margin-left: 8px;
  font-size: 10.5px;
  color: var(--dshgb-muted);
  border-bottom: 1px dotted currentColor;
  cursor: help;
}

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

/* ---- Header update affordance ------------------------------------------- */
.dshgb-page-headtop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-width: 0;
}
/* Nothing renders without a newer version, so the pill is only ever visible
   when it has something to say. */
.dshgb-update {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  height: 26px;
  padding: 0 11px;
  border: 1px solid color-mix(in oklch, var(--dshgb-accent) 30%, transparent);
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dshgb-update:hover { border-color: var(--dshgb-accent); }
.dshgb-update:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-update svg { display: block; flex: none; }
.dshgb-update-busy { cursor: default; }
.dshgb-update-busy:hover { border-color: color-mix(in oklch, var(--dshgb-accent) 30%, transparent); }
/* The fill sits behind the label so the percentage stays readable. */
.dshgb-update-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--dshgb-accent);
  opacity: 0.18;
  transition: width 0.5s ease;
  pointer-events: none;
}
.dshgb-update-label { position: relative; font-variant-numeric: tabular-nums; }

/* ---- About block --------------------------------------------------------- */
.dshgb-about { position: relative; }
.dshgb-about-rows { margin: 0 0 10px; display: grid; gap: 6px; }
.dshgb-about-rows > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}
.dshgb-about-rows dt { color: var(--dshgb-muted); }
.dshgb-about-rows dd { margin: 0; text-align: right; }
.dshgb-about-version { display: inline-flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; font-weight: 600; }
.dshgb-about-percent { color: var(--dshgb-accent-ink); font-size: 10.5px; font-weight: 700; }
.dshgb-about-progress {
  position: relative;
  margin-bottom: 10px;
  height: 22px;
  border-radius: 6px;
  background: color-mix(in oklch, var(--dshgb-muted) 12%, transparent);
  overflow: hidden;
}
.dshgb-about-progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: color-mix(in oklch, var(--dshgb-accent) 35%, transparent);
  transition: width 0.5s ease;
}
.dshgb-about-progress-text {
  position: relative;
  display: block;
  padding: 4px 8px;
  font-size: 11px;
  line-height: 14px;
  color: var(--dshgb-ink);
}
.dshgb-about-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dshgb-about-update {
  border-color: var(--dshgb-accent);
  background: var(--dshgb-accent);
  color: #fff;
  font-weight: 600;
}
.dshgb-about-update:hover { background: color-mix(in oklch, var(--dshgb-accent) 88%, #000); }
.dshgb-about-update[disabled] { opacity: 0.6; }
.dshgb-about-message { margin: 8px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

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

/* ---- DSHG page --------------------------------------------------------- */
.dshgb-page {
  --dshgb-page-bg: #f5f6fa;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--dshgb-page-bg);
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.5;
}
body[data-ds-dark-theme] .dshgb-page { --dshgb-page-bg: #101218; }

.dshgb-page-head { flex: none; padding: 22px clamp(18px, 2.4vw, 34px) 0; }
.dshgb-page-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
/* The header tile matches DSHC's lockup: a neutral card square with a hairline,
   holding the mark at 26px. The mark itself is transparent, so the tile reads
   as a slot, not a sticker. */
.dshgb-page-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--dshgb-surface);
  box-shadow: inset 0 0 0 1px var(--dshgb-line), 0 1px 2px rgba(16, 24, 40, 0.06);
}
.dshgb-page-titlewrap { min-width: 0; }
.dshgb-page-title { margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; }
.dshgb-page-sub {
  display: block;
  margin-top: 1px;
  color: var(--dshgb-muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.dshgb-page-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--dshgb-line);
  overflow-x: auto;
  scrollbar-width: none;
}
.dshgb-page-tabs::-webkit-scrollbar { display: none; }
.dshgb-page-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.12s ease, background 0.12s ease, border-color 0.12s ease;
}
.dshgb-page-tab:hover { color: var(--dshgb-ink); background: var(--dshgb-hover); }
.dshgb-page-tab:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 1px; }
.dshgb-page-tab[data-active="true"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
  border-color: color-mix(in oklch, var(--dshgb-accent) 24%, transparent);
  font-weight: 600;
}
.dshgb-page-tab svg { width: 15px; height: 15px; display: block; }

.dshgb-page-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 18px clamp(18px, 2.4vw, 34px) 40px;
}
.dshgb-page-pane {
  max-width: 1180px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dshgb-page-card {
  padding: 18px 20px;
  border: 1px solid var(--dshgb-line);
  border-radius: 16px;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 10px 28px rgba(16, 24, 40, 0.045);
}
body[data-ds-dark-theme] .dshgb-page-card {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35), 0 10px 28px rgba(0, 0, 0, 0.28);
}

.dshgb-page-hero {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: clamp(20px, 3vw, 38px);
}
.dshgb-page-hero h2 { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.025em; }
.dshgb-page-hero p { margin: 7px 0 0; max-width: 46em; color: var(--dshgb-muted); font-size: 12.5px; }
.dshgb-page-ring { position: relative; flex: none; width: 120px; height: 120px; }
.dshgb-page-ring svg { display: block; width: 120px; height: 120px; }
.dshgb-page-ring-value {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.dshgb-page-ring-num { font-size: 24px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.dshgb-page-ring-label { margin-top: 2px; color: var(--dshgb-muted); font-size: 9.5px; letter-spacing: 0.06em; }
.dshgb-page-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 13px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font-size: 11px;
  font-weight: 600;
}
.dshgb-page-status[data-on="false"] {
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  color: var(--dshgb-muted);
}
.dshgb-page-status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }

.dshgb-page-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.dshgb-page-stat {
  padding: 14px 16px;
  border: 1px solid var(--dshgb-line);
  border-radius: 14px;
  background: var(--dshgb-surface);
}
.dshgb-page-stat-label {
  display: block;
  color: var(--dshgb-muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}
.dshgb-page-stat-value {
  display: block;
  margin-top: 8px;
  font-size: 26px;
  font-weight: 650;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.dshgb-page-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.dshgb-page-section-head h3 { margin: 0; font-size: 13.5px; font-weight: 600; }
.dshgb-page-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--dshgb-accent-ink);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.dshgb-page-link:hover { text-decoration: underline; }
.dshgb-page-scope { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-page-note { margin: 0 0 12px; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-page-empty { margin: 0; padding: 20px 0; color: var(--dshgb-muted); font-size: 12.5px; text-align: center; }

.dshgb-page-records { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.dshgb-page-record { display: flex; flex-direction: column; gap: 3px; padding: 8px 10px; border-radius: 10px; }
.dshgb-page-record:hover { background: var(--dshgb-hover); }
.dshgb-page-record-time { color: var(--dshgb-muted); font-size: 10.5px; font-variant-numeric: tabular-nums; }
.dshgb-page-record-via { margin-left: 8px; color: var(--dshgb-muted); font-size: 10.5px; }
.dshgb-page-record-items { display: flex; flex-wrap: wrap; gap: 3px 14px; font-size: 11.5px; }
.dshgb-page-record-item { display: inline-flex; align-items: center; gap: 6px; }
.dshgb-page-record-cat { font-weight: 600; }
.dshgb-page-preview {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--dshgb-muted);
}
.dshgb-page-arrow { color: var(--dshgb-muted); }
.dshgb-page-placeholder { font-weight: 600; }

.dshgb-page-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.dshgb-page-filter {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.dshgb-page-filter:hover { color: var(--dshgb-ink); border-color: var(--dshgb-muted); }
.dshgb-page-filter[data-active="true"] {
  background: var(--dshgb-accent);
  border-color: var(--dshgb-accent);
  color: #fff;
}
.dshgb-page-flow-actions { display: flex; align-items: center; gap: 10px; }
.dshgb-page-quick { display: flex; flex-wrap: wrap; gap: 8px; }
.dshgb-page-quick-btn {
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
}
.dshgb-page-quick-btn:hover { background: var(--dshgb-hover); }
.dshgb-page-card .dshgb-settings { max-width: none; }
.dshgb-page-card .dshgb-dictionary { padding: 0; border: 0; }

@media (max-width: 980px) {
  .dshgb-page-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 680px) {
  .dshgb-page-hero { grid-template-columns: 1fr; }
  .dshgb-page-stats { grid-template-columns: 1fr; }
}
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
