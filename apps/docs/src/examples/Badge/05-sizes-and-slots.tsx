import { Badge } from '@misoto22/folio'
import { Check, Timer } from '@misoto22/folio/icons'

/**
 * Three sizes, a dot, a glyph, and the solid ground. The dot and the glyph take
 * the colour of the words and are hidden from a screen reader, so the words
 * still have to say the state. Solid is for a badge that sits on top of
 * something else. In a row of text it is louder than the record it describes.
 */
export function Example() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="sm">Small</Badge>
        <Badge>Medium</Badge>
        <Badge size="lg">Large</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="success" icon={Check}>Passed</Badge>
        <Badge tone="warning" icon={Timer}>Waiting</Badge>
        <Badge tone="danger" dot>Failed</Badge>
        <Badge tone="outline" dot>Draft</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="solid">Neutral</Badge>
        <Badge variant="solid" tone="success">Success</Badge>
        <Badge variant="solid" tone="warning">Warning</Badge>
        <Badge variant="solid" tone="danger">Danger</Badge>
      </div>
    </div>
  )
}
