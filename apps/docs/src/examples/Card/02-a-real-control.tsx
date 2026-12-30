import { Badge, Button, Card, CardBody, CardFooter, CardHeader, CardLink, CardTitle, Text } from '@misoto22/folio'
import { RiRefreshLine } from '@remixicon/react'

/**
 * A whole card that acts as one target, without an onClick on the box. A Card
 * with a click handler is a div with a click handler: not focusable, not
 * announced, and unreachable by keyboard. CardLink goes round the title and
 * stretches over the box, so what is announced is a link named by the title and
 * the entire card is still the hit area. interactive adds the hover edge and
 * draws the focus ring round the whole card. The button in the footer sits
 * above the link and keeps its own click.
 */
export function Example() {
  return (
    <Card interactive className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">
          <CardLink href="#deployments">api.misoto22.com</CardLink>
        </CardTitle>
        <Badge tone="success">live</Badge>
      </CardHeader>
      <CardBody>
        <Text size="sm">Deployed from main four minutes ago, in 2m 14s.</Text>
      </CardBody>
      <CardFooter layout="row">
        <Button size="sm" variant="secondary" startIcon={<RiRefreshLine />}>Redeploy</Button>
      </CardFooter>
    </Card>
  )
}
