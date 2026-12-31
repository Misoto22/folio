'use client'

import { useRef, type CSSProperties } from 'react'
import { useLean } from '@/lib/lean'
import type { StageCopy } from '@/content/stage-copy'

/** What each layer is made of: the very tokens the page documents. */
const SHEETS = [
  { fill: '--paper', shadow: 'none', token: '--paper' },
  { fill: '--raised', shadow: 'var(--card-shadow-hover)', token: '--card-shadow' },
  { fill: '--panel-bg', shadow: 'var(--panel-lift)', token: '--panel-lift' },
  { fill: '--raised', shadow: 'var(--panel-lift)', token: '--z-modal' },
] as const

/** The four layers pulled apart, so what lies between them can be seen. */
export function ElevationStage({ copy }: { copy: StageCopy['elevation'] }) {
  const stack = useRef<HTMLDivElement>(null)
  useLean(stack)
  return (
    <div className="folio-stage-split">
      <div ref={stack} aria-hidden className="folio-layers">
        {SHEETS.map(({ fill, shadow }, index) => (
          <span key={index} className="folio-layer" style={{ '--step': index, background: `var(${fill})`, boxShadow: shadow } as CSSProperties}>
            <span className="folio-layer-line" />
            <span className="folio-layer-line" />
            <span className="folio-layer-line" />
          </span>
        ))}
      </div>
      <ol aria-label={copy.label} reversed className="folio-over-light folio-on-light m-0 flex list-none flex-col-reverse justify-center gap-6 p-6 sm:p-10">
        {copy.layers.map((name, index) => (
          <li key={name} className="folio-arrive flex items-baseline justify-between gap-4 border-b border-(--rule) pb-3" style={{ '--step': index } as CSSProperties}>
            <span className="font-heading text-section font-semibold text-(--ink)">{name}</span>
            <code className="font-mono text-caption text-(--ink-3-aa)">{SHEETS[index]!.token}</code>
          </li>
        ))}
      </ol>
    </div>
  )
}
