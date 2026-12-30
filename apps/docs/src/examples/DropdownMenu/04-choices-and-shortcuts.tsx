'use client'

import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@misoto22/folio'
import { RiArchiveLine, RiDownloadLine } from '@remixicon/react'
import { useState } from 'react'

/**
 * A view menu, where settings sit beside actions. Checkbox rows leave the menu
 * open, since a reader choosing what to show is about to choose another; a
 * radio row closes it, since the question has been answered. description is for
 * a verb that does not say what will happen, and shortcut prints a key the app
 * has already bound: both are read after the row's name rather than as part of
 * it. The nested menu holds the formats of one action. One level is the limit,
 * and a long list wants a SearchableMenu instead.
 */
export function Example() {
  const [hasNames, setHasNames] = useState(true)
  const [hasDates, setHasDates] = useState(false)
  const [order, setOrder] = useState('new')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">View</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup label="Show">
          <DropdownMenuCheckboxItem checked={hasNames} onCheckedChange={setHasNames}>
            File names
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={hasDates} onCheckedChange={setHasDates}>
            Dates
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup label="Sort by" value={order} onValueChange={setOrder}>
          <DropdownMenuRadioItem value="new">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="old">Oldest first</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          icon={RiArchiveLine}
          description="Hides it from the list, keeps the files"
          shortcut="⌘E"
        >
          Archive
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger icon={RiDownloadLine}>Export as</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>TIFF</DropdownMenuItem>
            <DropdownMenuItem>JPEG</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
