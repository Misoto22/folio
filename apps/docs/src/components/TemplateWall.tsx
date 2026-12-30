import { TEMPLATES } from '@/content/templates'
import { LazyTemplateThumb } from './LazyThumbs'

/** Three columns of two: enough to run off every edge, few enough to run live. */
const COLUMNS = [0, 2, 4] as const

/**
 * The templates standing behind their own page's title, tilted away and
 * drifting past each other. They are the screens themselves, so the wall wears
 * whichever theme is on.
 */
export function TemplateWall() {
  return (
    <div aria-hidden className="folio-wall">
      <div className="folio-wall-tilt">
        {COLUMNS.map((start, index) => (
          <div key={start} className="folio-wall-column" data-back={index % 2 || undefined}>
            {TEMPLATES.slice(start, start + 2).map((template) => (
              <div key={template.id} className="folio-wall-screen">
                <LazyTemplateThumb templateId={template.id} className="bg-transparent" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
