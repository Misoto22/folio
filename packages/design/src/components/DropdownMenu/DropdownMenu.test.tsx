import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Settings as SettingsIcon } from '../../icons'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './DropdownMenu'

function open(children: React.ReactNode) {
  return render(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Account</DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>,
  )
}

/**
 * `icon` meant opposite things one import apart: `DropdownMenuItem.icon` and
 * `ContextMenuItem.icon` took the icon COMPONENT and rendered it themselves,
 * while `CommandItem.icon` took the rendered element. Same prop name, same
 * group of components, inverted contract — and the wrong one does not fail a
 * type check into anything a reader can act on, it fails at render.
 */
describe('DropdownMenuItem icon', () => {
  it('takes the component, which is what the type has always said', () => {
    const { baseElement } = open(<DropdownMenuItem icon={SettingsIcon}>Settings</DropdownMenuItem>)
    expect(baseElement.querySelector('svg')).not.toBeNull()
  })

  it('takes the element too, so the near-miss is no longer a crash', () => {
    const { baseElement } = open(
      <DropdownMenuItem icon={<SettingsIcon size={16} />}>Settings</DropdownMenuItem>,
    )
    expect(baseElement.querySelector('svg')).not.toBeNull()
  })
})

/**
 * The eyebrow over a group of rows was visual only.
 *
 * Radix's `MenuLabel` is a bare `<div>` — no role, no `aria-labelledby` wiring
 * — and `MenuGroup`, which does carry `role="group"`, was not re-exported by
 * this package at all. So a sighted reader saw three labelled sections and a
 * screen-reader user got one undifferentiated list of items.
 */
describe('DropdownMenuGroup', () => {
  it('segments the menu with a real group', () => {
    open(
      <DropdownMenuGroup label="Account">
        <DropdownMenuItem>Settings</DropdownMenuItem>
      </DropdownMenuGroup>,
    )
    expect(screen.getByRole('group')).toBeInTheDocument()
  })

  it('names the group with the eyebrow the reader can see', () => {
    open(
      <DropdownMenuGroup label="Account">
        <DropdownMenuItem>Settings</DropdownMenuItem>
      </DropdownMenuGroup>,
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Account')
  })

  it('keeps the bare label available for a group that needs no heading', () => {
    open(<DropdownMenuLabel>Signed in as ada@example.com</DropdownMenuLabel>)
    expect(screen.getByText('Signed in as ada@example.com')).toBeInTheDocument()
  })
})

describe('DropdownMenuItem slots', () => {
  it('is named by its label and described by the rest', () => {
    open(
      <DropdownMenuItem description="Hide it from the list" shortcut="⌘E">
        Archive
      </DropdownMenuItem>,
    )
    const row = screen.getByRole('menuitem')
    expect(row).toHaveAccessibleName('Archive')
    expect(row).toHaveAccessibleDescription('Hide it from the list ⌘E')
  })

  it('stays open when asked to', async () => {
    const onSelect = vi.fn()
    open(
      <DropdownMenuItem closeOnSelect={false} onSelect={onSelect}>
        Zoom in
      </DropdownMenuItem>,
    )
    await userEvent.click(screen.getByRole('menuitem'))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })
})

describe('DropdownMenu choices', () => {
  it('keeps the menu open while boxes are ticked', async () => {
    const onCheckedChange = vi.fn()
    open(
      <DropdownMenuCheckboxItem checked onCheckedChange={onCheckedChange}>
        Camera
      </DropdownMenuCheckboxItem>,
    )
    const row = screen.getByRole('menuitemcheckbox', { name: 'Camera' })
    expect(row).toBeChecked()
    await userEvent.click(row)
    expect(onCheckedChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('names the radio group and closes on a choice', async () => {
    const onValueChange = vi.fn()
    open(
      <DropdownMenuRadioGroup label="Sort by" value="new" onValueChange={onValueChange}>
        <DropdownMenuRadioItem value="new">Newest</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="old">Oldest</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>,
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Sort by')
    expect(screen.getByRole('menuitemradio', { name: 'Newest' })).toBeChecked()
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Oldest' }))
    expect(onValueChange).toHaveBeenCalledWith('old')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('opens a nested menu from the keyboard', async () => {
    open(
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Export as</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>TIFF</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>,
    )
    screen.getByRole('menuitem', { name: 'Export as' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menuitem', { name: 'TIFF' })).toHaveFocus()
  })
})
