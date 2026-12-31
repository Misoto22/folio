import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'

/**
 * orientation vertical turns the arrow keys with the layout: up and down move,
 * left and right do nothing. Use it for a rail, or for labels too long to sit
 * in a row. fullWidth fills the column instead and gives each segment an equal
 * share, which is the shape for a phone.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-lg flex-wrap items-start gap-8">
      <ToggleGroup type="single" orientation="vertical" defaultValue="all" aria-label="Notify me about">
        <ToggleGroupItem value="all">Everything</ToggleGroupItem>
        <ToggleGroupItem value="mentions">Mentions only</ToggleGroupItem>
        <ToggleGroupItem value="none">Nothing</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" orientation="vertical" defaultValue={['email']} aria-label="Send it by">
        <ToggleGroupItem value="email">Email</ToggleGroupItem>
        <ToggleGroupItem value="push">Push</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" fullWidth defaultValue="monthly" aria-label="Billing">
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
