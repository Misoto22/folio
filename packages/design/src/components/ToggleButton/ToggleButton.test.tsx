import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { ToggleButton } from './ToggleButton'

describe('ToggleButton', () => {
  it('keeps its own state, by pointer, Enter and Space', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<ToggleButton onPressedChange={change}>Pin</ToggleButton>)
    const button = screen.getByRole('button', { name: 'Pin', pressed: false })
    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await user.keyboard(' ')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(change.mock.calls).toEqual([[true], [false], [true]])
  })

  it('asks, and does not move, when controlled', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<ToggleButton pressed={false} onPressedChange={change}>Pin</ToggleButton>)
    await user.click(screen.getByRole('button'))
    expect(change).toHaveBeenCalledWith(true)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('stays put when the click handler refuses the press', async () => {
    const user = userEvent.setup()
    render(<ToggleButton onClick={(event) => event.preventDefault()}>Pin</ToggleButton>)
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('does nothing while disabled', async () => {
    const change = vi.fn()
    render(<ToggleButton disabled onPressedChange={change}>Pin</ToggleButton>)
    await userEvent.setup({ pointerEventsCheck: 0 }).click(screen.getByRole('button'))
    expect(change).not.toHaveBeenCalled()
  })

  it.each(['secondary', 'outline', 'ghost'] as const)('turns %s solid when pressed', (variant) => {
    render(<ToggleButton variant={variant} defaultPressed>Pin</ToggleButton>)
    expect(screen.getByRole('button')).toHaveClass('bg-(--action)', 'text-(--action-foreground)')
  })

  it('is already pressed in server-rendered HTML', () => {
    expect(renderToString(<ToggleButton defaultPressed>Pin</ToggleButton>)).toContain('aria-pressed="true"')
  })
})
