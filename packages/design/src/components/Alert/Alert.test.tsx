import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Alert } from './Alert'

describe('Alert', () => {
  it('interrupts for the danger tone', () => {
    render(<Alert tone="danger" title="Upload failed" />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveAttribute('aria-live', 'assertive')
    expect(alert).toHaveTextContent('Upload failed')
  })

  it.each(['info', 'success', 'warning'] as const)('waits for a pause on the %s tone', (tone) => {
    render(<Alert tone={tone} title="Saved" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')
  })

  it('has a close control only when the host can act on it', () => {
    const onClose = vi.fn()
    const { rerender } = render(<Alert title="Saved" />)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<Alert title="Saved" onClose={onClose} closeLabel="Hide this" />)
    fireEvent.click(screen.getByRole('button', { name: 'Hide this' }))
    expect(onClose).toHaveBeenCalledOnce()
    // The host decides: the alert does not remove itself.
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('takes its own glyph in place of the tone, and hideIcon still wins', () => {
    const { rerender } = render(<Alert title="Uploading" icon={<i data-testid="mine" />} />)
    expect(screen.getByTestId('mine')).toBeInTheDocument()
    rerender(<Alert title="Uploading" icon={<i data-testid="mine" />} hideIcon />)
    expect(screen.queryByTestId('mine')).toBeNull()
  })
})
