'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@misoto22/folio'
import { SceneFilm } from '@/components/SceneFilm'

type Mode = 'light' | 'dark'

/** The render's own frame, which every piece below is placed in. */
const FRAME = { width: 2880, height: 1800 }

interface Box { x: number; y: number; w: number; h: number }

/**
 * The two floating sheets, cut out of the render, and the shadow they throw.
 * Everything else moves inside the film; these are apart because they follow
 * the pointer. Their refraction is baked in, so it holds for a few pixels.
 */
const SHEETS: { piece: Box; shadow: Box } = {
  piece: { x: 57, y: 730, w: 396, h: 326 },
  shadow: { x: 0, y: 454, w: 728, h: 878 },
}

/** A box in the frame, as shares of it, so it scales with the picture. */
const place = ({ x, y, w, h }: Box) => ({
  left: `${(x / FRAME.width) * 100}%`,
  top: `${(y / FRAME.height) * 100}%`,
  width: `${(w / FRAME.width) * 100}%`,
  height: `${(h / FRAME.height) * 100}%`,
})

/**
 * The page's ground: the package's controls cast in glass, lying in the light.
 *
 * It is part of the page rather than a picture on it. The render's own ground
 * is the page's colour, its edges are masked away, and it is multiplied into
 * the dome above it, so the blue falls on the blocks and runs out where the
 * dome does. Turning the headline's switch off leaves the blocks in daylight.
 *
 * It leans a few pixels after the pointer and lags the scroll, which is what
 * gives it depth. Both stop under reduced motion, which keeps the still.
 */
export function HomeScene() {
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)')
    let frame = 0
    const lean = (event: PointerEvent) => {
      if (still.matches || window.scrollY > window.innerHeight) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scene.current?.style.setProperty('--lean-x', String(event.clientX / window.innerWidth - 0.5))
        scene.current?.style.setProperty('--lean-y', String(event.clientY / window.innerHeight - 0.5))
      })
    }
    window.addEventListener('pointermove', lean, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', lean)
    }
  }, [])

  return (
    <div ref={scene} className="folio-scene">
      {/* One render per mode. Lazy, so the hidden one is never fetched. */}
      <Still mode="light" className="dark:hidden" />
      <Still mode="dark" className="hidden dark:block" />
    </div>
  )
}

function Still({ mode, className }: { mode: Mode; className: string }) {
  return (
    <div className={cn('folio-scene-still', className)}>
      <picture>
        <source media="(max-width: 47.99rem)" srcSet={`/home/hero-phone-${mode}.webp`} width={1170} height={1800} />
        <img src={`/home/hero-nosheets-${mode}.webp`} alt="" {...FRAME} loading="lazy" />
      </picture>
      <SceneFilm mode={mode} />
      <img src={`/home/sheets-shadow-${mode}.webp`} alt="" loading="lazy" className="folio-scene-piece" style={place(SHEETS.shadow)} />
      <img
        src={`/home/sheets-${mode}.webp`}
        alt=""
        loading="lazy"
        data-piece="sheets"
        className="folio-scene-piece"
        style={place(SHEETS.piece)}
      />
    </div>
  )
}
