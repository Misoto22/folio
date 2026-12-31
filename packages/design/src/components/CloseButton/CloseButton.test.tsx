import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dialog, DialogClose, DialogContent } from '../Dialog/Dialog'
import { CloseButton } from './CloseButton'

describe('CloseButton', () => {
  it('is a real button named by label, and never submits a form', async () => {
    const user = userEvent.setup()
    const submit = vi.fn((event: React.FormEvent) => event.preventDefault())
    const close = vi.fn()
    render(<form onSubmit={submit}><CloseButton label="Dismiss notice" onClick={close} /></form>)
    await user.click(screen.getByRole('button', { name: 'Dismiss notice' }))
    expect(close).toHaveBeenCalledOnce()
    expect(submit).not.toHaveBeenCalled()
  })

  it('reaches 44px at both drawn sizes', () => {
    // Drawn box plus twice the inset: 28 + 16 and 36 + 8.
    const { rerender } = render(<CloseButton label="Close" size="sm" />)
    expect(screen.getByRole('button')).toHaveClass('size-7', 'after:-inset-2')
    rerender(<CloseButton label="Close" />)
    expect(screen.getByRole('button')).toHaveClass('size-(--close-size,2.25rem)', 'after:inset-[calc((var(--close-size,--spacing(9))---spacing(11))/2)]')
  })

  it('hides the glyph, so the name is the label and nothing else', () => {
    const { container } = render(<CloseButton label="Close" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('does nothing while disabled', async () => {
    const close = vi.fn()
    render(<CloseButton label="Close" disabled onClick={close} />)
    await userEvent.setup({ pointerEventsCheck: 0 }).click(screen.getByRole('button'))
    expect(close).not.toHaveBeenCalled()
  })

  it('slots into a primitive that owns the state, and forwards a ref', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLButtonElement>()
    render(
      <Dialog defaultOpen>
        <DialogContent title="Filters" showClose={false}>
          <DialogClose asChild><CloseButton label="Close filters" ref={ref} /></DialogClose>
        </DialogContent>
      </Dialog>,
    )
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Close filters' }))
    await user.click(ref.current!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('warns when the label is blank', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<CloseButton label=" " />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('CloseButton.label'))
    warn.mockRestore()
  })
})
