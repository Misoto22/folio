'use client'

import { TBody, TD, TH, THead, TR, Table, Text, type SortDirection } from '@misoto22/folio'
import { useState } from 'react'
import { ProductImage } from '@/components/ProductImage'

const PRODUCTS = [
  { id: 'lamp', name: 'Halden lamp', kind: 'Lighting', sold: 84, week: 12 },
  { id: 'speaker', name: 'Shelf speaker', kind: 'Sound', sold: 131, week: -4 },
  { id: 'carafe', name: 'Stoneware carafe', kind: 'Kitchen', sold: 212, week: 31 },
] as const

type Column = 'sold' | 'week'

/**
 * Sort a column and the rows travel to their new places, which is animateOrder
 * on TBody. Sorting is opt-in per column, because a table where every header is
 * a button invites sorting a column the data cannot be ordered by. A sortable
 * header renders a real button inside the th and sets aria-sort from
 * sortDirection, which is the only way a screen reader learns the table is
 * ordered at all. Nothing coordinates the headers, so reset the others to none
 * when the sort moves.
 */
export function Example() {
  const [sort, setSort] = useState<{ by: Column; direction: SortDirection }>({ by: 'sold', direction: 'descending' })

  const flip = (by: Column) =>
    setSort({ by, direction: sort.by === by && sort.direction === 'descending' ? 'ascending' : 'descending' })
  const rows = [...PRODUCTS].sort((a, b) =>
    sort.direction === 'ascending' ? a[sort.by] - b[sort.by] : b[sort.by] - a[sort.by],
  )
  const most = Math.max(...PRODUCTS.map((product) => product.sold))

  return (
    <Table caption="Best sellers in March">
      <THead>
        <TR>
          <TH>Product</TH>
          <TH
            sortable
            sortDirection={sort.by === 'sold' ? sort.direction : 'none'}
            onSort={() => flip('sold')}
          >
            Sold in March
          </TH>
          <TH
            align="end"
            sortable
            sortDirection={sort.by === 'week' ? sort.direction : 'none'}
            onSort={() => flip('week')}
          >
            Against February
          </TH>
        </TR>
      </THead>
      <TBody animateOrder>
        {rows.map((product) => (
          <TR key={product.id}>
            <TD className="align-middle">
              <span className="flex items-center gap-4 whitespace-nowrap">
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-(--radius) bg-(--control-fill)">
                  <ProductImage id={product.id} isSmall className="size-14" />
                </span>
                <span className="flex flex-col">
                  <span className="font-medium text-(--ink)">{product.name}</span>
                  <Text as="span" size="sm" tone="muted">{product.kind}</Text>
                </span>
              </span>
            </TD>
            <TD className="align-middle">
              <span className="flex items-center gap-3 sm:min-w-36">
                <span className="w-8 tabular-nums text-(--ink)">{product.sold}</span>
                <span className="hidden h-2 flex-1 sm:block overflow-hidden rounded-full bg-(--control-fill)">
                  <span className="block h-full rounded-full bg-(--accent)" style={{ width: `${(product.sold / most) * 100}%` }} />
                </span>
              </span>
            </TD>
            <TD align="end" className={product.week < 0 ? 'align-middle tabular-nums text-(--danger-ink)' : 'align-middle tabular-nums text-(--success)'}>
              {product.week > 0 ? '+' : '−'}{Math.abs(product.week)}%
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  )
}
