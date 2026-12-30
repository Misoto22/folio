import { describe, expect, it } from 'vitest'
import { useState, type ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AlertDialog, AlertDialogContent } from '../components/AlertDialog/AlertDialog'
import { Dialog, DialogContent, DialogTrigger } from '../components/Dialog/Dialog'
import { Popover, PopoverAnchor, PopoverContent } from '../components/Popover/Popover'
import { Sheet, SheetContent } from '../components/Sheet/Sheet'

type State = { open: boolean; onOpenChange: (open: boolean) => void }

const PANELS: Record<string, (state: State) => ReactNode> = {
  Dialog: (state) => (
    <Dialog {...state}>
      <DialogContent title="Rename">
        <input autoFocus aria-label="Name" />
      </DialogContent>
    </Dialog>
  ),
  Sheet: (state) => (
    <Sheet {...state}>
      <SheetContent title="Filters">Body</SheetContent>
    </Sheet>
  ),
  AlertDialog: (state) => (
    <AlertDialog {...state}>
      <AlertDialogContent title="Delete it?" description="It cannot be undone." actionLabel="Delete" />
    </AlertDialog>
  ),
  Popover: (state) => (
    <Popover {...state}>
      <PopoverAnchor asChild>
        <span>anchor</span>
      </PopoverAnchor>
      <PopoverContent label="Meaning">
        <button type="button">More</button>
      </PopoverContent>
    </Popover>
  ),
}

function Page({ panel }: { panel: (state: State) => ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button">First</button>
      <span
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          // Or the same press goes on to click whatever the panel focuses.
          event.preventDefault()
          setOpen(true)
        }}
      >
        a word
      </span>
      {panel({ open, onOpenChange: setOpen })}
    </>
  )
}

describe('a panel opened with no trigger', () => {
  it.each(Object.keys(PANELS))('%s gives the focus back to what opened it', async (name) => {
    const user = userEvent.setup()
    render(<Page panel={PANELS[name]!} />)
    const word = screen.getByRole('button', { name: 'a word' })
    for (let round = 0; round < 2; round++) {
      word.focus()
      await user.keyboard('{Enter}')
      await waitFor(() => expect(word).not.toHaveFocus())
      await user.keyboard('{Escape}')
      await waitFor(() => expect(word).toHaveFocus())
    }
  })

  it('leaves the answer to the trigger where there is one', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent title="Rename">Body</DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
  })

  it('leaves it to a caller who said no', async () => {
    const user = userEvent.setup()
    render(
      <Page
        panel={(state) => (
          <Dialog {...state}>
            <DialogContent title="Rename" onCloseAutoFocus={(event) => event.preventDefault()}>
              Body
            </DialogContent>
          </Dialog>
        )}
      />,
    )
    const word = screen.getByRole('button', { name: 'a word' })
    word.focus()
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(word).not.toHaveFocus()
  })
})
