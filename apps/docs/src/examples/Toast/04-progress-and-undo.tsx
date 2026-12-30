'use client'

import { Button, toast } from '@misoto22/folio'

const upload = () =>
  new Promise<string>((resolve) => setTimeout(() => resolve('kyoto-february.tif'), 1800))

/**
 * toast.promise is one toast that changes in place, from a spinner to its
 * outcome. A Saving toast followed by a Saved one is two messages, and the
 * first is already wrong while it is being read. The second button is the case
 * an action is good for: the frame is archived either way, and Undo is a
 * shortcut to something the reader can also do from the archive. It gets ten
 * seconds, because four is not enough to read, decide and reach.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(upload, {
            loading: 'Uploading…',
            success: (name) => `${name} is in the archive`,
            error: 'The upload did not finish',
          })
        }
      >
        Upload
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast('Frame archived', {
            description: 'It is still in the archive if you need it.',
            duration: 10_000,
            action: { label: 'Undo', onClick: () => toast.success('Frame restored') },
          })
        }
      >
        Archive
      </Button>
    </div>
  )
}
