'use client'

import { useEffect, useRef, useState } from 'react'

const COUNT_MS = 600

/**
 * A figure that runs to its new value instead of being replaced by it.
 *
 * A screen reader hears the value once, when it lands; the running digits are
 * for the eye only. Under reduced motion it is simply the value.
 */
export function CountUp({ value, digits = 0 }: { value: number; digits?: number }) {
  const [shown, setShown] = useState(value)
  const at = useRef(value)

  useEffect(() => {
    const from = at.current
    if (from === value) return
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const share = isStill ? 1 : Math.min(1, Math.max(0, now - start) / COUNT_MS)
      at.current = value + (from - value) * (1 - share) ** 3
      setShown(at.current)
      if (share < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <>
      <span className="sr-only">{value.toFixed(digits)}</span>
      <span aria-hidden className="tabular-nums">{shown.toFixed(digits)}</span>
    </>
  )
}
