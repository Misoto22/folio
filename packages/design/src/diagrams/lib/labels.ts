/**
 * Where a line's wording goes, and how much room it takes when it gets there.
 *
 * The figure places every label before it draws any, because a label is only in
 * the right place relative to everything else: the plates it must not cover,
 * the other lines its mask would break, and the wording already set down.
 */
import { inflate, textWidth, TYPE, union, type Box } from './geometry'

/** How much line has to stay visible either side of its wording to read as a line. */
const EDGE_LEAD = 18
const LABEL_H = 16
const NOTE_H = 14
const CHIP_H = 18
const CHIP_PAD = 16

export interface LabelWords {
  text: string
  chip?: string
  note?: string
}

export interface LabelSpot {
  x: number
  y: number
  axis: 'x' | 'y'
  /** How long the straight run under the wording is. */
  length: number
}

export interface LabelLayout {
  /** The centre of each printed row. */
  textY: number
  noteY: number
  chipY: number
  /** Everything the label covers, its mask included. */
  box: Box
}

/** The room a line needs between two plates for its wording to sit on it. */
export const edgeRoom = (text: string): number => textWidth(text, TYPE.edge) + 10 + EDGE_LEAD * 2

/** The same, for wording that carries a chip or a note under it. */
export function labelRoom({ text, chip, note }: LabelWords): number {
  return Math.ceil(
    Math.max(
      edgeRoom(text),
      chip ? textWidth(chip, TYPE.chip) + CHIP_PAD + EDGE_LEAD * 2 : 0,
      note ? textWidth(note, TYPE.chip) + 10 + EDGE_LEAD * 2 : 0,
    ),
  )
}

/**
 * The rows of one label around its line.
 *
 * On a horizontal run the line passes under the wording and over the chip, so
 * neither hides it; plain wording with room to spare is set into the line. On a
 * vertical run the rows stack, centred on the line.
 */
export function layoutLabel({ x, y, axis, length }: LabelSpot, words: LabelWords): LabelLayout {
  const { text, chip, note } = words
  const w = Math.max(
    textWidth(text, TYPE.edge) + 10,
    note ? textWidth(note, TYPE.chip) + 10 : 0,
    chip ? textWidth(chip, TYPE.chip) + CHIP_PAD : 0,
  )

  let top: number
  let textY: number
  let noteY: number
  let chipY: number
  let bottom: number
  if (axis === 'y') {
    const h = LABEL_H + (note ? NOTE_H : 0) + (chip ? CHIP_H + 4 : 0)
    top = y - h / 2
    textY = top + LABEL_H / 2
    noteY = top + LABEL_H + NOTE_H / 2
    chipY = top + h - CHIP_H / 2
    bottom = top + h
  } else if (chip || length < edgeRoom(text)) {
    noteY = y - 11
    textY = note ? noteY - LABEL_H + 1 : y - 12
    chipY = y + 15
    top = textY - LABEL_H / 2
    bottom = chip ? chipY + CHIP_H / 2 : y - 4
  } else {
    textY = y
    noteY = y + LABEL_H / 2 + NOTE_H / 2
    chipY = y
    top = y - LABEL_H / 2
    bottom = note ? noteY + NOTE_H / 2 : y + LABEL_H / 2
  }

  return { textY, noteY, chipY, box: { x: x - w / 2, y: top, w, h: bottom - top } }
}

export interface Obstacles {
  /** What a label must never cover: a node, or wording already placed. */
  solid: Box[]
  /** Lines a mask would break. */
  lines: [number, number][][]
}

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** Every straight run of a polyline, as a box with no thickness. */
const runs = (points: [number, number][]): Box[] =>
  points.slice(1).map(([bx, by], index) => {
    const [ax, ay] = points[index]!
    return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(ax - bx) + 0.1, h: Math.abs(ay - by) + 0.1 }
  })

/** The first spot that covers nothing, or the one that covers least. */
export function pickSpot(spots: LabelSpot[], words: LabelWords, { solid, lines }: Obstacles): LabelSpot {
  const segments = lines.flatMap(runs)
  let best = spots[0]!
  let least = Infinity

  spots.forEach((spot, order) => {
    const { box } = layoutLabel(spot, words)
    const cost =
      order * 0.1 +
      solid.filter((other) => overlaps(box, other)).length * 100 +
      segments.filter((other) => overlaps(box, other)).length * 10 +
      // Wording longer than the run it names hides the run's own ends.
      (spot.axis === 'y' && box.h > spot.length - 12 ? 5 : 0)
    if (cost < least) {
      least = cost
      best = spot
    }
  })

  return best
}

/** The stops along each run of a line, the middle first. */
const STOPS = [0.5, 0.36, 0.64, 0.25, 0.75]

/**
 * The places a routed line could carry its wording, the most natural first: a
 * horizontal run with room for it, then whichever run is longest.
 */
export function spotsAlong(points: [number, number][], words: LabelWords): LabelSpot[] {
  const room = labelRoom(words)
  const segments = points
    .slice(1)
    .map((b, index) => {
      const a = points[index]!
      const axis: 'x' | 'y' = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 'x' : 'y'
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      return { a, b, axis, length, roomy: axis === 'x' && length >= room }
    })
    .sort((a, b) => Number(b.roomy) - Number(a.roomy) || b.length - a.length)

  return segments.flatMap(({ a, b, axis, length }) =>
    STOPS.map((stop) => ({
      x: a[0] + (b[0] - a[0]) * stop,
      y: a[1] + (b[1] - a[1]) * stop,
      axis,
      length,
    })),
  )
}

/** Everything a set of lines and labels covers, for the frame to hold. */
export const reachOf = (lines: [number, number][][], labels: Box[]): Box | null =>
  union([...lines.flatMap(runs).map((run) => inflate(run, 2)), ...labels])
