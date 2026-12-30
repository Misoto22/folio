import { Link } from '@misoto22/folio'

/**
 * underline hover, in the one place it is right: a list that already reads as
 * navigation. In a sentence the same setting hides the link from everyone who
 * is not pointing at it, and from everyone on a touch screen for good.
 */
export function Example() {
  return (
    <nav aria-label="Footer example">
      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-3 p-0 text-sm">
        <li>
          <Link href="/changelog" underline="hover" tone="muted">Changelog</Link>
        </li>
        <li>
          <Link href="/licence" underline="hover" tone="muted">Licence</Link>
        </li>
        <li>
          <Link href="https://github.com" underline="hover" tone="muted" external>GitHub</Link>
        </li>
      </ul>
    </nav>
  )
}
