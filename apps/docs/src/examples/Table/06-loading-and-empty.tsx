'use client'

import { Button, EmptyState, TBody, TD, TFoot, TH, THead, TR, Table, TableEmpty, TableLoading, ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { useState } from 'react'

const INVOICES = [
  { id: '2026-118', client: 'Northwind Hotels', due: '14 March', total: '$4,200' },
  { id: '2026-119', client: 'Atlas Studio', due: '21 March', total: '$1,150' },
  { id: '2026-120', client: 'Café Miro', due: '2 April', total: '$860' },
]

/**
 * One table in the three states it will really be in. TableLoading and
 * TableEmpty each take the place of TBody, so the header never moves and tells
 * the reader what will be listed. Set rows to the page size and nothing jumps
 * when the real ones arrive. The empty one says what to do next. The full one
 * closes with TFoot, for a total.
 */
export function Example() {
  const [state, setState] = useState('full')

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <ToggleGroup type="single" size="sm" aria-label="State" value={state} onValueChange={(value) => value && setState(value)}>
        <ToggleGroupItem value="loading">Loading</ToggleGroupItem>
        <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
        <ToggleGroupItem value="full">Full</ToggleGroupItem>
      </ToggleGroup>
      <Table caption="Invoices to be paid">
        <THead>
          <TR>
            <TH>Invoice</TH>
            <TH>Client</TH>
            <TH>Due</TH>
            <TH align="end">Total</TH>
          </TR>
        </THead>
        {state === 'loading' && <TableLoading columns={4} rows={3} label="Loading invoices" />}
        {state === 'empty' && (
          <TableEmpty columns={4}>
            <EmptyState
              size="sm"
              level={3}
              title="Everybody has paid"
              description="Your next invoice will wait here until it is settled."
              action={<Button size="sm" variant="secondary">Write an invoice</Button>}
            />
          </TableEmpty>
        )}
        {state === 'full' && (
          <>
            <TBody>
              {INVOICES.map((invoice) => (
                <TR key={invoice.id}>
                  <TD className="whitespace-nowrap tabular-nums">{invoice.id}</TD>
                  <TD className="whitespace-nowrap text-(--ink)">{invoice.client}</TD>
                  <TD className="whitespace-nowrap">{invoice.due}</TD>
                  <TD align="end" className="tabular-nums">{invoice.total}</TD>
                </TR>
              ))}
            </TBody>
            <TFoot>
              <TR>
                <TD colSpan={3} className="text-(--ink)">To come</TD>
                <TD align="end" className="tabular-nums text-(--ink)">$6,210</TD>
              </TR>
            </TFoot>
          </>
        )}
      </Table>
    </div>
  )
}
