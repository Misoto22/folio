'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

/** How far into the window a block has to come before it arrives. */
const LINE = '0px 0px -8% 0px'

/**
 * The page arriving, and its blocks arriving as they are scrolled to.
 *
 * Two movements:
 *
 *   - Following a link replaces the page, so the new one comes in. The first
 *     load does not: it is already the page the reader asked for, painted from
 *     static HTML, and animating it would only delay it.
 *   - A block marked `data-reveal` that starts below the fold comes in the first
 *     time it is scrolled to. What is on screen already never moves, and each
 *     block moves once.
 *
 * The markup ships visible and only this effect hides anything, so a reader
 * without script, a crawler and a printout all get the whole page. Under
 * reduced motion the effect does nothing at all.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  // The previous path, compared during render: the first path a visit renders
  // is the one that must not animate.
  const [trail, setTrail] = useState({ at: pathname, hasMoved: false })
  if (trail.at !== pathname) setTrail({ at: pathname, hasMoved: true })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const waiting = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
      (node) => node.getBoundingClientRect().top > window.innerHeight,
    )
    for (const node of waiting) node.dataset.reveal = 'wait'

    const observer = new IntersectionObserver(
      (entries) => {
        // Whatever crosses the line together is one arrival: a row of cards
        // comes in as a short cascade, start to end.
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const node = entry.target as HTMLElement
            node.style.setProperty('--reveal-step', String(Math.min(index, 6)))
            node.dataset.reveal = 'in'
            observer.unobserve(node)
          })
      },
      { rootMargin: LINE },
    )
    for (const node of waiting) observer.observe(node)

    return () => {
      observer.disconnect()
      for (const node of waiting) if (node.dataset.reveal === 'wait') node.dataset.reveal = ''
    }
  }, [pathname])

  // One listener for every card, however many a page has.
  useEffect(() => {
    const follow = (event: PointerEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-sheen]') : null
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--sheen-x', `${event.clientX - box.left}px`)
      card.style.setProperty('--sheen-y', `${event.clientY - box.top}px`)
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => window.removeEventListener('pointermove', follow)
  }, [])

  return (
    <div key={pathname} data-page-enter={trail.hasMoved || undefined}>
      {children}
    </div>
  )
}
