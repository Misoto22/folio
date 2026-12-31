'use client'

import type { ReactNode } from 'react'
import { cn } from '@misoto22/folio'
import { HomeScene } from '@/components/HomeScene'
import { useHomeLight } from '@/lib/home-light'

/**
 * The light over the home page: one dome of the accent, deep at the masthead
 * and gone by the middle of the board.
 *
 * It is drawn from `--accent` alone, so the accent dial further down the page
 * changes the light as well. It sits behind the masthead and the headline, and
 * outside the page column, because it runs the full width of the window.
 */
export function HomeLight() {
  const isLit = useHomeLight()
  return (
    <div aria-hidden data-lit={isLit} className="folio-light">
      <span className="folio-light-dome" />
      <span className="folio-light-drift" />
      <HomeScene />
    </div>
  )
}

/** What stands on the light: pale while it is on, ink once it is off. */
export function OnLight({ className, children }: { className?: string; children: ReactNode }) {
  const isLit = useHomeLight()
  return <header className={cn('folio-over-light', isLit && 'folio-on-light', className)}>{children}</header>
}
