import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Kbd } from './Kbd'

describe('Kbd', () => {
  it('says the key in words when the cap prints a symbol', () => {
    render(<Kbd label="Command">⌘</Kbd>)
    expect(screen.getByText('⌘')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Command')).toHaveClass('sr-only')
  })

  it('leaves a letter to speak for itself', () => {
    const { container } = render(<Kbd>K</Kbd>)
    expect(container.querySelector('kbd')?.innerHTML).toBe('K')
  })
})
