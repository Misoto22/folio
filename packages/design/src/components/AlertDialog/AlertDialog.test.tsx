import { afterEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../Button/Button'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
  type AlertDialogContentProps,
} from './AlertDialog'

function setup(props: Partial<AlertDialogContentProps> = {}) {
  render(
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button>Delete frame</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        title="Delete kyoto-february?"
        description="It goes for good."
        actionLabel="Delete"
        {...props}
      />
    </AlertDialog>,
  )
  return userEvent.setup()
}

const openIt = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Delete frame' }))
const dialog = () => screen.queryByRole('alertdialog')
const button = (name: string) => screen.getByRole('button', { name })

/** A promise settled by hand, so a test can look at the dialog while it waits. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

afterEach(() => vi.unstubAllGlobals())

describe('AlertDialog', () => {
  it('asks as an alertdialog, with the consequence read out beside the question', async () => {
    const user = setup()
    await openIt(user)
    expect(dialog()).toHaveAccessibleName('Delete kyoto-february?')
    expect(dialog()).toHaveAccessibleDescription('It goes for good.')
    expect(dialog()).toHaveAttribute('aria-modal', 'true')
  })

  it('starts on the safe answer, so a habitual Enter cancels', async () => {
    const onAction = vi.fn()
    const user = setup({ onAction })
    await openIt(user)
    expect(button('Cancel')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(dialog()).toBeNull()
    expect(onAction).not.toHaveBeenCalled()
  })

  it('ignores a click outside', async () => {
    const user = setup()
    await openIt(user)
    fireEvent.pointerDown(document.body)
    fireEvent.click(document.body)
    expect(dialog()).not.toBeNull()
  })

  it('cancels on Escape and gives focus back to the trigger', async () => {
    const user = setup()
    await openIt(user)
    await user.keyboard('{Escape}')
    expect(dialog()).toBeNull()
    expect(button('Delete frame')).toHaveFocus()
  })

  it('runs the action and closes', async () => {
    const onAction = vi.fn()
    const user = setup({ onAction })
    await openIt(user)
    await user.click(button('Delete'))
    expect(onAction).toHaveBeenCalledOnce()
    expect(dialog()).toBeNull()
  })

  it('stays open, busy and shut to Escape until a promise settles', async () => {
    const work = deferred<void>()
    const onAction = vi.fn(() => work.promise)
    const user = setup({ onAction })
    await openIt(user)
    await user.click(button('Delete'))

    expect(button('Delete')).toBeDisabled()
    expect(button('Cancel')).toBeDisabled()
    await user.keyboard('{Escape}')
    await user.click(button('Delete'))
    expect(dialog()).not.toBeNull()
    expect(onAction).toHaveBeenCalledOnce()

    await act(async () => work.resolve())
    expect(dialog()).toBeNull()
  })

  it('stays open when the action answers false, with focus back on it', async () => {
    const user = setup({ onAction: async () => false })
    await openIt(user)
    await user.click(button('Delete'))
    await waitFor(() => expect(button('Delete')).toBeEnabled())
    expect(dialog()).not.toBeNull()
    expect(button('Delete')).toHaveFocus()
  })

  it('stays open when the action rejects, and reports it rather than eating it', async () => {
    const report = vi.fn()
    vi.stubGlobal('reportError', report)
    const failure = new Error('offline')
    const user = setup({ onAction: () => Promise.reject(failure) })
    await openIt(user)
    await user.click(button('Delete'))
    await waitFor(() => expect(report).toHaveBeenCalledWith(failure))
    expect(dialog()).not.toBeNull()
    expect(button('Delete')).toBeEnabled()
  })

  it('does not let a late answer close the next dialog', async () => {
    const work = deferred<void>()
    const onOpenChange = vi.fn()
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button onClick={() => setOpen((was) => !was)}>toggle</button>
          <AlertDialog
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next)
              setOpen(next)
            }}
          >
            <AlertDialogContent
              title="Delete?"
              description="For good."
              actionLabel="Delete"
              onAction={() => work.promise}
            />
          </AlertDialog>
        </>
      )
    }
    render(<Host />)
    fireEvent.click(button('Delete'))
    const toggle = screen.getByText('toggle')
    fireEvent.click(toggle)
    fireEvent.click(toggle)
    await act(async () => work.resolve())
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(dialog()).not.toBeNull()
    expect(button('Delete')).toBeEnabled()
  })

  it('holds the action back until the host allows it', async () => {
    const user = setup({ actionDisabled: true })
    await openIt(user)
    expect(button('Delete')).toBeDisabled()
    expect(button('Cancel')).toBeEnabled()
  })
})
