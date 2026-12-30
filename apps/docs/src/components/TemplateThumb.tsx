'use client'

import { OverlayContainer, cn } from '@misoto22/folio'
import { templateFor } from '@/generated/template-registry'
import { useLocale } from '@/i18n/useLocale'
import { ScaledPreview } from './ScaledPreview'

/** A laptop's content width: every template shows its desktop layout at it. */
const SCREEN = 1200

/** The band between a card's edge and the screen in it. `--inset` below says the same. */
const INSET = 12

/**
 * A template, running, at the size of a card.
 *
 * The gallery used to describe fourteen screens in words. A screen is a
 * picture, and which of them a reader wants is decided by looking.
 *
 * The box is a query container and carries its own fluid ramp, exactly as
 * `TemplateFrame` does, so the thumbnail is the desktop layout shrunk rather
 * than the phone layout enlarged.
 */
export interface TemplateThumbProps {
  templateId: string
  className?: string
  /** The screen alone, edge to edge, for a frame that is its own. */
  isBare?: boolean
}

export function TemplateThumb({ templateId, className, isBare = false }: TemplateThumbProps) {
  const locale = useLocale()
  const Template = templateFor(templateId, locale)
  if (!Template) return null

  return (
    <ScaledPreview width={SCREEN} inset={isBare ? 0 : INSET} className={cn('h-(--thumb-h,--spacing(72)) content-start', !isBare && 'bg-(--paper-2) pt-3', className)}>
      {(band) => (
        <OverlayContainer container={band}>
          <div className={cn(
              '@container w-full overflow-hidden bg-(--paper) contain-layout',
              // A bare one ends where its frame does. The rest of the screen was
              // cut off and still there, under whatever stood below the frame.
              isBare ? 'aspect-16/11' : 'folio-inset [--inset:calc(--spacing(3))] border border-(--rule-2)',
            )}
          >
            <div data-fluid-frame className="[--fluid:1cqi]">
              <Template />
            </div>
          </div>
        </OverlayContainer>
      )}
    </ScaledPreview>
  )
}
