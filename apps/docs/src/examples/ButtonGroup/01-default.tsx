import { Button, ButtonGroup } from '@misoto22/folio'
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react'

/**
 * Two actions that are two ends of one thing, so they share an edge. The group
 * sets variant and size once and the buttons take them, which is why neither
 * is written on a button here. Joining is a claim that the actions belong
 * together: Cancel and Save do not, and stay apart.
 */
export function Example() {
  return (
    <ButtonGroup label="Page">
      <Button startIcon={<RiArrowLeftSLine />}>Previous</Button>
      <Button endIcon={<RiArrowRightSLine />}>Next</Button>
    </ButtonGroup>
  )
}
