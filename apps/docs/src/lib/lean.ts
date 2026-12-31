import { useEffect, type RefObject } from 'react'

/**
 * Hands a picture the pointer's place, so it can lean a few pixels after it.
 *
 * `--lean-x` and `--lean-y` run from -0.5 to 0.5 across the window. Nothing is
 * set under reduced motion, on a touch screen, or once the picture has scrolled
 * away.
 */
export function useLean(target: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)')
    let frame = 0
    const lean = (event: PointerEvent) => {
      if (still.matches || window.scrollY > window.innerHeight) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        target.current?.style.setProperty('--lean-x', String(event.clientX / window.innerWidth - 0.5))
        target.current?.style.setProperty('--lean-y', String(event.clientY / window.innerHeight - 0.5))
      })
    }
    window.addEventListener('pointermove', lean, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', lean)
    }
  }, [target])
}
