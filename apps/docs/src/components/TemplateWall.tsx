import type { CSSProperties } from 'react'
import { TEMPLATES } from '@/content/templates'
import { LazyTemplateThumb } from './LazyThumbs'

/** Three, so each is still a screen a reader can make out. */
const SCREENS = [2, 1, 0] as const

/**
 * Three of the templates standing beside their own page's title. They are the
 * screens themselves, so they wear whichever theme is on.
 */
export function TemplateWall() {
  return (
    <div aria-hidden className="folio-wall">
      {SCREENS.map((pick, at) => (
        <div key={pick} className="folio-wall-screen" style={{ '--at': at } as CSSProperties}>
          <LazyTemplateThumb templateId={TEMPLATES[pick]!.id} isBare />
        </div>
      ))}
    </div>
  )
}
