import { Badge, Card, CardBody, CardFooter, CardHeader, CardTitle } from '@misoto22/folio'

/**
 * The bounded surface and the one reversed one, side by side. There is no
 * shadow under either: a card that needs to read as raised is a plate, which
 * separates by reversal because this system has no elevation ramp to raise it
 * with. Spend plate once per screen — a band of them is a band with no ground
 * left to reverse against. Use the card's own parts inside it, too: plate
 * re-points the colours CardTitle, CardBody and CardFooter read, and text that
 * asks for --ink directly is all but invisible on that ground.
 */
export function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Recent deploys</CardTitle>
          <Badge tone="success">green</Badge>
        </CardHeader>
        <CardBody>Twelve releases in the last thirty days, none rolled back.</CardBody>
        <CardFooter>Updated 4 minutes ago</CardFooter>
      </Card>
      <Card variant="plate">
        <CardHeader>
          <CardTitle>The reversed plate</CardTitle>
        </CardHeader>
        <CardBody>
          One per screen. It separates by reversal, because this system has no blur to raise it with.
        </CardBody>
      </Card>
    </div>
  )
}
