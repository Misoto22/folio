import { Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardMedia, CardTitle } from '@misoto22/folio'

/**
 * Every part in order: media, header, body, footer. CardMedia runs to the edges
 * and holds its ratio before the file arrives, so a grid of these does not jump.
 * The title and its description go in one element, because the header sets its
 * children side by side. layout row is what gives a pair of buttons their gap.
 */
export function Example() {
  return (
    <Card className="w-full max-w-sm">
      <CardMedia ratio="2 / 1">
        <img
          alt=""
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100'%3E%3Crect width='200' height='100' fill='%238a8a86'/%3E%3Ccircle cx='150' cy='34' r='12' fill='%23d8d8d4'/%3E%3Cpath d='M0 100 60 42l34 32 24-20 82 46z' fill='%233f3f3d'/%3E%3C/svg%3E"
        />
      </CardMedia>
      <CardHeader>
        <div>
          <CardTitle>Atlas</CardTitle>
          <CardDescription>Every photograph, placed on a map.</CardDescription>
        </div>
      </CardHeader>
      <CardBody>Four hundred frames from eleven countries, with the date and lens for each.</CardBody>
      <CardFooter layout="row">
        <Button size="sm">Open</Button>
        <Button size="sm" variant="secondary">Share</Button>
      </CardFooter>
    </Card>
  )
}
