import { Button, ToggleGroup, ToggleGroupItem } from '@misoto22/folio'

const SIZES = ['sm', 'md', 'lg'] as const

/**
 * The strip is measured, not the segment: 36, 44 and 48px over all, the heights
 * a Button and an Input use. A strip beside a button at the same size therefore
 * lines up with it at both edges, which is what the third column shows.
 */
export function Example() {
  return (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <ToggleGroup type="single" size={size} defaultValue="day" aria-label={`Range, ${size}`}>
            <ToggleGroupItem value="day">Day</ToggleGroupItem>
            <ToggleGroupItem value="week">Week</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup type="multiple" size={size} defaultValue={['open']} aria-label={`Status, ${size}`}>
            <ToggleGroupItem value="open">Open</ToggleGroupItem>
            <ToggleGroupItem value="closed">Closed</ToggleGroupItem>
          </ToggleGroup>
          <Button size={size} variant="outline">
            Apply
          </Button>
        </div>
      ))}
    </div>
  )
}
