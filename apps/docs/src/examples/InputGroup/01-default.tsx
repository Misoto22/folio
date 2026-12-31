'use client'

import { Field, InputGroup, Text } from '@misoto22/folio'
import { useState } from 'react'
import { ProductImage } from '@/components/ProductImage'

/**
 * The part nobody should have to type, inside the edge: a scheme, a domain, a
 * currency. Type in either field and the shop window beside it follows. The
 * slots are drawn and announced but never submitted, so the first value is
 * halden and not the whole address.
 */
export function Example() {
  const [shop, setShop] = useState('halden')
  const [price, setPrice] = useState('148.00')

  return (
    <div className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] items-center gap-8 sm:grid-cols-2 sm:gap-12">
      <div className="flex flex-col gap-5">
        <Field label="Shop address" hint="Letters and hyphens.">
          <InputGroup
            prefix="https://"
            suffix=".folio.shop"
            autoCapitalize="none"
            value={shop}
            onChange={(event) => setShop(event.target.value.toLowerCase().replace(/[^a-z-]/g, ''))}
          />
        </Field>
        <Field label="Price of the lamp">
          <InputGroup
            prefix="$"
            suffix="AUD"
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value.replace(/[^\d.]/g, ''))}
          />
        </Field>
      </div>

      <figure className="m-0 overflow-hidden rounded-(--radius-lg) bg-(--control-fill)">
        <div className="mx-3 mt-3 flex min-h-7 items-center justify-center rounded-full bg-(--raised) px-4">
          <Text as="span" size="sm" tone="muted" className="truncate">
            {shop || '…'}.folio.shop
          </Text>
        </div>
        <ProductImage id="lamp" className="mx-auto size-44" />
        <figcaption className="flex items-baseline justify-between gap-3 px-5 pb-4">
          <Text as="span" tone="strong" className="font-medium">Halden lamp</Text>
          <Text as="span" className="tabular-nums">${price || '0'}</Text>
        </figcaption>
      </figure>
    </div>
  )
}
