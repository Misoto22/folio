import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Select, SelectItem } from './Select'

describe('Select', () => {
  it('announces the chosen value as well as the name', () => {
    // The trigger's text IS the value. A name that replaces it leaves a reader
    // who cannot see the control with the noun and never the answer.
    render(
      <Select label="Region" defaultValue="au">
        <SelectItem value="au">Australia</SelectItem>
        <SelectItem value="nz">New Zealand</SelectItem>
      </Select>,
    )
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Region Australia')
  })

  it('reads the invalid state from aria-invalid, the spelling a form library sets', () => {
    render(
      <Select label="Region" aria-invalid>
        <SelectItem value="au">Australia</SelectItem>
      </Select>,
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger.className).toContain('border-(--danger)')
  })

  it('truncates a long value rather than growing the field', () => {
    const { container } = render(
      <Select label="Region" defaultValue="au">
        <SelectItem value="au">
          Australia, New Zealand and the external territories of both
        </SelectItem>
      </Select>,
    )
    const value = container.querySelector('.truncate')
    expect(value).not.toBeNull()
    expect(value).toHaveTextContent('Australia, New Zealand')
  })

  it('describes an option in the panel and keeps the description off the trigger', async () => {
    render(
      <Select label="Role" defaultOpen defaultValue="viewer">
        <SelectItem value="viewer" description="Reads everything, changes nothing.">
          Viewer
        </SelectItem>
      </Select>,
    )
    const option = await screen.findByRole('option', { name: 'Viewer' })
    expect(option).toHaveAccessibleDescription('Reads everything, changes nothing.')
    expect(document.querySelector('[role=combobox]')).toHaveTextContent(/^RoleViewer$/)
  })

  it('holds the width of its longest option, so a choice never resizes the field', () => {
    const { container } = render(
      <Select label="Role" defaultValue="edit">
        <SelectItem value="edit">Edit</SelectItem>
        <>
          <SelectItem value="admin">Administrator</SelectItem>
        </>
      </Select>,
    )
    const holder = container.querySelector('[data-label]')
    expect(holder).toHaveAttribute('data-label', 'Administrator')
    // An attribute, not text: a page must not read an option nobody chose.
    expect(holder).toBeEmptyDOMElement()
    expect(holder).toHaveAttribute('aria-hidden', 'true')
  })

  it.each(['sm', 'md', 'lg'] as const)('gives a %s field and its options one height', async (size) => {
    render(
      <Select label="Role" size={size} defaultOpen defaultValue="edit">
        <SelectItem value="edit">Edit</SelectItem>
      </Select>,
    )
    const height = `var(--control-h-${size})`
    expect(await screen.findByRole('listbox')).toHaveClass(`[--select-row:${height}]`)
    expect(screen.getByRole('option')).toHaveClass('min-h-(--select-row)')
    expect(document.querySelector('[role=combobox]')).toHaveClass(`min-h-(--control-h-${size})`)
  })
})
