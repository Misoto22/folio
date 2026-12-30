'use client'

import { OverlayContainer, cn } from '@misoto22/folio'
import { TEMPLATE_COMPONENTS } from '@/generated/template-registry'
import { ScaledPreview } from './ScaledPreview'

/** A laptop's content width: every template shows its desktop layout at it. */
const SCREEN = 1200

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
export function TemplateThumb({ templateId, className }: { templateId: string; className?: string }) {
  const Template = TEMPLATE_COMPONENTS[templateId]
  if (!Template) return null

  return (
    <ScaledPreview width={SCREEN} inset={20} className={cn('h-(--thumb-h,--spacing(72)) bg-(--paper-2) pt-5', className)}>
      {(band) => (
        <OverlayContainer container={band}>
          <div className="@container w-full overflow-hidden rounded-t-(--radius-frame) border border-(--rule-2) bg-(--paper) contain-layout">
            <div data-fluid-frame className="[--fluid:1cqi]">
              <Template />
            </div>
          </div>
        </OverlayContainer>
      )}
    </ScaledPreview>
  )
}
