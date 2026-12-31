'use client'

import { useState } from 'react'
import { LazySpecimen } from '@/components/LazyThumbs'
import type { StageCopy } from '@/content/stage-copy'

/** Say what has to happen, and see what should open. */
export function ChoosingStage({ copy }: { copy: StageCopy['choosing'] }) {
  const [slug, setSlug] = useState(copy.asks[0]!.slug)
  return (
    <div className="folio-stage-split" data-wide="">
      <div role="group" aria-label={copy.label} className="folio-over-light folio-on-light flex flex-col justify-center gap-1 p-6 sm:p-8">
        <p className="m-0 pb-4 font-heading text-section font-semibold text-(--ink)">{copy.label}</p>
        {copy.asks.map((option) => (
          <button
            key={option.slug}
            type="button"
            aria-pressed={slug === option.slug}
            onClick={() => setSlug(option.slug)}
            className="min-h-11 cursor-pointer rounded-(--radius) px-3 py-2 text-start text-body text-(--ink-2) pressable hover:bg-(--quiet-fill) hover:text-(--ink) aria-pressed:bg-(--quiet-fill-hover) aria-pressed:font-medium aria-pressed:text-(--ink)"
          >
            {option.ask}
          </button>
        ))}
      </div>
      <div className="p-3 [--inset:--spacing(3)]">
        <div className="folio-inset h-full min-h-88 overflow-hidden">
          <LazySpecimen key={slug} slug={slug} width={560} className="h-full" />
        </div>
      </div>
    </div>
  )
}
