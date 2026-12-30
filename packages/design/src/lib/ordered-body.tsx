'use client'

import { useLayoutEffect, useRef, type HTMLAttributes, type RefObject } from 'react'

const DURATION_MS = 380
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/**
 * Slides rows from where they were to where a new order puts them.
 *
 * Runs after every commit, because the table does not know when its caller
 * sorts. The rows are the same DOM nodes in another order, so where each one was
 * last time is all there is to remember. `offsetTop` and not a rectangle: a row
 * still moving from the last sort, or a page that scrolled, must not read as a
 * row that changed places.
 */
function useRowMotion(ref: RefObject<HTMLTableSectionElement | null>): void {
  const tops = useRef(new Map<Element, number>())

  useLayoutEffect(() => {
    const body = ref.current
    if (!body) return
    const before = tops.current
    const after = new Map<Element, number>()
    const isStill = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true

    for (const row of body.rows) {
      const top = row.offsetTop
      after.set(row, top)
      const from = before.get(row)
      if (isStill || from === undefined || from === top || !row.animate) continue
      row.animate([{ transform: `translateY(${from - top}px)` }, { transform: 'none' }], {
        duration: DURATION_MS,
        easing: EASE,
      })
    }
    tops.current = after
  })
}

/** The table body whose rows travel when their order changes. */
export function OrderedBody(props: HTMLAttributes<HTMLTableSectionElement>) {
  const ref = useRef<HTMLTableSectionElement>(null)
  useRowMotion(ref)
  return <tbody ref={ref} {...props} />
}
