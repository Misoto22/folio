'use client'

import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { StageCopy } from '@/content/stage-copy'

const FACES = { heading: '--font-heading', sans: '--font-sans', mono: '--font-mono' } as const
type Face = keyof typeof FACES

const LADDER = ['--fs-title', '--fs-lead', '--fs-heading', '--fs-sub', '--fs-item'] as const

interface Heights { cap: number; x: number; base: number }

/** The heading face's own proportions, for the frame before it has been measured. */
const HEIGHTS: Heights = { cap: 0.87, x: 0.7, base: 0.17 }

/** Where a face's lines lie above the foot of its line box, as shares of the em. */
function measure(word: HTMLElement): Heights | undefined {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return
  const { fontFamily, fontWeight } = getComputedStyle(word)
  const em = 100
  context.font = `${fontWeight} ${em}px ${fontFamily}`
  const box = context.measureText('H')
  const base = (em - box.fontBoundingBoxAscent - box.fontBoundingBoxDescent) / 2 + box.fontBoundingBoxDescent
  const above = (letter: string) => (base + context.measureText(letter).actualBoundingBoxAscent) / em
  return { base: base / em, cap: above('H'), x: above('x') }
}

/** Three letters large enough to see how they are built, and the ladder beside them. */
export function TypographyStage({ copy }: { copy: StageCopy['typography'] }) {
  const [face, setFace] = useState<Face>('heading')
  const word = useRef<HTMLSpanElement>(null)
  const [heights, setHeights] = useState(HEIGHTS)

  useEffect(() => {
    let isCurrent = true
    // Measured once the face has arrived, or the lines would fit its fallback.
    void document.fonts?.ready.then(() => {
      const next = isCurrent && word.current && measure(word.current)
      if (next) setHeights(next)
    })
    return () => {
      isCurrent = false
    }
  }, [face])

  return (
    <div className="folio-over-light folio-on-light grid h-full gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div aria-hidden className="folio-letters" style={{ fontFamily: `var(${FACES[face]})` }}>
          <span key={face} ref={word} className="folio-letters-word">{copy.sample}</span>
          <span className="folio-letters-line" style={{ '--at': heights.cap } as CSSProperties}><i>{copy.cap}</i></span>
          <span className="folio-letters-line" style={{ '--at': heights.x } as CSSProperties}><i>{copy.x}</i></span>
          <span className="folio-letters-line" style={{ '--at': heights.base } as CSSProperties}><i>{copy.base}</i></span>
        </div>
        <ToggleGroup type="single" aria-label={copy.label} value={face} onValueChange={(next) => next && setFace(next as Face)}>
          {(Object.keys(FACES) as Face[]).map((id) => (
            <ToggleGroupItem key={id} value={id}>
              {copy.faces[id]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-4 max-lg:hidden">
        {LADDER.map((token) => (
          <div key={token} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-(--rule) pb-3">
            <span className="truncate leading-tight font-semibold text-(--ink)" style={{ fontSize: `var(${token})`, fontFamily: `var(${FACES[face]})` }}>
              Halden
            </span>
            <code className="shrink-0 font-mono text-caption text-(--ink-3-aa)">{token}</code>
          </div>
        ))}
      </div>
    </div>
  )
}
