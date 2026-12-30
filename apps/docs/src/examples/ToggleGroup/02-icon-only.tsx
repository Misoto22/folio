import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { RiAlignCenter, RiAlignJustify, RiAlignLeft, RiAlignRight } from '@remixicon/react'

const ALIGNMENTS = [
  { value: 'start', label: 'Align left', icon: RiAlignLeft },
  { value: 'center', label: 'Align centre', icon: RiAlignCenter },
  { value: 'end', label: 'Align right', icon: RiAlignRight },
  { value: 'justify', label: 'Justify', icon: RiAlignJustify },
]

/**
 * Four segments carrying a glyph and no word, for a toolbar where the word
 * would only repeat what the row already says. iconOnly makes the segment square
 * and leaves nothing to name it, so each one needs its own aria-label, and a
 * strip without them announces four unnamed buttons.
 */
export function Example() {
  return (
    <ToggleGroup type="single" defaultValue="start" aria-label="Text alignment">
      {ALIGNMENTS.map(({ value, label, icon: Icon }) => (
        <ToggleGroupItem key={value} value={value} aria-label={label} iconOnly>
          <Icon size={16} aria-hidden />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
