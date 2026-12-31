'use client'

import {
  Button,
  ButtonGroup,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@misoto22/folio'
import { RiArrowDownSLine } from '@remixicon/react'

/**
 * The usual action, and beside it the other ways to do the same thing. The
 * second button sits inside a menu trigger and still takes the variant and
 * corner of the group. It has no words of its own, so its aria-label says what
 * the menu holds rather than only that there is more.
 */
export function Example() {
  return (
    <ButtonGroup label="Merge" variant="primary">
      <Button>Merge pull request</Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button iconOnly aria-label="Other ways to merge">
            <RiArrowDownSLine size={16} aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Squash and merge</DropdownMenuItem>
          <DropdownMenuItem>Rebase and merge</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
