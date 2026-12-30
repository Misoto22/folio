import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { ListBox, ListBoxItem, ListBoxSection } from './ListBox'

const items = (
  <>
    <ListBoxItem value="akl" disabled>Auckland</ListBoxItem>
    <ListBoxSection label="Asia">
      <ListBoxItem value="nrt" description="Two zones">Tokyo</ListBoxItem>
      <ListBoxItem value="tpe">Taipei</ListBoxItem>
    </ListBoxSection>
    <ListBoxSection label="Europe">
      <ListBoxItem value="fra">Frankfurt am Main</ListBoxItem>
      <ListBoxItem value="fro">Frankfurt Oder</ListBoxItem>
    </ListBoxSection>
  </>
)
const option = (name: string) => screen.getByRole('option', { name: new RegExp(`^${name}`) })

describe('ListBox', () => {
  it('names an option by both of its lines, and matches typing against the first', () => {
    render(<ListBox label="Region">{items}</ListBox>)
    expect(screen.getByRole('option', { name: 'Tokyo Two zones' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Asia' })).toBeInTheDocument()
    expect(screen.getByRole('listbox', { name: 'Region' })).not.toHaveAttribute('aria-multiselectable')
  })

  it('is one tab stop in both directions', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button>before</button>
        <ListBox label="Region">{items}</ListBox>
        <button>after</button>
      </>,
    )
    await user.tab()
    await user.tab()
    // The first ENABLED option, not the first.
    expect(option('Tokyo')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(option('Tokyo')).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'before' })).toHaveFocus()
  })

  it('enters on the chosen option', async () => {
    const user = userEvent.setup()
    render(<ListBox label="Region" defaultValue="fra">{items}</ListBox>)
    await user.tab()
    expect(option('Frankfurt am Main')).toHaveFocus()
  })

  it('moves without choosing, through sections, and stops at the ends', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<ListBox label="Region" onValueChange={seen}>{items}</ListBox>)
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(option('Frankfurt am Main')).toHaveFocus()
    await user.keyboard('{End}{ArrowDown}')
    expect(option('Frankfurt Oder')).toHaveFocus()
    await user.keyboard('{Home}{ArrowUp}')
    expect(option('Tokyo')).toHaveFocus()
    expect(seen).not.toHaveBeenCalled()

    await user.keyboard(' ')
    expect(seen).toHaveBeenCalledWith('nrt')
    expect(option('Tokyo')).toHaveAttribute('aria-selected', 'true')
  })

  it('keeps a single choice when it is pressed again', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<ListBox label="Region" defaultValue="tpe" onValueChange={seen}>{items}</ListBox>)
    await user.click(option('Taipei'))
    expect(option('Taipei')).toHaveAttribute('aria-selected', 'true')
    expect(seen).not.toHaveBeenCalled()
  })

  it('jumps to what is typed, a space included', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<ListBox label="Region" onValueChange={seen}>{items}</ListBox>)
    await user.tab()
    await user.keyboard('frankfurt o')
    expect(option('Frankfurt Oder')).toHaveFocus()
    expect(seen).not.toHaveBeenCalled()
  })

  it('walks through the matches when one letter is repeated', async () => {
    const user = userEvent.setup()
    render(<ListBox label="Region">{items}</ListBox>)
    await user.tab()
    await user.keyboard('t')
    expect(option('Taipei')).toHaveFocus()
    await user.keyboard('t')
    expect(option('Tokyo')).toHaveFocus()
  })

  it('stays put when nothing starts that way, a disabled option included', async () => {
    const user = userEvent.setup()
    render(<ListBox label="Region">{items}</ListBox>)
    await user.tab()
    await user.keyboard('a')
    expect(option('Tokyo')).toHaveFocus()
  })

  it('toggles several, and takes them all with Ctrl+A', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(
      <ListBox multiple label="Regions" defaultValue={['akl', 'tpe']} onValueChange={seen}>
        {items}
      </ListBox>,
    )
    await user.click(option('Taipei'))
    expect(seen).toHaveBeenLastCalledWith(['akl'])
    // The disabled option keeps its answer both ways.
    await user.keyboard('{Control>}a{/Control}')
    expect(seen).toHaveBeenLastCalledWith(['akl', 'nrt', 'tpe', 'fra', 'fro'])
    await user.keyboard('{Control>}a{/Control}')
    expect(seen).toHaveBeenLastCalledWith(['akl'])
  })

  it('does not move when a controlled parent refuses', async () => {
    const user = userEvent.setup()
    render(<ListBox label="Region" value="" onValueChange={() => {}}>{items}</ListBox>)
    await user.click(option('Tokyo'))
    expect(option('Tokyo')).toHaveAttribute('aria-selected', 'false')
  })

  it('ignores a disabled option and a disabled list', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const seen = vi.fn()
    const { rerender } = render(<ListBox label="Region" onValueChange={seen}>{items}</ListBox>)
    await user.click(option('Auckland'))
    rerender(<ListBox label="Region" disabled onValueChange={seen}>{items}</ListBox>)
    await user.click(option('Tokyo'))
    await user.tab()
    expect(seen).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox').contains(document.activeElement)).toBe(false)
  })

  it('submits each chosen value', () => {
    const { container } = render(
      <form><ListBox multiple label="Regions" name="region" defaultValue={['nrt', 'fra']}>{items}</ListBox></form>,
    )
    expect(new FormData(container.querySelector('form')!).getAll('region')).toEqual(['nrt', 'fra'])
  })

  it('takes its name, message and state from a Field', () => {
    render(
      <Field label="Region" required error="Pick one."><ListBox label="Region">{items}</ListBox></Field>,
    )
    const list = screen.getByRole('listbox', { name: /Region/ })
    expect(list).toHaveAccessibleDescription('Pick one.')
    expect(list).toHaveAttribute('aria-invalid', 'true')
    expect(list).toHaveAttribute('aria-required', 'true')
  })
})
