'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface CollapsedCrumbsProps {
  /** The list items being held back, separators included. */
  children: ReactNode
  /** Names the button that brings them back. */
  label: string
  /** The separator that follows the button while it stands in for them. */
  divider: ReactNode
}

/**
 * The gap in a long trail, and the button that fills it.
 *
 * Internal, and its own file so `Breadcrumb` stays a server component: this is
 * the only part of the trail that holds state. The crumbs open in place rather
 * than in a menu, so what the reader gets is the trail itself.
 *
 * The button goes away when it is pressed, and focus would fall to the page
 * with it, so it moves to the first crumb that appeared.
 */
export function CollapsedCrumbs({ children, label, divider }: CollapsedCrumbsProps) {
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>('[data-collapsed-crumb] a')?.focus()
  }, [open])

  if (open) return children

  return (
    <>
      <li>
        <button
          type="button"
          aria-label={label}
          aria-expanded={false}
          onClick={(event) => {
            listRef.current = event.currentTarget.closest('ol')
            setOpen(true)
          }}
          className="relative inline-flex items-center rounded-(--radius-mark) px-1 text-(--ink-3-aa) transition-colors duration-(--duration-fast) before:absolute before:-inset-x-1.5 before:-inset-y-3 before:content-[''] hover:text-(--ink)"
        >
          …
        </button>
      </li>
      {divider}
    </>
  )
}
