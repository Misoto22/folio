'use client'

import { Pagination } from '@misoto22/folio'
import { useState } from 'react'

/**
 * Two sizes, and the one-line form. compact swaps the numbers for a sentence
 * between the two steps. By default a list of more than five pages does this on
 * its own below the sm breakpoint, where a row of numbers would run off the
 * screen, so set it only for a narrow panel on a wide page. statusLabel writes
 * the sentence.
 */
export function Example() {
  const [page, setPage] = useState(3)
  const shared = { page, pageCount: 9, onPageChange: setPage }

  return (
    <div className="flex flex-col items-start gap-6">
      <Pagination label="Medium pages" size="md" {...shared} />
      <Pagination label="Large pages" size="lg" siblings={0} {...shared} />
      <Pagination
        label="Compact pages"
        compact
        statusLabel={(current, total) => `${current} of ${total}`}
        {...shared}
      />
    </div>
  )
}
