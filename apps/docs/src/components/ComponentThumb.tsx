'use client'

import { OverlayContainer, cn } from '@misoto22/folio'
import { EXAMPLES } from '@/generated/example-registry'
import { ScaledPreview } from './ScaledPreview'

/**
 * The component itself, running, at the top of its card.
 *
 * A gallery of names and one-line summaries makes a reader open a page to find
 * out what a thing looks like, and then go back. The card answers that where it
 * is asked — with the real component from the real example, because a
 * screenshot goes stale silently and does not follow the reader's theme.
 *
 * Every example is laid out at the same 440px and shrunk from there. Handed the
 * CARD's width instead, a component reflows into it, and what the card showed
 * was the component having a bad time.
 */
export function ComponentThumb({ exampleKey, className }: { exampleKey: string; className?: string }) {
  const Example = EXAMPLES[exampleKey]
  if (!Example) return null

  return (
    <ScaledPreview
      width={440}
      inset={16}
      className={cn('h-(--thumb-h,--spacing(48)) bg-(--paper-2) data-[cropped=true]:pt-6', className)}
    >
      {(band) => (
        <OverlayContainer container={band}>
          <Example />
        </OverlayContainer>
      )}
    </ScaledPreview>
  )
}
