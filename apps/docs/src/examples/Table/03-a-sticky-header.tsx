import { Badge, TBody, TD, TH, THead, TR, Table } from '@misoto22/folio'

const BUYERS = ['Ines Roy', 'Kai Jones', 'Mina Hart', 'Leo Park', 'Ada Lin', 'Tomás Reis', 'Yuki Mori']
const TOTALS = [148, 54, 232, 296, 38, 202, 108, 464]

/** Today’s orders, newest first: one every eleven minutes or so back from 16:52. */
const ORDERS = Array.from({ length: 24 }, (_, index) => {
  const minutes = 16 * 60 + 52 - index * 11 - ((index * 5) % 7)
  return {
    id: 4417 - index,
    time: `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`,
    buyer: BUYERS[(index * 3) % BUYERS.length]!,
    total: TOTALS[(index * 5) % TOTALS.length]!,
    isLate: index % 9 === 4,
  }
})

/**
 * stickyHeader needs a bounded height, and maxHeight is where it goes: it lands
 * on the scrolling region around the table, which className cannot reach. A
 * short list stays short and a long one scrolls under its header. In a layout
 * that already fixes the height, a flex column does the same job without it,
 * because the region shrinks to the room it is given.
 */
export function Example() {
  return (
    <div className="w-full max-w-xl">
      <Table caption="Orders today" stickyHeader maxHeight="20rem">
        <THead>
          <TR>
            <TH>Order</TH>
            <TH>Buyer</TH>
            <TH align="end">Placed</TH>
            <TH align="end">Total</TH>
          </TR>
        </THead>
        <TBody>
          {ORDERS.map((order) => (
            <TR key={order.id}>
              <TD className="tabular-nums">{order.id}</TD>
              <TD>
                <span className="flex items-center gap-2.5 whitespace-nowrap text-(--ink)">
                  {order.buyer}
                  {order.isLate && <Badge tone="warning">Late</Badge>}
                </span>
              </TD>
              <TD align="end" className="tabular-nums">{order.time}</TD>
              <TD align="end" className="tabular-nums text-(--ink)">${order.total}.00</TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  )
}
