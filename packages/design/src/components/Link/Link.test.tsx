import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Link } from './Link'

describe('Link', () => {
  it('underlines by default, because nothing else says it is a link', () => {
    render(<Link href="/changelog">Changelog</Link>)
    const link = screen.getByRole('link', { name: 'Changelog' })
    expect(link).toHaveAttribute('href', '/changelog')
    expect(link).toHaveClass('underline')
    expect(link).not.toHaveAttribute('rel')
  })

  it('marks an outbound link without reading the mark aloud', () => {
    render(<Link href="https://example.com" external>The paper</Link>)
    const link = screen.getByRole('link', { name: 'The paper' })
    expect(link).toHaveTextContent('↗')
    expect(link).not.toHaveAttribute('target')
  })

  it('warns about a new tab and closes the opener', () => {
    render(<Link href="https://example.com" target="_blank">The paper</Link>)
    expect(screen.getByRole('link', { name: 'The paper, opens in a new tab' })).toHaveAttribute('rel', 'noreferrer')
  })

  it('leaves a rel of your own alone', () => {
    render(<Link href="https://example.com" target="_blank" rel="author">Author</Link>)
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'author')
  })

  it('dresses a slotted element, mark included, without a second anchor', () => {
    const { container } = render(
      <Link asChild external underline="hover"><a href="/work" data-router="">Work</a></Link>,
    )
    expect(container.querySelectorAll('a')).toHaveLength(1)
    const link = screen.getByRole('link', { name: 'Work' })
    expect(link).toHaveAttribute('data-router')
    expect(link).toHaveClass('decoration-transparent')
    expect(link).toHaveTextContent('↗')
  })
})
