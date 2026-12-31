import { useSyncExternalStore } from 'react'
import { STORAGE_KEYS } from './storage-keys'

export type Mode = 'light' | 'dark'

/** On `<html>` while a theme lands; `globals.css` stills every transition under it. */
const SWAPPING = 'swapping'

const root = () => document.documentElement
const readMode = (): Mode => (root().dataset.mode === 'dark' ? 'dark' : 'light')

const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** `null` until mounted: the server cannot see the reader's choice. */
export function useMode(): Mode | null {
  return useSyncExternalStore(subscribe, readMode, () => null)
}

/**
 * Applies a change to the theme in one step, and shows it as one picture.
 *
 * Every coloured thing on a page carries a colour transition for its hover.
 * Changing the tokens under them started four hundred of those at once, each
 * restyling its element on every frame, and the page stopped for half a
 * second. Here they are stilled, the page is styled once, and the browser
 * fades between two snapshots, which costs the page nothing.
 *
 * With `from`, the new theme opens out of the control that asked for it.
 */
export function swapTheme(change: () => void, from?: Element | null) {
  const land = () => {
    root().dataset[SWAPPING] = ''
    change()
  }
  const settle = () => delete root().dataset[SWAPPING]

  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (isStill || typeof document.startViewTransition !== 'function') {
    land()
    // Styled once with the transitions off, or the browser never sees them off.
    void root().offsetWidth
    requestAnimationFrame(settle)
    return
  }

  const transition = document.startViewTransition(land)
  if (from) {
    const box = from.getBoundingClientRect()
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    void transition.ready
      .then(() =>
        root().animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 520, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      // A second press skips the first one's picture; the theme has landed.
      .catch(() => {})
    root().dataset.opening = ''
  }
  void transition.finished.finally(() => {
    settle()
    delete root().dataset.opening
  })
}

/** Turns the light on or off, remembers it, and tells whoever draws the choice. */
export function setMode(next: Mode, from?: Element | null) {
  swapTheme(() => {
    root().dataset.mode = next
    listeners.forEach((listener) => listener())
  }, from)
  try {
    localStorage.setItem(STORAGE_KEYS.mode, next)
  } catch {
    // A private window still switches; it just does not remember.
  }
}

export const toggleMode = (from?: Element | null) => setMode(readMode() === 'dark' ? 'light' : 'dark', from)
