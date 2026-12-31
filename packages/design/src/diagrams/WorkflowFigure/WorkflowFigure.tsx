'use client'

import { useId, useMemo } from 'react'
import { cn } from '../../lib/cn'
import { liveEdges, useSpecIdentity, warnUnknownLane } from '../lib/dev'
import { DiagramFrame, type FigureBand, type FigureChrome, type FigureModel } from '../lib/frame'
import { inflate, round, textWidth, TYPE, union, wrapText, type Box } from '../lib/geometry'
import { resolveLegend, variantLegend } from '../lib/legend'
import { BandFrame, FIGURE_CAPTION, NodePlate, plateHeight, plateRoom, plateWidth } from '../lib/marks'
import { edgeRoom } from '../lib/labels'
import { renderWires, wiresFor, type Wire } from '../lib/wires'
import type { StepStatus, Variant, WorkflowEdge, WorkflowEdgeRole, WorkflowGroup, WorkflowSpec } from '../spec'

const VARIANTS: (Variant | 'return')[] = ['default', 'emphasis', 'security', 'dashed']

/**
 * What a ROLE does to the line, where the author did not say it with a variant.
 *
 * `role` is about meaning and `variant` is about drawing, and for three of the
 * five roles the two answers coincide: an asynchronous hop and a path to the
 * exception lane are both the quiet line this system already has. `main` and
 * `branch` are deliberately absent — a main edge is heavier because `mainPath`
 * lists it, and a branch is simply an edge that is not on it, so both are
 * already carried by weight rather than by a second dash pattern.
 *
 * An explicit `variant` always wins: the author drew it on purpose.
 */
const ROLE_VARIANT: Partial<Record<WorkflowEdgeRole, Variant>> = {
  async: 'dashed',
  error: 'dashed',
}

/** How a line is drawn, once its role has had its say. */
const variantOf = (edge: WorkflowEdge): Variant | undefined =>
  edge.variant ?? (edge.role ? ROLE_VARIANT[edge.role] : undefined)

const GRID = {
  /** Between the longest lane name and the first column. */
  railGap: 32,
  originY: 60,
  /** A column is as wide as its widest step needs, between these. */
  minColW: 140,
  maxColW: 216,
  /** Between two columns, until a line between them carries wording. */
  gapX: 56,
  laneH: 88,
  laneGap: 44,
}

/** A step's status, in the summary's words. */
const STATUS_WORD: Record<StepStatus, string> = {
  waiting: 'not started',
  running: 'running',
  done: 'done',
  failed: 'failed',
}

/** What a dashed line is called when every one drawn is the way out of a failure. */
const FAILURE_LABEL = 'If it fails'

export interface WorkflowFigureProps extends FigureChrome {
  spec: WorkflowSpec
}

/**
 * A process: who does what, in what order, and where it can go wrong.
 *
 * Three structures stacked on one grid, and they are three because they answer
 * three different questions a reader brings to a runbook.
 *
 * **Lanes** are rows and answer WHO. Each runs the width of the figure with its
 * name at the near edge. A lane marked `exception` has a ground of its own: it is
 * where the process goes when it fails.
 *
 * **Phases** are columns across every lane and answer WHEN. Printed as captions
 * on one header rule, because a phase is an axis label. **Groups** are frames
 * inside a single lane and answer WHAT BELONGS TOGETHER — a planning loop, an
 * evidence path.
 *
 * THE MAIN PATH IS HEAVIER, and that is the whole hierarchy. `mainPath` lists
 * the node ids a reader should be able to follow without thinking. An edge
 * between two consecutive ids on it is drawn heavier and in the accent unless
 * its own variant says otherwise, which is the one thing that turns fourteen
 * boxes and nineteen arrows into a diagram with a subject. An `error` role goes the other
 * way — dashed and soft — so the exception path recedes without disappearing,
 * and so does `async`. `branch` adds no stroke of its own: a branch is an edge
 * the main path does not list, and that is already the difference on the page.
 *
 * GIVE THE STEPS A `status` AND IT IS ONE RUN rather than the process at rest:
 * finished steps are ticked, a light crosses the line into the step under way,
 * and what has not happened yet recedes. Change the statuses and the figure moves.
 */
export function WorkflowFigure({
  spec,
  className,
  legend = 'auto',
  cards = true,
  heading = true,
  activeIds,
  onSelectNode,
}: WorkflowFigureProps) {
  const uid = useId().replace(/:/g, '')
  useSpecIdentity(spec, 'WorkflowFigure')
  const model = useMemo(
    () => buildModel(spec, uid, activeIds, onSelectNode),
    [spec, uid, activeIds, onSelectNode],
  )

  return (
    <DiagramFrame
      meta={spec.meta}
      model={model}
      cards={spec.cards}
      showCards={cards}
      heading={heading}
      legend={legend}
      uid={uid}
      className={className}
      activeIds={activeIds}
      onSelectNode={onSelectNode}
    />
  )
}

/**
 * Where every column starts and how wide it is.
 *
 * Measured from what the figure says rather than fixed: a column takes the width
 * its widest step needs, and the space after it opens until the wording on a line
 * across it fits INSIDE the line. A fixed pitch gave short steps a wide empty
 * plate and left wording floating over a line too short to hold it.
 */
function columnsOf(spec: WorkflowSpec, railW: number): (col: number) => { x: number; w: number } {
  const last = Math.max(
    0,
    ...spec.nodes.map((node) => node.col),
    ...(spec.phases ?? []).map((phase) => phase.toCol),
    ...(spec.groups ?? []).map((group) => group.toCol),
  )
  const widths = Array.from({ length: last + 1 }, (_, col) =>
    Math.max(
      GRID.minColW,
      ...spec.nodes
        .filter((node) => node.col === col)
        .map((node) =>
          node.width ??
          Math.min(GRID.maxColW, plateWidth(node.label, node.sublabel, Boolean(node.type), Boolean(node.status))),
        ),
    ),
  )
  const at = new Map(spec.nodes.map((node) => [node.id, node]))
  const gaps = widths.map((_, col) =>
    Math.max(
      GRID.gapX,
      ...(spec.edges ?? []).map((edge) => {
        const from = at.get(edge.from)
        const to = at.get(edge.to)
        const isAcross = from && to && from.lane === to.lane && Math.min(from.col, to.col) === col
        return isAcross && Math.abs(from.col - to.col) === 1 && edge.label ? Math.ceil(edgeRoom(edge.label)) : 0
      }),
    ),
  )
  const starts = widths.map((_, col) =>
    widths.slice(0, col).reduce((x, width, index) => x + width + gaps[index]!, railW),
  )
  // A negative column is a specification error with nowhere to go but the first.
  return (col) => ({ x: starts[Math.max(0, col)] ?? railW, w: widths[Math.max(0, col)] ?? GRID.minColW })
}

function buildModel(
  spec: WorkflowSpec,
  uid: string,
  activeIds: string[] | undefined,
  onSelectNode: ((id: string) => void) | undefined,
): FigureModel {
  const railTextW = Math.max(0, ...spec.lanes.map((lane) => textWidth(lane.label, TYPE.band)))
  const railW = railTextW > 0 ? Math.ceil(railTextW) + GRID.railGap : 0
  const columnAt = columnsOf(spec, railW)
  const spanBox = (fromCol: number, toCol: number, y: number, h: number): Box => {
    const from = columnAt(fromCol)
    const to = columnAt(toCol)
    return { x: from.x, y, w: to.x + to.w - from.x, h }
  }

  const laneIndex = new Map(spec.lanes.map((lane, index) => [lane.id, index]))
  const laneY = (index: number) => GRID.originY + index * (GRID.laneH + GRID.laneGap)

  // A lane id nothing declares still resolves to a row — there is nowhere else
  // to put the box — so the only thing that separates "I meant lane 0" from
  // "the renderer gave up" is being told.
  const laneOf = (id: string, owner: string) => {
    const index = laneIndex.get(id)
    if (index !== undefined) return index
    warnUnknownLane('WorkflowFigure', owner, id)
    return 0
  }

  const boxes = new Map<string, Box>()
  const placed = spec.nodes.map((node) => {
    const column = columnAt(node.col)
    const w = node.width ?? column.w
    const lines = wrapText(node.label, TYPE.label, plateRoom(w, Boolean(node.type), Boolean(node.status)), 2)
    const h = plateHeight(lines.length, Boolean(node.sublabel), node.height ?? 0)
    const index = laneOf(node.lane, node.id)

    const box: Box = {
      x: column.x,
      y: laneY(index) + (GRID.laneH - h) / 2 + (node.yOffset ?? 0),
      w,
      h,
    }
    boxes.set(node.id, box)
    return { node, box, lane: index }
  })

  // Consecutive pairs on the main path, so the edge between them can be drawn
  // at the weight that says "follow this one".
  const mainPairs = new Set<string>()
  for (let index = 0; index < (spec.mainPath?.length ?? 0) - 1; index += 1) {
    mainPairs.add(`${spec.mainPath![index]}→${spec.mainPath![index + 1]}`)
  }

  const edges = liveEdges('WorkflowFigure', spec.edges, (id) => boxes.has(id))
  const statusOf = new Map(spec.nodes.map((node) => [node.id, node.status]))
  const wires = wiresFor(edges, boxes, (edge: WorkflowEdge): Partial<Wire> => {
    const onMain = mainPairs.has(`${edge.from}→${edge.to}`)
    const variant = variantOf(edge) ?? (onMain ? 'emphasis' : undefined)
    // A run shows up on a line only where both its ends say so.
    const from = statusOf.get(edge.from)
    const to = statusOf.get(edge.to)
    const isRun = from !== undefined && to !== undefined
    return {
      edge: variant === edge.variant ? edge : { ...edge, variant },
      open: edge.role === 'return',
      running: isRun && to === 'running' && from !== 'waiting' && from !== 'running',
      ahead: isRun && (to === 'waiting' || from === 'waiting' || from === 'running'),
    }
  })
  const { paths, labels, reach } = renderWires(wires, uid, { plates: [...boxes.values()] })

  // Outside its steps by a margin of its own, so the frame and a plate never share an edge.
  const groupBox = (group: WorkflowGroup, index: number) =>
    inflate(spanBox(group.fromCol, group.toCol, laneY(index) + 4, GRID.laneH - 8), 10)
  const isEnteredFromAbove = (group: WorkflowGroup, index: number) =>
    edges.some((edge) => {
      const ends = [edge.from, edge.to].map((id) => placed.find((entry) => entry.node.id === id)!)
      return (
        ends.some((end) => end.lane === index && end.node.col === group.fromCol) &&
        ends.some((end) => end.lane < index)
      )
    })

  // A lane runs the width of the figure, its name at the near edge. Drawn only as
  // wide as its own steps, a lane holding one of them was a box round a box, with
  // its name somewhere else and a hole beside it.
  const right = Math.max(...[...boxes.values()].map((box) => box.x + box.w), railW + GRID.minColW)
  const lanes = spec.lanes.map((lane, index) => ({
    lane,
    index,
    box: { x: -16, y: laneY(index) - 4, w: right + 32, h: GRID.laneH + 8 } as Box,
  }))
  const hasPhases = (spec.phases ?? []).length > 0
  const headerY = GRID.originY - 30

  const drawn = union([...boxes.values(), ...lanes.map((entry) => entry.box), ...(reach ? [reach] : [])]) ?? { x: 0, y: 0, w: 600, h: 300 }
  // What is printed above the first row: a phase's name, or a frame's.
  const hasGroupOnTop = (spec.groups ?? []).some((group) => laneIndex.get(group.lane) === 0)
  const top = Math.min(drawn.y, hasPhases ? headerY - 14 : drawn.y, hasGroupOnTop ? laneY(0) - 26 : drawn.y)
  const extent = inflate({ x: drawn.x, y: top, w: drawn.w, h: drawn.y + drawn.h - top }, 8)
  const active = activeIds && activeIds.length > 0 ? new Set(activeIds) : null

  const artwork = (
    <>
      {/* Phases: one rule per phase, drawn across the columns that phase
          claims. A single rule spanning the figure made `toCol` a field the
          type accepted and the picture could not show — two phases starting in
          the same column printed their captions on top of each other, and a
          phase's extent was not a thing a reader could see. */}
      {(spec.phases ?? []).map((phase) => {
        const span = spanBox(phase.fromCol, Math.max(phase.fromCol, phase.toCol), headerY + 8, 0)
        const dashed = phase.variant === 'security' || phase.variant === 'dashed'
        return (
          <g key={phase.id} data-phase={phase.id} aria-hidden="true">
            <path
              d={`M ${round(span.x)} ${round(span.y)} H ${round(span.x + span.w)}`}
              className={
                phase.variant === 'emphasis'
                  ? 'stroke-(--diagram-rule-hard)'
                  : 'stroke-(--diagram-rule)'
              }
              strokeWidth={phase.variant === 'emphasis' ? 1.6 : 1}
              strokeDasharray={dashed ? '7 4' : undefined}
            />
            <text
              x={round(span.x)}
              y={round(headerY)}
              className={FIGURE_CAPTION}
            >
              {phase.label}
            </text>
          </g>
        )
      })}

      {/* Lanes. The one a failure goes to is the one with a ground of its own. */}
      {lanes.map(({ lane, index, box }) => {
        const isException = lane.variant === 'exception'
        // In a run that has not failed, the lane is only somewhere it could have gone.
        const inside = placed.filter((entry) => entry.lane === index).map((entry) => entry.node.status)
        const isQuiet = inside.length > 0 && inside.every((status) => status === 'waiting')
        const isUnderNormal = index > 0 && !isException && spec.lanes[index - 1]?.variant !== 'exception'
        return (
          <g key={lane.id} aria-hidden="true">
            {isException && (
              <rect
                x={round(box.x)}
                y={round(box.y)}
                width={round(box.w)}
                height={round(box.h)}
                rx={16}
                className={cn(
                  'transition-[fill] duration-(--duration-settle)',
                  isQuiet ? 'fill-(--diagram-node-2)' : 'fill-(--diagram-band)',
                  '[rx:var(--radius-lg)] [ry:var(--radius-lg)]',
                )}
              />
            )}
            {isUnderNormal && (
              <path
                d={`M 0 ${round(laneY(index) - GRID.laneGap / 2)} H ${round(right)}`}
                className="stroke-(--diagram-rule) [stroke-width:1]"
              />
            )}
            <text
              x={0}
              y={round(box.y + box.h / 2 + 4.5)}
              className={cn(FIGURE_CAPTION, isException && !isQuiet && 'fill-(--danger-ink)')}
            >
              {lane.label}
            </text>
          </g>
        )
      })}

      {/* Groups: a frame inside one lane. */}
      {(spec.groups ?? []).map((group) => {
        const index = laneOf(group.lane, group.id)
        return (
          <BandFrame
            key={group.id}
            box={groupBox(group, index)}
            label={group.label}
            labelBelow={isEnteredFromAbove(group, index)}
            dashed={group.variant === 'security'}
          />
        )
      })}

      {paths}

      {placed.map(({ node, box, lane }) => (
        <NodePlate
          key={node.id}
          nodeId={node.id}
          box={box}
          label={node.label}
          sublabel={node.sublabel}
          tag={node.tag}
          kind={node.type}
          status={node.status}
          muted={spec.lanes[lane]?.variant === 'exception'}
          active={active?.has(node.id)}
          dimmed={active ? !active.has(node.id) : false}
          onSelect={onSelectNode ? () => onSelectNode(node.id) : undefined}
        />
      ))}

      {labels}
    </>
  )

  const used = [
    ...new Set(
      edges.map((edge) => variantOf(edge) ?? (mainPairs.has(`${edge.from}→${edge.to}`) ? 'emphasis' : 'default')),
    ),
  ]
  const dashed = edges.filter((edge) => variantOf(edge) === 'dashed')
  const isAllFailure = dashed.length > 0 && dashed.every((edge) => edge.role === 'error')
  const entries = {
    ...(isAllFailure && { dashed: { label: FAILURE_LABEL } }),
    default: { label: 'Next step' },
    ...spec.meta.legend?.entries,
  }

  // The lanes ARE the list's structure, not a phrase repeated on every row.
  // WHO does a step is half of where the step sits, and it was drawn only in a
  // gutter inside artwork a screen reader is told to skip.
  const bands: FigureBand[] = spec.lanes.map((lane, index) => ({
    kind: lane.variant === 'exception' ? 'Exception lane' : 'Lane',
    label: lane.label,
    ids: placed
      .filter((entry) => entry.lane === index)
      .sort((a, b) => a.node.col - b.node.col)
      .map((entry) => entry.node.id),
  }))

  return {
    extent,
    artwork,
    nodes: spec.nodes.map((node) => ({
      id: node.id,
      label: node.label,
      sublabel: node.sublabel,
      kind: node.type,
      detail: node.status && STATUS_WORD[node.status],
    })),
    edges: edges.map((edge) => ({
      from: edge.from,
      to: edge.to,
      label: edge.label,
    })),
    bands,
    // A phase and a group both cut ACROSS the lanes, so neither can be the
    // list's structure without publishing a node twice. They are sentences.
    notes: [
      ...(spec.phases ?? []).map((phase) =>
        span('Phase', phase.label, phase.fromCol, phase.toCol, spec.nodes, ''),
      ),
      ...(spec.groups ?? []).map((group) =>
        span(
          'Group',
          group.label,
          group.fromCol,
          group.toCol,
          spec.nodes.filter((node) => node.lane === group.lane),
          ` in lane ${spec.lanes[laneIndex.get(group.lane) ?? 0]?.label ?? group.lane}`,
        ),
      ),
    ],
    legend: variantLegend(
      resolveLegend(used, spec.meta.legend?.mode, VARIANTS, entries),
      entries,
    ),
  }
}

/** One phase or group, written out: what it covers, and what is inside it. */
function span(
  kind: string,
  label: string,
  fromCol: number,
  toCol: number,
  nodes: { col: number; label: string }[],
  where: string,
): string {
  const inside = nodes.filter((node) => node.col >= fromCol && node.col <= toCol)
  const held = inside.length > 0 ? `: ${inside.map((node) => node.label).join(', ')}` : ''
  return `${kind} ${label} covers columns ${fromCol} to ${toCol}${where}${held}.`
}

export default WorkflowFigure
