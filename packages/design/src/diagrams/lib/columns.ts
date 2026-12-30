/**
 * Column positions on a grid whose gaps are as wide as what passes through them.
 *
 * A fixed gap is right until a line crossing it carries more words than it has
 * room for, and then the wording lies across both plates.
 */
import type { EdgeBase } from '../spec'
import { labelRoom, type LabelWords } from './labels'
import { plateWidth } from './marks'

/** What a line gives up when it has to turn beside others in the same gap. */
const TURN = 28

/** No narrower than a short name wants, no wider than two of its lines need. */
const MIN_CELL = 136
export const MAX_CELL = 184

/** One width for every plate on a grid: the widest that its words ask for. */
export const cellWidth = (
  nodes: { label: string; sublabel?: string; type?: unknown }[],
): number =>
  Math.min(
    MAX_CELL,
    Math.max(MIN_CELL, ...nodes.map((node) => plateWidth(node.label, node.sublabel, Boolean(node.type), false))),
  )

export interface ColumnGrid {
  /** Where the first column starts. */
  origin: number
  width: number
  gap: number
  /** Extra room a gap needs regardless of its lines, by the column before it. */
  extra?: (column: number) => number
}

/** The left edge of each column, `columns` of them. */
export function columnStarts(
  columns: number,
  { origin, width, gap, extra }: ColumnGrid,
  lines: (LabelWords & { fromCol: number; toCol: number; isTurning?: boolean })[],
): number[] {
  const starts = [origin]
  for (let column = 0; column < columns - 1; column += 1) {
    const crossing = lines.filter(
      (line) => Math.min(line.fromCol, line.toCol) === column && Math.abs(line.fromCol - line.toCol) === 1,
    )
    const turn = crossing.some((line) => line.isTurning) ? TURN : 0
    const needed = Math.max(
      gap,
      ...crossing.filter((line) => line.text).map((line) => labelRoom(line) + turn),
    )
    starts.push(starts[column]! + width + needed + (extra?.(column) ?? 0))
  }
  return starts
}

/** The lines of a figure as the columns they run between. */
export function crossings<E extends EdgeBase & { classification?: string; note?: string }>(
  edges: E[],
  cellOf: Map<string, { row: number; col: number }>,
) {
  return edges.flatMap((edge) => {
    const from = cellOf.get(edge.from)
    const to = cellOf.get(edge.to)
    if (!from || !to) return []
    return [
      {
        text: edge.label ?? '',
        chip: edge.classification,
        note: edge.note,
        fromCol: from.col,
        toCol: to.col,
        isTurning: from.row !== to.row,
      },
    ]
  })
}
