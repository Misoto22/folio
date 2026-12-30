'use client'

import { Slider } from '@misoto22/folio'
import { useState, type CSSProperties } from 'react'
import type { StageCopy } from '@/content/stage-copy'

const OUTER = 96
const LAYERS = 5
/** The gap a frame of this size is opened at. */
const GAP = 16

/** Corners inside corners: each inner radius is the outer one less the gap. */
export function ShapeStage({ copy }: { copy: StageCopy['shape'] }) {
  const [gap, setGap] = useState(GAP)
  const radii = Array.from({ length: LAYERS }, (_, index) => Math.max(0, OUTER - gap * index))
  return (
    <div className="folio-over-light folio-on-light folio-stage-split">
      <div aria-hidden className="folio-nest">
        {radii.map((radius, index) => (
          <span key={index} className="folio-nest-layer" style={{ '--r': `${radius}px`, '--inset': `${gap * index}px`, '--step': index } as CSSProperties}>
            <code className="font-mono text-caption">{radius}</code>
          </span>
        ))}
      </div>
      <div className="flex flex-col justify-center gap-8 p-6 sm:p-10">
        <p className="m-0 font-heading text-title leading-tight font-semibold tracking-tight text-(--ink)">{copy.rule}</p>
        <Slider label={copy.gap} min={6} max={24} step={1} value={[gap]} onValueChange={([next]) => setGap(next ?? GAP)} />
        <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 font-mono text-meta text-(--ink-2) tabular-nums">
          <span>{copy.outer} {OUTER}</span>
          {radii.slice(1).map((radius, index) => (
            <span key={index}>{radius}</span>
          ))}
        </p>
      </div>
    </div>
  )
}
