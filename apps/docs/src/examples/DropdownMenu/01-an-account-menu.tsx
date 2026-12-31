'use client'

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@misoto22/folio'
import { RiDeleteBinLine, RiLogoutBoxRLine, RiSettings3Line, RiUserLine } from '@remixicon/react'

/**
 * A menu of ACTIONS, which is the only thing it is for: rows that navigate
 * belong in a nav, and rows that set a value are a Select or a RadioGroup. Two
 * details matter. Pass icon the icon component, icon={RiSettings3Line}, and the
 * row sizes it, so ten rows draw ten icons at one size. And the trigger needs
 * asChild with a real Button, or Radix renders an unstyled button of its own and
 * the menu hangs off a control that is not part of the system. The label is a plain div with no
 * role: it groups rows for the eye, and a screen reader walking the menu by
 * role never hears it.
 */
export function Example() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" startIcon={<RiUserLine />}>Account</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Signed in</DropdownMenuLabel>
        <DropdownMenuItem icon={RiSettings3Line}>Settings</DropdownMenuItem>
        <DropdownMenuItem icon={RiLogoutBoxRLine}>Sign out</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={RiDeleteBinLine} destructive>Delete account</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
