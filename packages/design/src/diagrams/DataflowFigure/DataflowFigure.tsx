'use client'

import { useId, useMemo } from 'react'
import { liveEdges, useSpecIdentity, warnStageOutOfRange } from '../lib/dev'
import { cellWidth, columnStarts, crossings } from '../lib/columns'
import { DiagramFrame, type FigureBand, type FigureChrome, type FigureModel } from '../lib/frame'
import { inflate, round, TYPE, union, wrapText, type Box } from '../lib/geometry'
import { kindLegend, resolveLegend } from '../lib/legend'
import { FIGURE_CAPTION, NodePlate, plateHeight, plateRoom } from '../lib/marks'
import { renderWires, wiresFor } from '../lib/wires'
import type { DataflowSpec, NodeKind } from '../spec'

const KINDS: NodeKind[] = [
  'frontend',
  'backend',
  'database',
  'cloud',
  'security',
  'messagebus',
  'external',
]

const GRID = { originX: 40, originY: 92, gapX: 72, rowH: 52, nodeH: 74 }

export interface DataflowFigureProps extends FigureChrome {
  spec: DataflowSpec
}

/**
 * A pipeline: where data comes from, what happens to it, and who ends up with
 * it.
 *
 * Structurally close to an architecture map and read for a completely different
 * question, which is why it is a separate renderer rather than a preset. An
 * architecture diagram is read for "what talks to what". A data-flow diagram is
 * read for "what is IN this arrow" — and that question is why `classification`
 * gets its own chip under the label rather than being folded into the
 * wording. `clickstream / PII touch` and `clickstream` are two different facts,
 * and a governance reviewer is looking for the second one.
 *
 * Stages are printed as column headings on a rule across the top. They are the
 * axis of the figure: a node's `stage` is its position along the pipeline, and
 * a reader should be able to answer "how far has this got" by looking up rather
 * than by tracing arrows.
 */
export function DataflowFigure({
  spec,
  className,
  legend = 'auto',
  cards = true,
  heading = true,
  activeIds,
  onSelectNode,
}: DataflowFigureProps) {
  const uid = useId().replace(/:/g, '')
  useSpecIdentity(spec, 'DataflowFigure')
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

function buildModel(
  spec: DataflowSpec,
  uid: string,
  activeIds: string[] | undefined,
  onSelectNode: ((id: string) => void) | undefined,
): FigureModel {
  const colW = cellWidth(spec.nodes)
  const starts = columnStarts(
    Math.max(spec.stages.length, ...spec.nodes.map((node) => node.stage + 1)),
    { origin: GRID.originX, width: colW, gap: GRID.gapX },
    crossings(spec.flows ?? [], new Map(spec.nodes.map((node) => [node.id, { row: node.row, col: node.stage }]))),
  )
  const stageX = (stage: number) => starts[stage] ?? GRID.originX + stage * (colW + GRID.gapX)

  const boxes = new Map<string, Box>()
  const placed = spec.nodes.map((node) => {
    const w = node.width ?? colW
    const lines = wrapText(node.label, TYPE.label, plateRoom(w, Boolean(node.type)), 2)
    const h = plateHeight(lines.length, Boolean(node.sublabel), node.height ?? 0)

    // The stage is an INDEX into the headings, and the x is arithmetic on it
    // rather than a lookup — so a stage nothing declares is drawn a full column
    // past the last heading, under no heading at all.
    if (node.stage < 0 || node.stage >= spec.stages.length) {
      warnStageOutOfRange('DataflowFigure', node.id, node.stage, spec.stages.length)
    }

    const x = stageX(node.stage)
    const y = GRID.originY + node.row * (GRID.rowH + GRID.nodeH) + (node.yOffset ?? 0)

    const box: Box = { x, y, w, h }
    boxes.set(node.id, box)
    return { node, box }
  })

  // Waypoints refer to the author's own grid, not this one — see
  // `Wire.keepWaypoints`. A data-flow specification always places by stage and
  // row, so there is never a case where honouring them would be correct.
  const flows = liveEdges('DataflowFigure', spec.flows, (id) => boxes.has(id))
  const wires = wiresFor(flows, boxes)
  const { paths, labels, reach } = renderWires(wires, uid, { plates: [...boxes.values()] })

  const extent = inflate(union(reach ? [...boxes.values(), reach] : [...boxes.values()]) ?? { x: 0, y: 0, w: 500, h: 240 }, 30)
  const headerY = Math.min(GRID.originY - 30, extent.y + 28)
  const active = activeIds && activeIds.length > 0 ? new Set(activeIds) : null

  const artwork = (
    <>
      {/* Stage headings, on one rule across the whole figure. */}
      <path
        d={`M ${round(extent.x + 14)} ${round(headerY + 8)} H ${round(extent.x + extent.w - 14)}`}
        className="stroke-(--diagram-rule) [stroke-width:1]"
        aria-hidden="true"
      />
      {spec.stages.map((stage, index) => (
        <text
          key={`${stage.label}-${index}`}
          x={round(stageX(index))}
          y={round(headerY)}
          className={FIGURE_CAPTION}
          aria-hidden="true"
        >
          {stage.label}
        </text>
      ))}

      {paths}

      {placed.map(({ node, box }) => (
        <NodePlate
          key={node.id}
          nodeId={node.id}
          box={box}
          label={node.label}
          sublabel={node.sublabel}
          tag={node.tag}
          kind={node.type}
          active={active?.has(node.id)}
          dimmed={active ? !active.has(node.id) : false}
          onSelect={onSelectNode ? () => onSelectNode(node.id) : undefined}
        />
      ))}

      {labels}
    </>
  )

  const used = [...new Set(spec.nodes.map((node) => node.type))]

  // The stages ARE the list's structure. "How far has this got" is the question
  // the axis exists to answer, and it was printed only as headings inside
  // artwork a screen reader is told to skip.
  const inStage = (index: number) =>
    spec.nodes
      .filter((node) => node.stage === index)
      .sort((a, b) => a.row - b.row)
      .map((node) => node.id)

  const stray = spec.nodes
    .filter((node) => node.stage < 0 || node.stage >= spec.stages.length)
    .map((node) => node.id)

  const bands: FigureBand[] = [
    ...spec.stages.map((stage, index) => ({
      kind: 'Stage',
      label: stage.label,
      ids: inStage(index),
    })),
    // Drawn past the last heading, so said that way rather than folded in
    // beside nodes the axis does label.
    ...(stray.length > 0
      ? [{ kind: 'Stage', label: 'outside the declared stages', ids: stray }]
      : []),
  ]

  return {
    extent: { ...extent, y: headerY - 22, h: extent.h + (extent.y - (headerY - 22)) },
    artwork,
    nodes: spec.nodes.map((node) => ({
      id: node.id,
      label: node.label,
      sublabel: node.sublabel,
      kind: node.type,
    })),
    edges: flows.map((flow) => ({
      from: flow.from,
      to: flow.to,
      label: [flow.label, flow.classification].filter(Boolean).join(' — ') || undefined,
    })),
    bands,
    legend: kindLegend(
      resolveLegend(used, spec.meta.legend?.mode, KINDS, spec.meta.legend?.entries),
      spec.meta.legend?.entries,
    ),
  }
}

export default DataflowFigure
