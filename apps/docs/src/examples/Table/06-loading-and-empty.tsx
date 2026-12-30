import { EmptyState, TFoot, TBody, TD, TH, THead, TR, Table, TableEmpty, TableLoading } from '@misoto22/folio'

const HEAD = (
  <THead>
    <TR>
      <TH>Invoice</TH>
      <TH>Client</TH>
      <TH align="end">Total</TH>
    </TR>
  </THead>
)

/**
 * One table in three states: waiting, empty, and full. TableLoading and
 * TableEmpty each take the place of TBody, so the header never moves and tells
 * the reader what will be listed. Set rows to the page size, so nothing jumps
 * when the real ones arrive. The last table closes with TFoot, for a total.
 */
export function Example() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Table caption="Invoices, loading" borders="bordered">
        {HEAD}
        <TableLoading columns={3} rows={2} label="Loading invoices" />
      </Table>
      <Table caption="Invoices, none yet" borders="bordered">
        {HEAD}
        <TableEmpty columns={3}>
          <EmptyState size="sm" level={3} title="No invoices yet" description="The first one you issue appears here." />
        </TableEmpty>
      </Table>
      <Table caption="Invoices" borders="bordered">
        {HEAD}
        <TBody>
          <TR>
            <TD>2024-118</TD>
            <TD>Northwind</TD>
            <TD align="end" className="tabular-nums">$4,200</TD>
          </TR>
          <TR>
            <TD>2024-119</TD>
            <TD>Atlas</TD>
            <TD align="end" className="tabular-nums">$1,150</TD>
          </TR>
        </TBody>
        <TFoot>
          <TR>
            <TD colSpan={2} className="text-(--ink)">Total</TD>
            <TD align="end" className="tabular-nums text-(--ink)">$5,350</TD>
          </TR>
        </TFoot>
      </Table>
    </div>
  )
}
