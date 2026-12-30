import { Card, CardFooter, CardHeader, CardTitle, ScrollShadow } from '@misoto22/folio'

const RELEASES = Array.from({ length: 14 }, (_, index) => ({
  version: `0.${24 - index}.0`,
  note: index % 3 === 0 ? 'Tokens and themes' : index % 3 === 1 ? 'Fixes' : 'New components',
}))

/**
 * A list longer than its card. The bottom edge fades because there is more under
 * it, the top does not until you have scrolled, and at the end the bottom comes
 * back sharp. The height goes on className: without one the box grows to fit
 * and nothing ever fades.
 */
export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Releases</CardTitle>
      </CardHeader>
      <ScrollShadow label="Releases" className="mt-3 max-h-52 px-5">
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-sm">
          {RELEASES.map((release) => (
            <li key={release.version} className="flex justify-between gap-4">
              <span className="tabular-nums text-(--ink)">{release.version}</span>
              <span className="text-(--ink-3-aa)">{release.note}</span>
            </li>
          ))}
        </ul>
      </ScrollShadow>
      <CardFooter className="pt-4">Fourteen releases this year</CardFooter>
    </Card>
  )
}
