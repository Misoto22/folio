import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'

/**
 * variant="joined" makes one bar of the segments and fills the chosen one, for
 * an answer in a form rather than a view of a page. A single choice in it
 * cannot be pressed off again: a question that has been answered stays
 * answered.
 */
export function Example() {
  return (
    <ToggleGroup type="single" variant="joined" defaultValue="metric" aria-label="Units">
      <ToggleGroupItem value="metric">Metric</ToggleGroupItem>
      <ToggleGroupItem value="imperial">Imperial</ToggleGroupItem>
      <ToggleGroupItem value="both">Both</ToggleGroupItem>
    </ToggleGroup>
  )
}
