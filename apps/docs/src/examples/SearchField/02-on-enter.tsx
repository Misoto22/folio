'use client'

import { Field, Kbd, SearchField } from '@misoto22/folio'
import { useState } from 'react'

/**
 * A search that costs a request waits for Enter. onSubmit gets the text and
 * keeps an enclosing form from submitting. An Enter that only accepts a word
 * from a Chinese or Japanese input method is not taken for one. The suffix
 * shows the key, before the clear button.
 */
export function Example() {
  const [asked, setAsked] = useState('')

  return (
    <Field
      label="Order number"
      hint={asked ? `Looked up “${asked}”.` : 'Printed at the top of the receipt.'}
      className="w-full max-w-sm"
    >
      <SearchField
        placeholder="FO-20418"
        suffix={<Kbd>↵</Kbd>}
        onSubmit={setAsked}
        onClear={() => setAsked('')}
      />
    </Field>
  )
}
