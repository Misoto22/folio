import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FloatingIconButton } from './FloatingIconButton'

describe('FloatingIconButton', () => {
  it('is named by label and pinned in reading order', async () => {
    const press = vi.fn()
    render(<FloatingIconButton position="end" label="Back to top" onClick={press}><svg /></FloatingIconButton>)
    const button = screen.getByRole('button', { name: 'Back to top' })
    expect(button).toHaveClass('end-6')
    await userEvent.setup().click(button)
    expect(press).toHaveBeenCalledOnce()
  })

  it('stays 44px in every density, because it reads no density token', () => {
    render(<FloatingIconButton position="start" label="Contents"><svg /></FloatingIconButton>)
    expect(screen.getByRole('button')).toHaveClass('size-11')
  })
})
