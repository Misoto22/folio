'use client'

import { AlertDialog, AlertDialogContent, AlertDialogTrigger, Button } from '@misoto22/folio'
import { RiDeleteBinLine } from '@remixicon/react'

/**
 * A question that names the thing, a sentence that says what is lost, and two
 * answers. Focus starts on Cancel, so an Enter pressed out of habit is the safe
 * one, and a click on the scrim does nothing. The button repeats the verb from
 * the title: someone who reads only the button still knows what it does, which
 * OK and Yes cannot offer. The trigger is danger-soft, because the way in to a
 * destructive action should not outshout the one that carries it out.
 */
export function Example() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="danger-soft" startIcon={<RiDeleteBinLine />}>Delete frame</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        title="Delete kyoto-february?"
        description="The frame, its edits and its place in three collections go for good."
        actionLabel="Delete"
      />
    </AlertDialog>
  )
}
