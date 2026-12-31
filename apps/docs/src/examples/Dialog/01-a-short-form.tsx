'use client'

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  Input,
} from '@misoto22/folio'
import { RiEditLine } from '@remixicon/react'

/**
 * One field and the two ways out of it. The buttons go in footer, which puts
 * them at the end of the panel and keeps them there however long the content
 * gets. Both are wrapped in DialogClose rather than flipping state by hand: the
 * close then runs through Radix, which returns focus to the trigger instead of
 * dropping it at the top of the document. A click on the scrim closes this too,
 * which is fair for a rename and wrong for a delete. That one is an
 * AlertDialog.
 */
export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" startIcon={<RiEditLine />}>Rename frame</Button>
      </DialogTrigger>
      <DialogContent
        size="sm"
        title="Rename this frame"
        description="Its public link does not change."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>Rename</Button>
            </DialogClose>
          </>
        }
      >
        <Field label="Name">
          <Input defaultValue="kyoto-february" />
        </Field>
      </DialogContent>
    </Dialog>
  )
}
