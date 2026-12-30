import { Card, CardBody, CardHeader, CardTitle, Tabs, TabsContent, TabsList, TabsTrigger } from '@misoto22/folio'

/**
 * variant segmented, for a switch that lives inside something. A full-width
 * rule under the strip would cut this card in half; a filled track stays the
 * size of its labels. Keep it to a handful of short ones, and leave the line
 * variant to the tabs that head a page.
 */
export function Example() {
  return (
    <Tabs defaultValue="week" className="w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Deploys</CardTitle>
          <TabsList variant="segmented" aria-label="Period">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardBody>
          <TabsContent value="day" className="pt-0">Three deploys today, none rolled back.</TabsContent>
          <TabsContent value="week" className="pt-0">Twelve deploys this week, one rolled back.</TabsContent>
          <TabsContent value="month" className="pt-0">Forty-one deploys this month, two rolled back.</TabsContent>
        </CardBody>
      </Card>
    </Tabs>
  )
}
