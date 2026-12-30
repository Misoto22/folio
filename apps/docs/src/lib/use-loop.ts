import { useEffect, useState } from 'react'

/** A modal a reader opened: the one thing a demonstration must not talk over. */
const LIVE_PANEL = ':is([role=dialog], [role=alertdialog], [role=menu], [role=listbox])[data-state=open]'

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

  useEffect(() => {
    if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => setIsSeen(entry!.isIntersecting), { threshold: 0.35 })
    observer.observe(box)
    return () => observer.disconnect()
  }, [box])

  useEffect(() => {
    if (!isSeen) return
    const timer = window.setTimeout(() => {
      const isTaken = [...document.querySelectorAll(LIVE_PANEL)].some((panel) => !panel.closest('[inert]'))
      setStep((at) => (isTaken ? at : (at + 1) % beats.length))
    }, beats[step])
    return () => window.clearTimeout(timer)
    // `beats` is a constant at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSeen, step])

  return step
}
