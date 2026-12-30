import { useEffect, useState } from 'react'

/** A modal a reader opened: the one thing a demonstration must not talk over. */
const LIVE_PANEL = ':is([role=dialog], [role=alertdialog], [role=menu], [role=listbox])[data-state=open]'

/**
 * Whether the reader has a panel of their own open.
 *
 * Asked after the events that open and close one: opening moves the focus in,
 * and closing gives it back. Asked once at the start too, because a
 * demonstration further down loads after the page can already be used.
 */
export function useReaderPanel(): boolean {
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    let frame = 0
    const check = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        setIsOpen([...document.querySelectorAll(LIVE_PANEL)].some((panel) => !panel.closest('[inert]'))),
      )
    }
    const events = ['focusin', 'keyup', 'pointerup'] as const
    for (const event of events) document.addEventListener(event, check)
    check()
    return () => {
      cancelAnimationFrame(frame)
      for (const event of events) document.removeEventListener(event, check)
    }
  }, [])
  return isOpen
}

/**
 * Walks a demonstration through its steps and round again.
 *
 * `beats` holds how long each step is shown, in milliseconds. It rests while its
 * box is off screen and while the reader has a panel of their own open, and it
 * never leaves `stillAt` under reduced motion: that is the step worth a picture.
 */
export function useLoop(box: HTMLElement | null, beats: readonly number[], stillAt: number): number {
  const [step, setStep] = useState(stillAt)
  const [isSeen, setIsSeen] = useState(false)
  const isTaken = useReaderPanel()

  useEffect(() => {
    if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => setIsSeen(entry!.isIntersecting), { threshold: 0.35 })
    observer.observe(box)
    return () => observer.disconnect()
  }, [box])

  useEffect(() => {
    if (!isSeen || isTaken) return
    const timer = window.setTimeout(() => setStep((at) => (at + 1) % beats.length), beats[step])
    return () => window.clearTimeout(timer)
    // `beats` is a constant at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSeen, isTaken, step])

  return step
}
