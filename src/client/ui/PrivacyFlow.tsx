import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Category } from '../detector/types.ts'
import type { Translator } from '../kit.ts'
import type { SeamObservation } from '../store/seams.ts'

/** A step kind as the host reports it. */
type StepKind = 'user' | 'tool-call' | 'tool-result' | 'assistant' | 'context' | 'system'

/** Props for the flow graph. */
export interface PrivacyFlowProps {
  readonly observations: readonly SeamObservation[]
  readonly t: Translator
}

/** Locale key per step kind. */
const KIND_KEY: Record<StepKind, string> = {
  user: 'workflow.kind.user',
  'tool-call': 'workflow.kind.toolCall',
  'tool-result': 'workflow.kind.toolResult',
  assistant: 'workflow.kind.assistant',
  context: 'workflow.kind.context',
  system: 'workflow.kind.system',
}

/**
 * Kind styling, following the dependency graph's shape: a soft tinted square
 * holds a glyph, the accent colours the kind label and the edge into the node.
 * Values are literal rather than theme variables because the graph sits on its
 * own surface, the way the dependency graph does.
 */
const KIND_STYLE: Record<
  StepKind,
  { color: string; bg: string; border: string; glyph: string }
> = {
  user: { color: '#4f46e5', bg: '#eef0fe', border: '#c7cdfb', glyph: 'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0' },
  'tool-call': { color: '#b45309', bg: '#fef3c7', border: '#fde68a', glyph: 'M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.8-3.8a6 6 0 01-7.9 7.9l-6.4 6.4a2 2 0 01-2.8-2.8l6.4-6.4a6 6 0 017.9-7.9l-3.8 3.8z' },
  'tool-result': { color: '#92400e', bg: '#fef3c7', border: '#fcd34d', glyph: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  assistant: { color: '#0369a1', bg: '#e0f2fe', border: '#bae6fd', glyph: 'M8 10h8M8 14h5m7-2a9 9 0 11-3.6-7.2L21 4v9a9 9 0 01-9 9z' },
  context: { color: '#475569', bg: '#f1f5f9', border: '#e2e8f0', glyph: 'M4 6h16M4 12h16M4 18h10' },
  system: { color: '#475569', bg: '#f1f5f9', border: '#e2e8f0', glyph: 'M12 3l8 4v5c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V7l8-4z' },
}

/** Sort order for categories: the ones users worry about first. */
const CATEGORY_WEIGHT: Partial<Record<Category, number>> = {
  apikey: 0, pem: 0,
  secret: 1, idcard: 1, bankcard: 1, dsn: 1,
  phone: 2, crypto: 2, dictionary: 2,
  email: 3, identity: 3,
  network: 4, suspicious: 5,
}

/** Accent per category, used by the dots and the breakdown bars. */
const CATEGORY_COLOR: Partial<Record<Category, string>> = {
  apikey: '#d1445f', pem: '#d1445f',
  secret: '#d97706', idcard: '#d97706', bankcard: '#d97706', dsn: '#d97706',
  phone: '#4f46e5', crypto: '#4f46e5', dictionary: '#4f46e5',
  email: '#0ea5e9', identity: '#0ea5e9',
  network: '#94a3b8', suspicious: '#94a3b8',
}

const weightOf = (category: string): number => CATEGORY_WEIGHT[category as Category] ?? 9
const colorOf = (category: string): string => CATEGORY_COLOR[category as Category] ?? '#94a3b8'

/** The heaviest category in one observation, which decides the node's dot. */
function heaviest(counts: Record<string, number>): string | undefined {
  let best: string | undefined
  let bestWeight = Number.POSITIVE_INFINITY
  let bestCount = -1
  for (const [category, count] of Object.entries(counts)) {
    const weight = weightOf(category)
    if (weight < bestWeight || (weight === bestWeight && count > bestCount)) {
      best = category
      bestWeight = weight
      bestCount = count
    }
  }
  return best
}

/** Node card metrics; the layout below is written against these. */
const NODE_W = 168
const NODE_H = 52
const COL_GAP = 64
const ROW_GAP = 16
const PAD = 24
/** Width reserved at the left of every lane for its turn label. */
const LANE_LABEL_W = 58
/** Vertical gap between turn lanes. */
const LANE_GAP = 26
/** Height of a lane's heading row. */
const LANE_HEAD_H = 18
/** Vertical room reserved at the top for the legend pills. */
const LEGEND_BAND_H = 34

/** Zoom bounds, matching the dependency graph's 0.35–1.6 range. */
const MIN_ZOOM = 0.35
const MAX_ZOOM = 1.6

interface FlowNode {
  readonly id: string
  readonly observation: SeamObservation
  readonly column: number
  readonly row: number
  /** The turn lane this node sits in, as an index into `lanes`. */
  readonly lane: number
  x: number
  y: number
}

/** A glyph for a kind. */
function Glyph({ kind }: { kind: StepKind }): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={KIND_STYLE[kind].glyph}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * The privacy flow: a left-to-right graph of the steps sensitive data passed
 * through, drawn the way the dshq dependency graph is drawn — dot grid canvas,
 * HTML node cards, bezier edges with labels, a legend, zoom controls and a
 * selected-node card.
 *
 * The graph is built by hand instead of pulling in a diagram library: the
 * plugin ships zero runtime dependencies, and the layout this needs (columns by
 * time, rows for steps that share a column, centred per column) is a few dozen
 * lines. Pan by dragging the canvas; zoom with the controls or the wheel.
 */
export function PrivacyFlow({ observations, t }: PrivacyFlowProps): JSX.Element | null {
  const [selected, setSelected] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  /** Canvas width in CSS px, so the stage knows whether it overflows. */
  const [paneWidth, setPaneWidth] = useState(0)
  const canvas = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  const { nodes, edges, width, height, legend, lanes } = useMemo(() => {
    const sorted = [...observations].sort((a, b) => a.at - b.at)
    if (sorted.length === 0) {
      return { nodes: [], edges: [], width: 0, height: 0, legend: [], lanes: [] }
    }
    // One lane per turn: a session with 30 steps across 6 turns reads as six
    // short rows, not one line running off the screen. Within a lane, steps
    // within ~50ms share a column so a tool call and its result stack.
    const turnOf = (observation: SeamObservation, index: number): number => {
      if (observation.turn !== undefined) return observation.turn
      // No host counter: a user step or a long silence opens a new turn.
      const previous = sorted[index - 1]
      if (previous === undefined || observation.kind === 'user') return index === 0 ? 1 : -1
      return observation.at - previous.at > 90_000 ? -1 : 0
    }
    let lane = 0
    const laneOfObservation = new Map<number, number>()
    for (let i = 0; i < sorted.length; i += 1) {
      const explicit = sorted[i]!.turn
      if (explicit !== undefined) {
        lane = explicit
      } else if (turnOf(sorted[i]!, i) === -1) {
        lane += 1
      }
      laneOfObservation.set(i, lane === 0 ? 1 : lane)
    }
    const laneNumbers = [...new Set(laneOfObservation.values())].sort((a, b) => a - b)
    const laneIndex = new Map(laneNumbers.map((value, index) => [value, index]))

    // Columns are per lane: each lane starts its own left-to-right run.
    const columnsInLane = new Map<number, number[]>()
    const columnOfObservation = new Map<number, number>()
    for (let i = 0; i < sorted.length; i += 1) {
      const observation = sorted[i]!
      const laneKey = laneOfObservation.get(i)!
      const columns = columnsInLane.get(laneKey) ?? []
      const last = columns[columns.length - 1]
      if (last === undefined || observation.at - last > 50) columns.push(observation.at)
      columnsInLane.set(laneKey, columns)
      columnOfObservation.set(i, columns.length - 1)
    }
    const laneColumnCount = new Map<number, number>()
    for (const [key, columns] of columnsInLane) laneColumnCount.set(key, columns.length)

    const rowsIn = new Map<string, number>()
    const built: FlowNode[] = sorted.map((observation, index) => {
      const laneKey = laneOfObservation.get(index)!
      const column = columnOfObservation.get(index)!
      const slot = `${laneKey}:${column}`
      const row = rowsIn.get(slot) ?? 0
      rowsIn.set(slot, row + 1)
      return { id: `n${index}`, observation, column, row, lane: laneIndex.get(laneKey)!, x: 0, y: 0 }
    })

    // Per-lane row heights, so a lane with a stacked column does not overlap
    // the next lane.
    const rowsPerLaneColumn = new Map<string, number>()
    for (const [slot, rows] of rowsIn) rowsPerLaneColumn.set(slot, rows)
    const laneHeights = new Map<number, number>()
    for (const [key, columns] of columnsInLane) {
      let tallest = 1
      for (let c = 0; c < columns.length; c += 1) {
        tallest = Math.max(tallest, rowsPerLaneColumn.get(`${key}:${c}`) ?? 1)
      }
      laneHeights.set(laneIndex.get(key)!, tallest * NODE_H + (tallest - 1) * ROW_GAP)
    }

    let cursorY = PAD + LEGEND_BAND_H + LANE_HEAD_H
    const laneTops = new Map<number, number>()
    for (const index of [...laneHeights.keys()].sort((a, b) => a - b)) {
      laneTops.set(index, cursorY)
      cursorY += (laneHeights.get(index) ?? NODE_H) + LANE_GAP
    }
    for (const node of built) {
      const laneKey = laneNumbers[node.lane]!
      const slotRows = rowsIn.get(`${laneKey}:${node.column}`) ?? 1
      const laneHeight = laneHeights.get(node.lane) ?? NODE_H
      const blockHeight = slotRows * NODE_H + (slotRows - 1) * ROW_GAP
      const top = laneTops.get(node.lane) ?? PAD
      node.x = PAD + LANE_LABEL_W + node.column * (NODE_W + COL_GAP)
      node.y = top + (laneHeight - blockHeight) / 2 + node.row * (NODE_H + ROW_GAP)
    }

    // Edges connect consecutive steps inside the same lane. Across lanes the
    // turn boundary is the separator itself, so no line is drawn.
    const edgeList: Array<{ id: string; from: FlowNode; to: FlowNode }> = []
    for (let i = 1; i < built.length; i += 1) {
      const from = built[i - 1]!
      const to = built[i]!
      if (from.lane !== to.lane) continue
      edgeList.push({ id: `e${i}`, from, to })
    }

    const totals = new Map<string, number>()
    for (const observation of sorted) {
      for (const [category, count] of Object.entries(observation.counts)) {
        totals.set(category, (totals.get(category) ?? 0) + count)
      }
    }
    const widestLane = Math.max(...[...laneColumnCount.values()])
    const laneInfo = laneNumbers.map((number, index) => ({
      index,
      number,
      top: laneTops.get(index) ?? PAD,
      height: laneHeights.get(index) ?? NODE_H,
      steps: built.filter((node) => node.lane === index).length,
    }))
    return {
      nodes: built,
      edges: edgeList,
      width: PAD * 2 + LANE_LABEL_W + widestLane * NODE_W + Math.max(0, widestLane - 1) * COL_GAP,
      height: cursorY - LANE_GAP + PAD,
      legend: [...totals.entries()].sort((a, b) => weightOf(a[0]) - weightOf(b[0]) || b[1] - a[1]),
      lanes: laneInfo,
    }
  }, [observations])

  // Frame the graph on first paint and whenever it changes shape. A long flow
  // is not squeezed to fit: at 0.35 zoom the cards are unreadable, so anything
  // wider than the pane stays at 1:1 and is scrolled instead.
  useEffect(() => {
    const element = canvas.current
    if (element === null || width === 0) return
    const frame = (): void => {
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      setPaneWidth(rect.width)
      // Width only: lanes make the graph taller as turns accumulate, and a
      // height-based fit would shrink a long session to nothing.
      const scale = Math.min(1, rect.width / width)
      setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale)))
      setPan({ x: 0, y: 0 })
    }
    frame()
    if (typeof ResizeObserver !== 'function') return
    const observer = new ResizeObserver(frame)
    observer.observe(element)
    return () => observer.disconnect()
  }, [width, height])

  // An empty graph shows its own state rather than vanishing: a missing section
  // is indistinguishable from a broken plugin.
  if (nodes.length === 0) {
    return (
      <section className="dshgb-flow">
        <header className="dshgb-flow-head">
          <div>
            <h4>{t('flow.title')}</h4>
            <p className="dshgb-flow-note">{t('flow.empty')}</p>
          </div>
        </header>
      </section>
    )
  }

  const selectedNode = nodes.find((node) => node.id === selected)
  const isWide = paneWidth > 0 && width * zoom > paneWidth
  const zoomBy = (factor: number): void => {
    setZoom((value) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value * factor)))
  }
  const fit = (): void => {
    const rect = canvas.current?.getBoundingClientRect()
    if (rect === undefined) return
    setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.min(1, rect.width / width))))
    setPan({ x: 0, y: 0 })
  }

  return (
    <section className="dshgb-flow">
      <header className="dshgb-flow-head">
        <div>
          <h4>{t('flow.title')}</h4>
          <p className="dshgb-flow-note">{t('flow.note')}</p>
        </div>
        <span className="dshgb-flow-meta">{t('flow.meta').replace('{n}', String(nodes.length))}</span>
      </header>

      <div
        className="dshgb-flow-canvas"
        data-centred={isWide ? 'false' : 'true'}
        ref={canvas}
        onPointerDown={(event) => {
          // A press on any control (a node card, the zoom buttons, the detail
          // card) is that control's click, not a pan. The container must not
          // capture the pointer, or the button never receives its click.
          const target = event.target as HTMLElement
          if (target.closest('.dshgb-flow-node, .dshgb-flow-controls, .dshgb-flow-detail, .dshgb-flow-legend') !== null) {
            return
          }
          drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const start = drag.current
          if (start === null) return
          setPan({ x: start.panX + (event.clientX - start.x), y: start.panY + (event.clientY - start.y) })
        }}
        onPointerUp={(event) => {
          drag.current = null
          event.currentTarget.releasePointerCapture(event.pointerId)
        }}
        onWheel={(event) => {
          if (!event.ctrlKey && !event.metaKey) return
          event.preventDefault()
          zoomBy(event.deltaY < 0 ? 1.1 : 0.9)
        }}
      >
        <div
          className="dshgb-flow-stage"
          data-wide={isWide ? 'true' : 'false'}
          style={{
            width,
            height,
            // Always anchored at the stage's own top-left: centring with a
            // translate cut the lane labels off at the left edge. A short graph
            // is centred by the canvas's flex centring instead.
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            // A graph narrower than the pane is centred by shifting its own
            // origin; a wider one starts at the edge so nothing is clipped.
            left: isWide ? 0 : Math.max(0, (paneWidth - width * zoom) / 2),
            top: isWide ? 0 : Math.max(0, ((canvas.current?.clientHeight ?? 0) - height * zoom) / 2),
          }}
        >
          <svg className="dshgb-flow-edges" width={width} height={height} aria-hidden="true">
            <defs>
              <marker
                id="dshgb-flow-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#c7cddb" />
              </marker>
            </defs>
            {edges.map((edge) => {
              const x1 = edge.from.x + NODE_W
              const y1 = edge.from.y + NODE_H / 2
              const x2 = edge.to.x
              const y2 = edge.to.y + NODE_H / 2
              const mid = (x1 + x2) / 2
              return (
                <g key={edge.id}>
                  <path
                    d={`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke="#dfe3ec"
                    strokeWidth="1.8"
                    markerEnd="url(#dshgb-flow-arrow)"
                  />
                </g>
              )
            })}
          </svg>

          {nodes.map((node) => {
            const kind = (node.observation.kind as StepKind | undefined) ?? 'system'
            const style = KIND_STYLE[kind]
            const isSelected = selected === node.id
            const top = heaviest(node.observation.counts)
            return (
              <button
                key={node.id}
                type="button"
                className="dshgb-flow-node"
                style={{
                  left: node.x,
                  top: node.y,
                  width: NODE_W,
                  height: NODE_H,
                  borderColor: isSelected ? style.color : undefined,
                  boxShadow: isSelected ? `0 0 0 3px ${style.bg}, 0 4px 12px rgba(16,24,40,.08)` : undefined,
                }}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => {
                  setSelected(isSelected ? null : node.id)
                  // Nudge the graph so the opened card does not sit on top of
                  // the node the user just clicked.
                  if (!isSelected) setPan((value) => ({ x: value.x - 90, y: value.y }))
                }}
              >
                <span
                  className="dshgb-flow-glyph"
                  style={{ background: style.bg, color: style.color }}
                >
                  <Glyph kind={kind} />
                </span>
                <span className="dshgb-flow-body">
                  <span className="dshgb-flow-kind" style={{ color: style.color }}>
                    {t(KIND_KEY[kind])}
                    {node.observation.error === true && (
                      <span className="dshgb-flow-badge">{t('workflow.detail.errorYes')}</span>
                    )}
                  </span>
                  <span className="dshgb-flow-name">
                    {node.observation.tool ?? t('workflow.detail.noTool')}
                  </span>
                </span>
                <span className="dshgb-flow-count">
                  <span className="dshgb-flow-dot" style={{ background: colorOf(top ?? '') }} />
                  ×{node.observation.total}
                </span>
              </button>
            )
          })}
        </div>

        {lanes.map((lane) => (
          <div
            key={lane.index}
            className="dshgb-flow-lanelabel"
            style={{
              top: (lane.top + lane.height / 2) * zoom + pan.y,
              transform: 'translateY(-50%)',
            }}
            aria-hidden="true"
          >
            <span className="dshgb-flow-lanename">
              {t('flow.turn').replace('{n}', String(lane.number))}
            </span>
            <span className="dshgb-flow-lanemeta">
              {t('flow.steps').replace('{n}', String(lane.steps))}
            </span>
          </div>
        ))}

        <div className="dshgb-flow-legend">
          {(Object.keys(KIND_STYLE) as StepKind[]).map((kind) => (
            <span key={kind} className="dshgb-flow-pill" style={{ color: KIND_STYLE[kind].color }}>
              <span className="dshgb-flow-pilldot" style={{ background: KIND_STYLE[kind].color }} />
              {t(KIND_KEY[kind])}
            </span>
          ))}
        </div>

        <div className="dshgb-flow-controls">
          <button type="button" onClick={() => zoomBy(1.2)} aria-label={t('flow.zoomIn')}>+</button>
          <button type="button" onClick={() => zoomBy(0.8)} aria-label={t('flow.zoomOut')}>−</button>
          <button type="button" onClick={fit} aria-label={t('flow.fit')} className="dshgb-flow-fit">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {selectedNode !== undefined && (
          <aside className="dshgb-flow-detail">
            <header className="dshgb-flow-detailhead">
              <span
                className="dshgb-flow-glyph dshgb-flow-glyph-sm"
                style={{
                  background: KIND_STYLE[(selectedNode.observation.kind as StepKind) ?? 'system'].bg,
                  color: KIND_STYLE[(selectedNode.observation.kind as StepKind) ?? 'system'].color,
                }}
              >
                <Glyph kind={(selectedNode.observation.kind as StepKind) ?? 'system'} />
              </span>
              <span className="dshgb-flow-detailtitle">
                {selectedNode.observation.tool ?? t('workflow.detail.noTool')}
              </span>
              <button
                type="button"
                className="dshgb-flow-close"
                onClick={() => setSelected(null)}
                aria-label={t('workflow.detail.close')}
              >
                ×
              </button>
            </header>
            <dl className="dshgb-flow-props">
              <div>
                <dt>{t('workflow.detail.time')}</dt>
                <dd>{new Date(selectedNode.observation.at).toLocaleTimeString()}</dd>
              </div>
              <div>
                <dt>{t('flow.detail.step')}</dt>
                <dd>
                  {selectedNode.column + 1} / {Math.max(...nodes.map((n) => n.column)) + 1}
                </dd>
              </div>
              <div>
                <dt>{t('workflow.detail.status')}</dt>
                <dd data-error={selectedNode.observation.error === true ? 'true' : undefined}>
                  {selectedNode.observation.error === true
                    ? t('workflow.detail.errorYes')
                    : t('workflow.detail.ok')}
                </dd>
              </div>
            </dl>
            <div className="dshgb-flow-breakdown">
              {Object.entries(selectedNode.observation.counts)
                .sort((a, b) => weightOf(a[0]) - weightOf(b[0]) || b[1] - a[1])
                .map(([category, count]) => {
                  const share =
                    selectedNode.observation.total === 0
                      ? 0
                      : Math.round((count / selectedNode.observation.total) * 100)
                  return (
                    <div key={category} className="dshgb-flow-bar">
                      <span className="dshgb-flow-barlabel">{t(`category.${category}`)}</span>
                      <span className="dshgb-flow-bartrack">
                        <span
                          className="dshgb-flow-barfill"
                          style={{ width: `${Math.max(4, share)}%`, background: colorOf(category) }}
                        />
                      </span>
                      <span className="dshgb-flow-barvalue">×{count}</span>
                    </div>
                  )
                })}
            </div>
          </aside>
        )}
      </div>

      {legend.length > 0 && (
        <dl className="dshgb-flow-totals">
          {legend.map(([category, count]) => (
            <div key={category}>
              <dt>
                <span className="dshgb-flow-dot" style={{ background: colorOf(category) }} />
                {t(`category.${category}`)}
              </dt>
              <dd>×{count}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}