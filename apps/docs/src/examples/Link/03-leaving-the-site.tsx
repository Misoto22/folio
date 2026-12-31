import { Link, Text } from '@misoto22/folio'

/**
 * Two separate facts. external draws the arrow for a link that leaves the site.
 * target decides whether it opens a tab, and only then is the reader told so
 * out loud, because a new tab breaks the Back button and no screen reader
 * mentions it. Most outbound links need the first and not the second.
 */
export function Example() {
  return (
    <div className="flex flex-col gap-3">
      <Text>
        The contrast rule is <Link href="https://www.w3.org/TR/WCAG22/" external>WCAG 1.4.11</Link>.
      </Text>
      <Text>
        Keep your place and{' '}
        <Link href="https://www.w3.org/WAI/ARIA/apg/" external target="_blank">
          open the pattern guide
        </Link>
        .
      </Text>
    </div>
  )
}
