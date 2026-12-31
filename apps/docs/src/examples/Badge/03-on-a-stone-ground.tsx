import { Badge } from '@misoto22/folio'

/**
 * The same word on a filled ground, three ways. Neutral is translucent ink, so
 * on stone it is one quiet fill on another and hard to pick out. Outline keeps
 * its hairline, and solid stands clear of whatever is under it. Reach for one of
 * those two whenever the badge sits on a filled surface.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-(--radius) bg-(--stone) p-4">
      <Badge>Neutral</Badge>
      <Badge tone="outline">Outline</Badge>
      <Badge variant="solid">Solid</Badge>
    </div>
  )
}
