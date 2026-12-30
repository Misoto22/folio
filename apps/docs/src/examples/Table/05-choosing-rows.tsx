'use client'

import { Button, TBody, TD, TH, THead, TR, Table, TableSelect, Text } from '@misoto22/folio'
import { useState } from 'react'

const FRAMES = [
  { id: 'f-118', place: 'Kyoto', lens: '35mm' },
  { id: 'f-121', place: 'Lisbon', lens: '50mm' },
  { id: 'f-126', place: 'Reykjavík', lens: '28mm' },
]

/**
 * A checkbox in each row and one in the header. The table holds no selection of
 * its own, because the toolbar above needs the same answer. The header box is
 * indeterminate while only some rows are chosen, which is a different fact from
 * none. Every box names its row, and selected shades that row for the eye.
 */
export function Example() {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set(['f-121']))
  const isAll = chosen.size === FRAMES.length

  const toggle = (id: string) => {
    const next = new Set(chosen)
    if (!next.delete(id)) next.add(id)
    setChosen(next)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex min-h-(--control-h-sm) items-center justify-between gap-4">
        <Text as="span" size="sm" tone="muted" aria-live="polite">
          {chosen.size} selected
        </Text>
        <Button size="sm" variant="secondary" disabled={chosen.size === 0}>
          Export
        </Button>
      </div>
      <Table caption="Frames" borders="bordered" density="compact" hoverRows>
        <THead>
          <TR>
            <TableSelect
              header
              label="Select all frames"
              checked={isAll ? true : chosen.size > 0 ? 'indeterminate' : false}
              onCheckedChange={() => setChosen(isAll ? new Set() : new Set(FRAMES.map((frame) => frame.id)))}
            />
            <TH>Frame</TH>
            <TH>Place</TH>
            <TH align="end">Lens</TH>
          </TR>
        </THead>
        <TBody>
          {FRAMES.map((frame) => (
            <TR key={frame.id} selected={chosen.has(frame.id)}>
              <TableSelect
                label={`Select ${frame.id}`}
                checked={chosen.has(frame.id)}
                onCheckedChange={() => toggle(frame.id)}
              />
              <TD className="font-mono text-xs align-middle">{frame.id}</TD>
              <TD className="align-middle">{frame.place}</TD>
              <TD align="end" className="tabular-nums align-middle">
                {frame.lens}
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  )
}
