'use client'

import {
  Button,
  CloseButton,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Text,
} from '@misoto22/folio'

/**
 * It closes nothing by itself. A primitive that owns the open state takes it
 * through asChild and supplies the press. DialogContent draws an X of its own,
 * so showClose is false here: this is for a panel whose header is yours.
 */
export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open the panel</Button>
      </DialogTrigger>
      <DialogContent title="Export settings" hideTitle showClose={false}>
        <div className="flex items-center justify-between gap-4">
          <Text>Export settings</Text>
          <DialogClose asChild>
            <CloseButton label="Close export settings" />
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
