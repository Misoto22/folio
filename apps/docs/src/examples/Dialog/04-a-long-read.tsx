'use client'

import { Button, Dialog, DialogClose, DialogContent, DialogTrigger, Text } from '@misoto22/folio'
import { RiFileTextLine } from '@remixicon/react'

const CLAUSES = [
  'You may use the photographs on this site in a personal project, printed or on screen, without asking.',
  'You may not sell them, or sell something they are the point of: a print, a poster, a wallpaper pack.',
  'Credit the photographer by name where the picture appears, not on a page the reader has to go and find.',
  'Crop if you need to. Do not recolour, extend or generate around the edges.',
  'A picture with a recognisable person in it may not advertise anything.',
  'Training a model on the archive needs a separate licence, and so does reselling the metadata.',
  'If you publish the work, send a link. It is not a condition, only a pleasure.',
  'These terms can change. The version you accepted is the one that applies to what you made under it.',
]

/**
 * More text than the panel can hold, with a footer that has to be reachable
 * from the first line. Passing footer is what makes the middle scroll: the
 * title and the buttons hold still, and a hairline above and below says there
 * is more. The scrolling part becomes a tab stop only while it overflows, which
 * is how a keyboard reads text that has no control in it. icon is decoration on
 * a plate beside the title, so the title still has to carry the meaning alone.
 */
export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Read the licence</Button>
      </DialogTrigger>
      <DialogContent
        title="Licence for the archive"
        description="Eight clauses, last changed in February."
        icon={RiFileTextLine}
        className="max-h-[24rem]"
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Decline</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>Accept</Button>
            </DialogClose>
          </>
        }
      >
        <ol className="m-0 flex list-decimal flex-col gap-3 ps-5">
          {CLAUSES.map((clause) => (
            <li key={clause}>
              <Text size="sm">{clause}</Text>
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  )
}
