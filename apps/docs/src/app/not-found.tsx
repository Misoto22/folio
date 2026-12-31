import { ERROR_ACTION_CLASS, ErrorState } from '@misoto22/folio'
import Link from 'next/link'

export default function NotFound() {
  return (
    // On the page's light like every other opening, so in the light's own ink.
    <div className="folio-over-light folio-on-light">
      <ErrorState
        className="min-h-[60vh] bg-transparent pt-0"
        code="404"
        heading="No such page"
        message="It may have been renamed, or it may never have existed. The component index is the fastest way back."
        action={
          <Link href="/components/" className={ERROR_ACTION_CLASS}>
            All components
          </Link>
        }
      />
    </div>
  )
}
