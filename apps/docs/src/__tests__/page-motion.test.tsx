import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PageMotion } from '@/components/PageMotion'

let pathname = '/'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

let arrive: (nodes: Element[]) => void

function prefersReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches }))
}

/** jsdom lays nothing out, so each block says how far down the page it is. */
function placeAt(top: number) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect)
}

beforeEach(() => {
  pathname = '/'
  prefersReducedMotion(false)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        arrive = (nodes) => callback(nodes.map((target) => ({ target, isIntersecting: true })))
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const page = (
  <PageMotion>
    <p data-reveal="">Block</p>
  </PageMotion>
)

describe('PageMotion', () => {
  it('holds a block below the fold, and brings it in once it is scrolled to', () => {
    placeAt(5000)
    render(page)
    const block = screen.getByText('Block')
    expect(block).toHaveAttribute('data-reveal', 'wait')
    act(() => arrive([block]))
    expect(block).toHaveAttribute('data-reveal', 'in')
  })

  it('never hides what is already on screen', () => {
    placeAt(100)
    render(page)
    expect(screen.getByText('Block')).toHaveAttribute('data-reveal', '')
  })

  it('hides nothing from a reader who asked for less motion', () => {
    prefersReducedMotion(true)
    placeAt(5000)
    render(page)
    expect(screen.getByText('Block')).toHaveAttribute('data-reveal', '')
  })

  it('brings a page in when a link is followed, and not on the first load', () => {
    placeAt(100)
    const { container, rerender } = render(page)
    expect(container.firstElementChild).not.toHaveAttribute('data-page-enter')
    pathname = '/themes/'
    rerender(
      <PageMotion>
        <p>Themes</p>
      </PageMotion>,
    )
    expect(container.firstElementChild).toHaveAttribute('data-page-enter')
  })
})
