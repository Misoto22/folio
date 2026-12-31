import { Button, ButtonGroup, Separator, ToggleGroup, ToggleGroupItem, Toolbar } from '@misoto22/folio'
import {
  RiAlignCenter,
  RiAlignLeft,
  RiAlignRight,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiBold,
  RiItalic,
  RiUnderline,
} from '@remixicon/react'

/**
 * position inline is a bar at no edge: a small plate that hugs its controls.
 * What belongs together is grouped inside it, and each cluster is the component
 * that matches its behaviour. Undo and redo do something, so they are a
 * ButtonGroup; the marks and the alignment hold a value, so they are
 * ToggleGroups with one tab stop each and the arrow keys inside.
 */
export function Example() {
  return (
    <Toolbar label="Formatting" position="inline">
      <ButtonGroup label="History" variant="ghost" size="sm">
        <Button iconOnly aria-label="Undo">
          <RiArrowGoBackLine size={16} aria-hidden />
        </Button>
        <Button iconOnly aria-label="Redo">
          <RiArrowGoForwardLine size={16} aria-hidden />
        </Button>
      </ButtonGroup>
      <Separator orientation="vertical" weight="edge" className="mx-1 h-5" />
      <ToggleGroup type="multiple" size="sm" defaultValue={['bold']} aria-label="Marks">
        <ToggleGroupItem value="bold" iconOnly aria-label="Bold">
          <RiBold size={16} aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" iconOnly aria-label="Italic">
          <RiItalic size={16} aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" iconOnly aria-label="Underline">
          <RiUnderline size={16} aria-hidden />
        </ToggleGroupItem>
      </ToggleGroup>
      <Separator orientation="vertical" weight="edge" className="mx-1 h-5" />
      <ToggleGroup type="single" size="sm" defaultValue="start" aria-label="Alignment">
        <ToggleGroupItem value="start" iconOnly aria-label="Align left">
          <RiAlignLeft size={16} aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" iconOnly aria-label="Align centre">
          <RiAlignCenter size={16} aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem value="end" iconOnly aria-label="Align right">
          <RiAlignRight size={16} aria-hidden />
        </ToggleGroupItem>
      </ToggleGroup>
    </Toolbar>
  )
}
