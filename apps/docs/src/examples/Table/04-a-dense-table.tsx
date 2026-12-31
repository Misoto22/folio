import { TBody, TD, TH, THead, TR, Table } from '@misoto22/folio'

const STOCK = [
  { name: 'Halden lamp, opal', sydney: 42, porto: 18, onOrder: 60, weekly: 21, lasts: 2.9 },
  { name: 'Halden lamp, sand', sydney: 6, porto: 3, onOrder: 0, weekly: 14, lasts: 0.6 },
  { name: 'Shelf speaker', sydney: 88, porto: 51, onOrder: 0, weekly: 33, lasts: 4.2 },
  { name: 'Stoneware carafe', sydney: 120, porto: 74, onOrder: 200, weekly: 53, lasts: 3.7 },
]

/**
 * A dense table with row headers and its caption printed. Pass scope="row" on
 * each row’s first cell: TH writes scope="col" and your props are spread after
 * it, so the override lands, and without it every row header claims to head a
 * column. The one number to act on is the only one in colour. Nothing here
 * reflows on a phone: the region scrolls sideways, and many columns at 375px
 * want a different presentation, not a smaller font.
 */
export function Example() {
  return (
    <Table caption="Stock on Monday" showCaption density="compact">
      <THead>
        <TR>
          <TH>Product</TH>
          <TH align="end">Sydney</TH>
          <TH align="end">Porto</TH>
          <TH align="end">On order</TH>
          <TH align="end">Sold a week</TH>
          <TH align="end">Lasts</TH>
        </TR>
      </THead>
      <TBody>
        {STOCK.map((item) => (
          <TR key={item.name}>
            <TH scope="row" className="whitespace-nowrap">{item.name}</TH>
            <TD align="end" className="tabular-nums">{item.sydney}</TD>
            <TD align="end" className="tabular-nums">{item.porto}</TD>
            <TD align="end" className="tabular-nums">{item.onOrder || '—'}</TD>
            <TD align="end" className="tabular-nums">{item.weekly}</TD>
            <TD align="end" className="tabular-nums whitespace-nowrap">
              <span className={item.lasts < 1 ? 'font-medium text-(--danger-ink)' : undefined}>
                {item.lasts} weeks
              </span>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  )
}
