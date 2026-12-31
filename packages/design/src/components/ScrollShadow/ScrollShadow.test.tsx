import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { ScrollShadow } from './ScrollShadow'

/** jsdom has no layout, so the box is given one. */
function layOut(node: HTMLElement, sizes: Partial<Record<'scrollHeight' | 'clientHeight' | 'scrollWidth' | 'clientWidth', number>>) {
  for (const [name, value] of Object.entries(sizes)) {
    Object.defineProperty(node, name, { configurable: true, value })
  }
}
const scrollTo = (node: HTMLElement, position: { scrollTop?: number; scrollLeft?: number }) =>
  act(() => {
    Object.assign(node, position)
    fireEvent.scroll(node)
  })

describe('ScrollShadow', () => {
  it('fades only the edges that have something past them', () => {
    render(<ScrollShadow label="Releases">content</ScrollShadow>)
    const box = screen.getByRole('region', { name: 'Releases' })
    expect(box).toHaveAttribute('data-fade', 'none')

    layOut(box, { scrollHeight: 300, clientHeight: 100 })
    scrollTo(box, { scrollTop: 0 })
    expect(box).toHaveAttribute('data-fade', 'end')
    scrollTo(box, { scrollTop: 80 })
    expect(box).toHaveAttribute('data-fade', 'both')
    scrollTo(box, { scrollTop: 200 })
    expect(box).toHaveAttribute('data-fade', 'start')
  })

  it('does not fade content that fits', () => {
    render(<ScrollShadow label="Releases">content</ScrollShadow>)
    const box = screen.getByRole('region')
    layOut(box, { scrollHeight: 100, clientHeight: 100 })
    scrollTo(box, { scrollTop: 0 })
    expect(box).toHaveAttribute('data-fade', 'none')
  })

  it('reads a right-to-left strip, whose offset counts down from zero', () => {
    render(<ScrollShadow label="Filters" orientation="horizontal">chips</ScrollShadow>)
    const box = screen.getByRole('region')
    layOut(box, { scrollWidth: 300, clientWidth: 100 })
    scrollTo(box, { scrollLeft: -200 })
    expect(box).toHaveAttribute('data-fade', 'start')
  })

  it('is a keyboard stop, and whole in server-rendered HTML', () => {
    render(<ScrollShadow label="Filters">chips</ScrollShadow>)
    expect(screen.getByRole('region')).toHaveAttribute('tabindex', '0')
    expect(renderToString(<ScrollShadow label="Filters">chips</ScrollShadow>)).toContain('data-fade="none"')
  })
})
