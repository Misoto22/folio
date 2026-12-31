'use client'

import { useState, type ReactNode } from 'react'

/**
 * One glyph giving way to another in the same box: copy to tick, sun to moon.
 *
 * `name` says which glyph this is. Changing it plays the package's swap, and
 * the first one a page draws simply is there: nothing changed for the reader.
 */
export function IconSwap({ name, children }: { name: string; children: ReactNode }) {
  const [trail, setTrail] = useState({ name, hasSwapped: false })
  if (trail.name !== name) setTrail({ name, hasSwapped: true })
  return (
    <span
      key={name}
      aria-hidden
      className={trail.hasSwapped ? 'grid motion-safe:animate-[folio-swap-in_var(--duration-settle)_var(--spring)]' : 'grid'}
    >
      {children}
    </span>
  )
}
