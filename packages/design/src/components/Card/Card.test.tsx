import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { compile } from 'tailwindcss'
import { Card, CardBody, CardFooter, CardLink, CardMedia, CardTitle } from './Card'

/**
 * jsdom draws no corners, so nothing here can watch an image lay its square
 * corner over the card's round one. What it can prove is that the box clips —
 * which is the whole of the mechanism, the rest being the browser's.
 */
describe('Card', () => {
  it('clips its children to its own corner', () => {
    // The box rounds at --radius-lg and did not clip, so a full-bleed image or
    // a filled first child overhung the radius at all four corners.
    const { container } = render(<Card>Recent deploys</Card>)
    expect((container.firstElementChild as HTMLElement).className).toContain('[overflow:var(--card-overflow,hidden)]')
  })

  it('lets a caller open the box back up', async () => {
    // A card that deliberately overhangs — a marker pinned to its edge — is a
    // real call site, and the order Tailwind writes the two in keeps it possible.
    const { container } = render(<Card className="overflow-visible">Recent deploys</Card>)
    const css = (await compile('@tailwind utilities;')).build([...container.firstElementChild!.classList])

    expect(css.indexOf('overflow: var(--card-overflow')).toBeGreaterThan(-1)
    expect(css.indexOf('overflow: visible')).toBeGreaterThan(css.indexOf('overflow: var(--card-overflow'))
  })
})

describe('an interactive Card', () => {
  it('is announced by its link, not by everything in it', () => {
    render(
      <Card interactive>
        <CardTitle><CardLink href="/work/atlas">Atlas</CardLink></CardTitle>
        <CardBody>A map of every photograph.</CardBody>
        <CardFooter layout="row"><button type="button">Save</button></CardFooter>
      </Card>,
    )
    const link = screen.getByRole('link', { name: 'Atlas' })
    expect(link).toHaveClass('after:absolute', 'after:inset-0')
    expect(screen.getByRole('button', { name: 'Save' }).closest('a')).toBeNull()
  })

  it('lifts its controls without taking over a position they set themselves', () => {
    // The lift was as specific as the component's own `absolute`, and came
    // later: a floating button or a segmented field inside a card fell apart.
    const { container } = render(<Card interactive>Atlas</Card>)
    const lifts = [...container.firstElementChild!.classList].filter((name) => name.includes('not([data-card-link])'))
    expect(lifts).toHaveLength(2)
    for (const name of lifts) expect(name).toMatch(/^\[:where\(/)
  })

  it('becomes the element it is given', () => {
    const { container } = render(<Card asChild><a href="/work">Work</a></Card>)
    expect(container.firstElementChild?.tagName).toBe('A')
    expect(container.firstElementChild).toHaveClass('rounded-(--card-radius,var(--radius-lg))')
  })
})

describe('Card parts', () => {
  it('holds the picture’s shape before the file arrives', () => {
    const { container } = render(<CardMedia ratio="4 / 3"><img src="/a.jpg" alt="" /></CardMedia>)
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe('4 / 3')
  })

  it('takes the plate’s text colour in the body and the footer, not ink on ink', () => {
    const { container } = render(<Card variant="plate"><CardBody>Words</CardBody></Card>)
    expect(container.firstElementChild).toHaveClass('[--card-text:var(--on-feature)]')
    expect(screen.getByText('Words').className).toContain('--card-text')
  })
})
