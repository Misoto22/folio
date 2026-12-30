import { useRef, type PointerEvent } from 'react'
import type { SheetSide } from './Sheet'

/** Past this share of the panel's own size, letting go closes it. */
const DISMISS_SHARE = 0.25
/** Or this fast, in pixels per millisecond, however short the distance. */
const DISMISS_SPEED = 0.5
/** A flick still has to be a movement: a tap with a tremor in it is not one. */
const FLICK_FLOOR = 12
/** Held still this long, in milliseconds, the finger has stopped: no flick. */
const HELD_MS = 80

interface Drag {
  panel: HTMLElement
  pointer: number
  origin: number
  /** The latest reading, and the one before it, for the speed at release. */
  at: number
  time: number
  speed: number
}

/**
 * Lets a docked panel be pulled off its own edge.
 *
 * The offset is written straight onto the element as a custom property, not
 * held in state: a drag is sixty updates a second and none of them changes what
 * is rendered. The closing keyframe starts from the same property, so a panel
 * let go halfway leaves from halfway instead of jumping back first.
 *
 * It closes by pressing the panel's own close control, so the way out is
 * Radix's whichever way the reader took, and a controlled sheet hears about it
 * through `onOpenChange` like any other.
 */
export function useSheetDrag(side: SheetSide) {
  const drag = useRef<Drag | null>(null)
  const inline = side === 'start' || side === 'end'

  /** +1 where leaving means a growing coordinate, -1 where it means a shrinking one. */
  const outward = (element: HTMLElement) => {
    if (!inline) return side === 'bottom' ? 1 : -1
    const isRtl = getComputedStyle(element).direction === 'rtl'
    return (side === 'end') === isRtl ? -1 : 1
  }

  const read = (event: PointerEvent) => (inline ? event.clientX : event.clientY)

  const settle = (element: HTMLElement) => {
    element.removeAttribute('data-dragging')
    element.setAttribute('data-settling', '')
    element.style.removeProperty('--sheet-drag-x')
    element.style.removeProperty('--sheet-drag-y')
  }

  const finish = (event: PointerEvent, mayDismiss: boolean) => {
    const current = drag.current
    if (!current || event.pointerId !== current.pointer) return
    const element = current.panel
    drag.current = null

    const travelled = (current.at - current.origin) * outward(element)
    const size = inline ? element.offsetWidth : element.offsetHeight
    // A finger at rest sends no moves, so the last speed outlives the movement.
    const isHeld = event.timeStamp - current.time > HELD_MS
    const flicked = !isHeld && travelled > FLICK_FLOOR && current.speed * outward(element) > DISMISS_SPEED
    if (!mayDismiss || !(flicked || travelled > size * DISMISS_SHARE)) {
      settle(element)
      return
    }

    element.querySelector<HTMLElement>('[data-slot="modal-close"]')?.click()
    // A host may refuse, to protect an unsaved form. The panel is then still
    // open and has to come back rather than hang where it was dropped.
    requestAnimationFrame(() => {
      if (element.isConnected && element.dataset.state === 'open') settle(element)
    })
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const panel = event.currentTarget.closest<HTMLElement>('[role="dialog"]')
      if (!event.isPrimary || event.button !== 0 || !panel) return
      const at = read(event)
      drag.current = { panel, pointer: event.pointerId, origin: at, at, time: event.timeStamp, speed: 0 }
      event.currentTarget.setPointerCapture?.(event.pointerId)
      panel.removeAttribute('data-settling')
      panel.setAttribute('data-dragging', '')
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      if (!current || event.pointerId !== current.pointer) return
      const element = current.panel
      const at = read(event)
      const elapsed = event.timeStamp - current.time
      if (elapsed > 0) current.speed = (at - current.at) / elapsed
      current.at = at
      current.time = event.timeStamp
      // Only outward: the panel is already at its edge and has nowhere to go
      // the other way.
      const sign = outward(element)
      const offset = Math.max(0, (at - current.origin) * sign) * sign
      element.style.setProperty(inline ? '--sheet-drag-x' : '--sheet-drag-y', `${offset}px`)
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => finish(event, true),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => finish(event, false),
  }
}
