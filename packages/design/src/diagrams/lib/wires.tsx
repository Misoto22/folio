import type { ReactNode } from 'react'
import type { EdgeBase, Side, Variant } from '../spec'
import { cn } from '../../lib/cn'
import type { Box } from './geometry'
import { layoutLabel, pickSpot, reachOf, spotsAlong } from './labels'
import { edgeClasses, EdgeLabel, edgeMarker, edgeStroke } from './marks'
import { resolveSides, routeEdge, spreadPorts, type PortUse } from './route'

/** One line to draw, once its two boxes are known. */
export interface Wire {
  edge: EdgeBase & { variant?: Variant | 'return'; classification?: string; note?: string }
  from: Box
  to: Box
  /** Overrides the variant's own stroke weight — a main path drawn heavier. */
  weight?: number
  /** A run is crossing this line now: a light travels along it. */
  running?: boolean
  /** A run has not come this way, and the line waits in the quiet colour. */
  ahead?: boolean
  /** Keeps the middle of both faces, whatever else lands on them: a spine. */
  isCentred?: boolean
  /** An open arrowhead rather than a filled one. */
  open?: boolean
  /**
   * Whether this line's `via` / `channelX` / `channelY` mean anything here.
   *
   * A waypoint is an ABSOLUTE coordinate in whatever space the author's nodes
   * were placed in. When a specification pins its nodes with `pos`, that space
   * is this renderer's space too and the waypoints land exactly where they were
   * meant to. When the nodes are placed from a lane and a column, this renderer
   * chose the coordinates — so the author's waypoints refer to a grid that does
   * not exist here, and following them drags lines across unrelated nodes.
   *
   * So the rule is per line and not per figure: honour the waypoints when both
   * of a line's endpoints were placed absolutely, and route automatically
   * otherwise. Defaults to false, which is the safe half.
   */
  keepWaypoints?: boolean
}

/**
 * Every line in a figure, routed together.
 *
 * Together rather than one at a time, because port spreading is a property of a
 * FACE and not of a line: how far off centre a given arrow sits depends on how
 * many others land on the same face, which no single line can know. Routing
 * them independently is what produces three arrowheads stacked on one point.
 *
 * Lines that pin their own geometry — `via`, a channel, an explicit side — opt
 * out of the spread. An author who placed a line has already answered the
 * question the spread exists to answer, and moving it afterwards makes the
 * control useless.
 *
 * Returns the paths and the labels separately because ORDER IS THE MASK: a
 * label's plate has to be painted over every line in the figure, not merely
 * over its own. Interleaving them puts the third line on top of the first
 * line's label.
 *
 * `reach` is everything the lines and their wording cover, for the frame: a
 * line sent around the outside of the plates is outside their extent too.
 */
export function renderWires(
  wires: Wire[],
  uid: string,
  { plates, rules = [] }: { plates: Box[]; rules?: [number, number][][] },
): { paths: ReactNode; labels: ReactNode; reach: Box | null } {
  const uses: PortUse[] = []

  wires.forEach((wire, index) => {
    const { edge } = wire
    const pinned =
      wire.keepWaypoints === true &&
      Boolean(edge.via?.length || edge.channelX !== undefined || edge.channelY !== undefined)
    if (pinned) return
    // The face this line will REALLY use, not the word "auto". Keyed on the
    // word, every auto-routed line leaving one node counted as sharing a face
    // with every other — so a node with one line going right and one going down
    // had both nudged off centre to make room for each other on a face neither
    // of them was on, and every one of those lines then arrived at a few units
    // out of true and drew a dogleg to cover the difference.
    const [fromSide, toSide] = resolveSides(
      wire.from,
      wire.to,
      edge.fromSide as Side | undefined,
      edge.toSide as Side | undefined,
    )
    const { isCentred } = wire
    uses.push({
      face: `${edge.from}:${fromSide}`,
      ref: `${index}:from`,
      toward: along(wire.to, fromSide),
      isCentred,
    })
    uses.push({
      face: `${edge.to}:${toSide}`,
      ref: `${index}:to`,
      toward: along(wire.from, toSide),
      isCentred,
    })
  })

  const offsets = spreadPorts(uses)

  const stagger = staggerDrops(wires)

  const routed = wires.map((wire, index) => {
    const { edge } = wire
    const keep = wire.keepWaypoints === true
    const fromOffset = offsets.get(`${index}:from`)
    const toOffset = offsets.get(`${index}:to`)
    return {
      wire,
      index,
      route: routeEdge({
        from: wire.from,
        to: wire.to,
        fromSide: edge.fromSide as Side | undefined,
        toSide: edge.toSide as Side | undefined,
        mode: edge.route,
        via: keep ? edge.via : undefined,
        channelX: keep ? edge.channelX : fanChannel(wire, fromOffset, toOffset),
        channelY: keep ? edge.channelY : stagger.get(index),
        fromOffset,
        toOffset,
      }),
    }
  })

  const solid = [...plates]
  const spots = routed.map(({ wire, index, route }) => {
    const { label, classification: chip, note } = wire.edge
    if (!label) return null
    const words = { text: label, chip, note }
    const others = routed.filter((entry) => entry.index !== index).map((entry) => entry.route.points)
    const spot = pickSpot(spotsAlong(route.points, words), words, { solid, lines: [...others, ...rules] })
    solid.push(layoutLabel(spot, words).box)
    return spot
  })

  return {
    reach: reachOf(
      routed.map((entry) => entry.route.points),
      solid.slice(plates.length),
    ),
    paths: (
      <g data-diagram-wires="">
        {routed.map(({ wire, index, route }) => (
          <g
            key={wire.edge.id ?? index}
            className={cn('transition-opacity duration-(--duration-settle)', wire.ahead && 'opacity-35')}
          >
            <path
              d={route.d}
              fill="none"
              data-edge={wire.edge.id}
              markerEnd={`url(#${uid}-${wire.open ? 'arrow-open' : edgeMarker(wire.edge.variant)})`}
              className={edgeClasses(wire.edge.variant)}
              {...edgeStroke(wire.edge.variant, wire.weight)}
            />
            {wire.running && (
              <path
                d={route.d}
                fill="none"
                pathLength={100}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray="0.1 99.9"
                data-running=""
                className="stroke-(--diagram-line-strong) motion-safe:animate-[folio-flow_1.1s_var(--ease)_infinite] motion-reduce:hidden"
              />
            )}
          </g>
        ))}
      </g>
    ),
    labels: (
      <g data-diagram-wire-labels="">
        {routed.map(({ wire, index }) => {
          const spot = spots[index]
          return wire.edge.label && spot ? (
            /* `labelDx` / `labelDy` / `labelAt` are deliberately NOT applied.
               They are collision repairs authored against archify's router,
               measured in the positions THAT router produced — and this one
               does not produce the same collisions, so honouring them moves
               labels off clear ground and onto the nodes they were nudged away
               from. Dropping the nudge and keeping the wording is the reading
               that preserves the meaning; the field stays in the type so a
               specification carrying it still typechecks. */
            <EdgeLabel
              key={wire.edge.id ?? index}
              x={spot.x}
              y={spot.y}
              axis={spot.axis}
              room={spot.length}
              text={wire.edge.label}
              chip={wire.edge.classification}
              note={wire.edge.note}
            />
          ) : null
        })}
      </g>
    ),
  }
}

/** Where a box sits along a face: across it for a top or bottom, down it for a side. */
const along = (box: Box, side: Side): number =>
  side === 'left' || side === 'right' ? box.y + box.h / 2 : box.x + box.w / 2

/** How far from a shared face its lines turn. */
const FAN = 26

/**
 * Where a line turns when one of its ends shares a face with others.
 *
 * Beside that face, so the lines part (or meet) there and each has the rest of
 * the gap to itself. Turning halfway puts every trunk under every label.
 */
function fanChannel(wire: Wire, fromOffset?: number, toOffset?: number): number | undefined {
  const { from, to } = wire
  if ((fromOffset === undefined) === (toOffset === undefined)) return undefined
  const isForward = to.x >= from.x + from.w
  if (!isForward || to.x - (from.x + from.w) < FAN * 4) return undefined
  return fromOffset !== undefined ? from.x + from.w + FAN : to.x - FAN
}

/** The band of a gap that lines leaving one face turn in, as shares of it. */
const DROP_FROM = 0.36
const DROP_TO = 0.68

/**
 * At which height each line turns, where several leave one box downwards and
 * head the same way.
 *
 * On one height they are one line as far as a reader can tell. The furthest
 * target turns first, so that no line passes through another's drop.
 */
function staggerDrops(wires: Wire[]): Map<number, number> {
  const fans = new Map<string, { index: number; reach: number }[]>()
  wires.forEach(({ edge, from, to }, index) => {
    const [fromSide, toSide] = resolveSides(from, to, edge.fromSide as Side | undefined, edge.toSide as Side | undefined)
    const reach = to.x + to.w / 2 - (from.x + from.w / 2)
    if (fromSide !== 'bottom' || toSide !== 'top' || to.y <= from.y + from.h || Math.abs(reach) < FAN) return
    const key = `${edge.from}:${Math.sign(reach)}`
    fans.set(key, [...(fans.get(key) ?? []), { index, reach: Math.abs(reach) }])
  })

  const heights = new Map<number, number>()
  for (const fan of fans.values()) {
    if (fan.length < 2) continue
    const ordered = [...fan].sort((a, b) => b.reach - a.reach)
    ordered.forEach(({ index }, position) => {
      const { from, to } = wires[index]!
      const share = DROP_FROM + ((DROP_TO - DROP_FROM) * position) / (ordered.length - 1)
      heights.set(index, from.y + from.h + (to.y - from.y - from.h) * share)
    })
  }
  return heights
}

/** Resolves an edge's endpoints against a box index, dropping any that dangle. */
export function wiresFor<E extends EdgeBase>(
  edges: E[] | undefined,
  boxes: Map<string, Box>,
  decorate?: (edge: E) => Partial<Wire>,
): Wire[] {
  if (!edges) return []
  const out: Wire[] = []
  for (const edge of edges) {
    const from = boxes.get(edge.from)
    const to = boxes.get(edge.to)
    // A relationship naming a node that is not in the figure is a specification
    // error, and drawing it from nowhere to nowhere would hide that. The
    // figures filter the same edges through `liveEdges` before they get here,
    // so the drop is announced once in development and the summary list agrees
    // with the picture; this guard is what makes that agreement structural
    // rather than a convention every renderer has to remember.
    if (!from || !to) continue
    out.push({ edge, from, to, ...decorate?.(edge) })
  }
  return out
}
