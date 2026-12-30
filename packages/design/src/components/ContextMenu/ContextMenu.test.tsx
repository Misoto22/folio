import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Copy as CopyIcon } from '../../icons'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './ContextMenu'

/** Radix opens a context menu on a real contextmenu event, not on a click. */
function open(children: React.ReactNode) {
  const result = render(
    <ContextMenu>
      <ContextMenuTrigger>Right-click me</ContextMenuTrigger>
      <ContextMenuContent>{children}</ContextMenuContent>
    </ContextMenu>,
  )
  fireEvent.contextMenu(screen.getByText('Right-click me'), { clientX: 10, clientY: 10 })
  return result
}

/** The same inverted `icon` contract as `DropdownMenuItem`, one file over. */
describe('ContextMenuItem icon', () => {
  it('takes the component', () => {
    const { baseElement } = open(<ContextMenuItem icon={CopyIcon}>Copy</ContextMenuItem>)
    expect(baseElement.querySelector('svg')).not.toBeNull()
  })

  it('takes the element too', () => {
    const { baseElement } = open(<ContextMenuItem icon={<CopyIcon size={16} />}>Copy</ContextMenuItem>)
    expect(baseElement.querySelector('svg')).not.toBeNull()
  })
})

describe('ContextMenuGroup', () => {
  it('segments the menu with a real group, named by its eyebrow', () => {
    open(
      <ContextMenuGroup label="Edit">
        <ContextMenuItem>Copy</ContextMenuItem>
      </ContextMenuGroup>,
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Edit')
  })
})

describe('ContextMenuItem slots', () => {
  it('is named by its label and described by the rest', () => {
    open(
      <ContextMenuItem description="Hide it from the list" shortcut="⌘E">
        Archive
      </ContextMenuItem>,
    )
    const row = screen.getByRole('menuitem')
    expect(row).toHaveAccessibleName('Archive')
    expect(row).toHaveAccessibleDescription('Hide it from the list ⌘E')
  })

  it('stays open when asked to', async () => {
    const onSelect = vi.fn()
    open(
      <ContextMenuItem closeOnSelect={false} onSelect={onSelect}>
        Zoom in
      </ContextMenuItem>,
    )
    await userEvent.click(screen.getByRole('menuitem'))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })
})

describe('ContextMenu choices', () => {
  it('keeps the menu open while boxes are ticked', async () => {
    const onCheckedChange = vi.fn()
    open(
      <ContextMenuCheckboxItem checked onCheckedChange={onCheckedChange}>
        Camera
      </ContextMenuCheckboxItem>,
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
      <ContextMenuRadioGroup label="Sort by" value="new" onValueChange={onValueChange}>
        <ContextMenuRadioItem value="new">Newest</ContextMenuRadioItem>
        <ContextMenuRadioItem value="old">Oldest</ContextMenuRadioItem>
      </ContextMenuRadioGroup>,
    )
    expect(screen.getByRole('group')).toHaveAccessibleName('Sort by')
    expect(screen.getByRole('menuitemradio', { name: 'Newest' })).toBeChecked()
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Oldest' }))
    expect(onValueChange).toHaveBeenCalledWith('old')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('opens a nested menu from the keyboard', async () => {
    open(
      <ContextMenuSub>
        <ContextMenuSubTrigger>Export as</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>TIFF</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>,
    )
    screen.getByRole('menuitem', { name: 'Export as' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menuitem', { name: 'TIFF' })).toHaveFocus()
  })
})
