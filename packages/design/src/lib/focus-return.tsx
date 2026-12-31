'use client'

import { useRef, useState, type RefObject } from 'react'

/**
 * Where the reader was before a panel opened, for when nothing says so.
 *
 * Radix gives the focus back to the panel's trigger. A panel opened from state,
 * by a row in a table or a word in a sentence, has no trigger, and closing it
 * left the focus on the page body: a keyboard reader started again at the top.
 */
export function useFocusReturn() {
  const opener = useRef<HTMLElement | null>(null)

  /** Runs after the panel's own answer, and steps in only when that found nobody. */
  const giveFocusBack = () => {
    queueMicrotask(() => {
      const active = document.activeElement
      if (active && active !== document.body) return
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true })
    })
  }

  return { opener, giveFocusBack }
}

/**
 * Notes the focused element as the panel mounts. Rendered inside the panel, and
 * read while rendering: by the time an effect runs, a field with `autoFocus`
 * has already taken the focus.
 */
export function RememberOpener({ into }: { into: RefObject<HTMLElement | null> }) {
  useState(() => {
    const active = typeof document === 'undefined' ? null : document.activeElement
    into.current = active instanceof HTMLElement && active !== document.body ? active : null
  })
  return null
}
