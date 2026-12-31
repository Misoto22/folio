'use client'

import { cn } from '@misoto22/folio'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export interface ScaledPreviewProps {
  /** The width the content is laid out at, before it is shrunk to the band. */
  width: number
  /** Room kept clear on each side of the content, in pixels. */
  inset?: number
  /** Sizes the band. It needs a height: the content is measured against it. */
  className?: string
  /** Handed the band itself, so an overlay inside can be portalled into it. */
  children: (band: HTMLElement) => ReactNode
}

/**
 * Real components, running, drawn as a picture of themselves.
 *
 * `inert` and `aria-hidden`: a card holding one is a link to a page, and a
 * gallery of live examples would otherwise be a hundred tab stops before the
 * first heading.
 *
 * Mounted when it comes near the window, not with the page. The catalogue is
 * 134 components and the template gallery is fourteen whole screens; building
 * them all to show the first six made the page stutter for its first second.
 * It is never server-rendered either — the export is months older than the
 * visit, and an example that draws today's date would hydrate against a
 * build-time one.
 *
 * Hidden until it has been measured, then faded in. The content is laid out at
 * its own width first and shrunk on the next frame, and that first frame used
 * to be on screen: a card full of an oversized component sliding into place.
 *
 * Scaled with `zoom`, not `transform: scale`. Scale only touches paint: the
 * layout box stays full size, so a component that MEASURES itself — the toggle
 * group's sliding pill, say — reads unscaled pixels and lands in the wrong
 * place. `zoom` scales the layout, so both stay honest.
 */
export function ScaledPreview({ width, inset = 0, className, children }: ScaledPreviewProps) {
  const [band, setBand] = useState<HTMLElement | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [isNear, setIsNear] = useState(false)

  useEffect(() => {
    if (!band) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setIsNear(true)
        observer.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(band)
    return () => observer.disconnect()
  }, [band])

  /**
   * Shrink the content until its WIDTH fits, and no further.
   *
   * Fitting both axes sounds right and is not: an example is 360 wide and
   * anything from 60 to 2,000 tall, so the height decided the scale and an
   * architecture figure came out as a postage stamp. What is too tall is
   * cropped from the bottom, because a picture of a tall thing is its top.
   *
   * Written to the node rather than held in state: this runs on every resize of
   * every card, and a state update per card per frame is a gallery that
   * stutters while it is being read.
   */
  const fit = useCallback(() => {
    const node = box.current
    if (!band || !node) return
    node.style.zoom = '1'
    const room = band.clientWidth - inset * 2
    const natural = { width: node.scrollWidth, height: node.scrollHeight }
    // Only the width: an example that is all fixed, a site's header, has no height.
    if (natural.width === 0) return
    const scale = Math.min(1, room / natural.width)
    node.style.zoom = String(scale)
    // For a corner inside to be drawn at the size it is seen at.
    node.style.setProperty('--zoom', String(scale))
    band.dataset.cropped = natural.height * scale > band.clientHeight - 24 ? 'true' : 'false'
  }, [band, inset])

  useEffect(() => {
    if (!isNear || !band) return
    fit()
    // Two frames, not one: an example that loads a font or settles a chart is a
    // different size on the frame after the one it mounted in.
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        fit()
        band.dataset.drawn = 'true'
      })
    })
    const observer = new ResizeObserver(fit)
    observer.observe(band)
    // And the example itself, which can grow after it was measured: text that
    // arrives late left a cut edge with no fade over it.
    if (box.current?.firstElementChild) observer.observe(box.current.firstElementChild)
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
      observer.disconnect()
    }
  }, [isNear, band, fit])

  return (
    <div
      ref={setBand}
      inert
      aria-hidden
      // `contain-layout`, because `overflow-hidden` clips only what the band
      // contains, and a `fixed` descendant is contained by the window unless an
      // ancestor says otherwise: a preview of `SiteNavigation` escaped its card
      // and sat over the masthead of the page listing it.
      className={cn(
        'group/band relative grid content-center justify-items-center overflow-hidden contain-layout data-[cropped=true]:content-start',
        className,
      )}
    >
      {/* A cropped preview says so. Without it the cut reads as a rendering
          fault rather than as "there is more of this on the page". */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-1 hidden h-10 bg-linear-to-b from-transparent to-(--raised) group-data-[cropped=true]/band:block"
      />
      {isNear && band && (
        <div
          ref={box}
          style={{ width }}
          // A row that wraps is centred like everything else in the band.
          className="pointer-events-none flex flex-col items-center [&>.flex-wrap]:justify-center opacity-0 transition-opacity duration-(--duration-slow) group-data-[drawn=true]/band:opacity-100"
        >
          {children(band)}
        </div>
      )}
    </div>
  )
}
