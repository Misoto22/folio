import { Skeleton } from '@misoto22/folio'

/**
 * shimmer sends one light across a plate in place of the pulse. Keep it for a
 * single large plate, a picture or a chart, and leave a page full of lines to
 * the shared pulse. A reader who asks for less motion gets the still plate.
 */
export function Example() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading the photograph" className="w-full max-w-sm">
      <Skeleton shimmer className="aspect-video h-auto w-full rounded-(--radius-lg)" />
    </div>
  )
}
