'use client'

import { Button, TBody, TD, TH, THead, TR, Table, TableSelect, Text } from '@misoto22/folio'
import { useState } from 'react'
import { ProductImage } from '@/components/ProductImage'

const ORDERS = [
  { id: '4417', buyer: 'Ines Roy', item: 'lamp', to: 'Fremantle', grams: 1900 },
  { id: '4416', buyer: 'Kai Jones', item: 'speaker', to: 'Osaka', grams: 3400 },
  { id: '4415', buyer: 'Mina Hart', item: 'carafe', to: 'Lisbon', grams: 1200 },
  { id: '4413', buyer: 'Ada Lin', item: 'lamp', to: 'Taipei', grams: 1900 },
] as const

/**
 * A checkbox in each row and one in the header. The table holds no selection of
 * its own, because the bar above needs the same answer: how many labels, and
 * what they weigh. The header box is indeterminate while only some rows are
 * chosen, which is a different fact from none. Every box names its row, and
 * selected shades that row for the eye.
 */
export function Example() {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set(['4417', '4415']))
  const isAll = chosen.size === ORDERS.length
  const grams = ORDERS.reduce((sum, order) => (chosen.has(order.id) ? sum + order.grams : sum), 0)

  const toggle = (id: string) => {
    const next = new Set(chosen)
    if (!next.delete(id)) next.add(id)
    setChosen(next)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Text tone="strong" className="m-0 font-medium">Ready to pack</Text>
          <Text size="sm" tone="muted" className="m-0 tabular-nums" aria-live="polite">
            {chosen.size} of {ORDERS.length} chosen, {(grams / 1000).toFixed(1)} kg
          </Text>
        </div>
        <Button disabled={chosen.size === 0}>Print labels</Button>
      </div>
      <Table caption="Orders ready to pack" density="compact" hoverRows>
        <THead>
          <TR>
            <TableSelect
              header
              label="Choose every order"
              checked={isAll ? true : chosen.size > 0 ? 'indeterminate' : false}
              onCheckedChange={() => setChosen(isAll ? new Set() : new Set(ORDERS.map((order) => order.id)))}
            />
            <TH>Order</TH>
            <TH>Goes to</TH>
            <TH align="end">Weight</TH>
          </TR>
        </THead>
        <TBody>
          {ORDERS.map((order) => (
            <TR key={order.id} selected={chosen.has(order.id)}>
              <TableSelect
                label={`Choose order ${order.id}`}
                checked={chosen.has(order.id)}
                onCheckedChange={() => toggle(order.id)}
              />
              <TD className="align-middle">
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <ProductImage id={order.item} isSmall className="size-10 shrink-0" />
                  <span className="text-(--ink)">{order.buyer}</span>
                  <span className="tabular-nums text-(--ink-3-aa) max-sm:hidden">{order.id}</span>
                </span>
              </TD>
              <TD className="align-middle whitespace-nowrap">{order.to}</TD>
              <TD align="end" className="align-middle whitespace-nowrap tabular-nums">{(order.grams / 1000).toFixed(1)} kg</TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  )
}
