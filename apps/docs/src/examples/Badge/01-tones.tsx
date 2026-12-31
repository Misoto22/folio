import { Badge } from '@misoto22/folio'
import { RiAlertLine, RiCheckLine, RiCloseLine } from '@remixicon/react'

/**
 * Every tone the badge has, with the neutral default first. Leave it at neutral
 * unless the badge names a STATE. The three status tones and accent, for what
 * is new or chosen, are the only chroma this system spends, and a badge that is
 * red because the page wanted red is the thing the scale exists to prevent.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>12</Badge>
      <Badge tone="outline">Draft</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="success" icon={RiCheckLine}>Deployed</Badge>
      <Badge tone="warning" icon={RiAlertLine}>Degraded</Badge>
      <Badge tone="danger" icon={RiCloseLine}>Failed</Badge>
    </div>
  )
}
