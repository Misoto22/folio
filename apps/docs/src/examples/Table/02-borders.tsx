'use client'

import { TBody, TD, TH, THead, TR, Table, ToggleGroup, ToggleGroupItem, type TableBorders } from '@misoto22/folio'
import { useState } from 'react'

const REGIONS = [
  { name: 'Australia', orders: '1,204', sales: '$48,210', back: '2.1%' },
  { name: 'Japan', orders: '862', sales: '$31,940', back: '0.8%' },
  { name: 'Portugal', orders: '417', sales: '$15,085', back: '3.4%' },
]

/**
 * One table, four ways to rule it. rows is the default and the right answer
 * for reading along a record: one hairline between records and nothing
 * competing with the line the eye is tracking. grid adds the vertical rules a
 * dense numeric table needs; bordered draws an edge around the whole thing, for
 * a table loose on a page rather than inside a card that already has one. There
 * is no zebra striping: a striped row is a second surface competing with the
 * card it sits in.
 */
export function Example() {
  const [borders, setBorders] = useState<TableBorders>('rows')

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <ToggleGroup
        type="single"
        size="sm"
        aria-label="Borders"
        value={borders}
        onValueChange={(value) => value && setBorders(value as TableBorders)}
      >
        <ToggleGroupItem value="rows">Rows</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem value="bordered">Edge</ToggleGroupItem>
        <ToggleGroupItem value="bordered-grid">Both</ToggleGroupItem>
      </ToggleGroup>
      <Table caption="March by region" borders={borders}>
        <THead>
          <TR>
            <TH>Region</TH>
            <TH align="end">Orders</TH>
            <TH align="end">Sales</TH>
            <TH align="end">Sent back</TH>
          </TR>
        </THead>
        <TBody>
          {REGIONS.map((region) => (
            <TR key={region.name}>
              <TD>{region.name}</TD>
              <TD align="end" className="tabular-nums">{region.orders}</TD>
              <TD align="end" className="tabular-nums">{region.sales}</TD>
              <TD align="end" className="tabular-nums">{region.back}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  )
}
