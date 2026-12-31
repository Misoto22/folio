'use client'

import { Button, Card } from '@misoto22/folio'
import { useState } from 'react'
import { ProductImage } from '@/components/ProductImage'
import type { StageCopy } from '@/content/stage-copy'

/** Multiples of `--spacing`, the one step every gap is counted in. */
const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12] as const
const PIXELS = 4

/** The steps as a stair; stand on one and the card beside it takes that much room. */
export function SpaceStage({ copy }: { copy: StageCopy['space'] }) {
  const [step, setStep] = useState<number>(5)
  const room = `calc(var(--spacing) * ${step})`
  return (
    <div className="folio-stage-split">
      <div role="group" aria-label={copy.label} className="folio-over-light folio-on-light folio-stair">
        {STEPS.map((size, index) => (
          <button
            key={size}
            type="button"
            aria-pressed={step === size}
            onClick={() => setStep(size)}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setStep(size)}
            style={{ height: `${18 + index * 9.5}%` }}
            className="folio-stair-step"
          >
            <span className="font-mono text-caption">{size * PIXELS}</span>
          </button>
        ))}
      </div>
      <div className="grid place-items-center p-6 sm:p-10">
        <Card inert className="flex w-full max-w-64 flex-col transition-[padding,gap] duration-(--duration-settle) ease-(--spring)" style={{ padding: room, gap: room }}>
          <div className="aspect-[4/3] overflow-hidden rounded-(--radius) bg-(--control-fill)">
            <ProductImage id="lamp" className="size-full" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between gap-3 text-body font-semibold text-(--ink)">
              {copy.title}
              <span>{copy.price}</span>
            </span>
            <span className="text-meta text-(--ink-3-aa)">{copy.note}</span>
          </div>
          <Button size="sm">{copy.add}</Button>
        </Card>
      </div>
    </div>
  )
}
