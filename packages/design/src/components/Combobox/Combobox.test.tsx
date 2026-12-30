import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Combobox } from './Combobox'

const TAGS = [
  { value: 'a', label: 'Accessibility' },
  { value: 'b', label: 'Build' },
  { value: 'c', label: 'Cache' },
]

describe('Combobox', () => {
  it('announces the summary as well as the name', () => {
    render(<Combobox multiple label="Tags" options={TAGS} defaultValue={['a', 'b', 'c']} />)
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Tags 3 selected')
  })

  it('keeps the clear control out of the trigger name', () => {
    // The clear control is inside the trigger and carries its own name. A
    // trigger named from its whole subtree announces "Clear Tags" as part of
    // the value.
    render(<Combobox multiple label="Tags" options={TAGS} defaultValue={['a', 'b', 'c']} />)
    expect(screen.getByRole('combobox').textContent).toContain('3 selected')
    expect(screen.getByRole('combobox')).not.toHaveAccessibleName(/Clear/)
  })

  it('never nests a button inside the trigger', () => {
    render(<Combobox multiple display="chips" label="Tags" options={TAGS} defaultValue={['a']} />)
    expect(screen.getByRole('combobox').querySelector('button, [role=button]')).toBeNull()
  })

  it('clears one value when clearing was asked for, and hands focus back', async () => {
    const seen = vi.fn()
    render(<Combobox clearable label="Tag" options={TAGS} defaultValue="a" onValueChange={seen} />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear Tag' }))
    expect(seen).toHaveBeenCalledExactlyOnceWith('')
    expect(screen.getByRole('combobox')).toHaveFocus()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('offers no clear button on a single value by default', () => {
    render(<Combobox label="Tag" options={TAGS} defaultValue="a" />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('prints every choice as a chip and removes one without opening', async () => {
    const seen = vi.fn()
    render(
      <Combobox
        multiple
        display="chips"
        label="Tags"
        options={TAGS}
        defaultValue={['a', 'b', 'c']}
        onValueChange={seen}
      />,
    )
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Tags Accessibility, Build, Cache')
    await userEvent.click(screen.getByRole('button', { name: 'Remove Build' }))
    expect(seen).toHaveBeenCalledExactlyOnceWith(['a', 'c'])
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  it('opens on the arrow keys, and says which options are chosen', async () => {
    render(<Combobox label="Tag" options={TAGS} defaultValue="b" />)
    screen.getByRole('combobox').focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(await screen.findByRole('option', { name: 'Build' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('option', { name: 'Cache' })).toHaveAttribute('aria-checked', 'false')
  })

  it('submits one entry for each value, and none for no choice', () => {
    const { container, rerender } = render(
      <form><Combobox multiple name="tag" label="Tags" options={TAGS} value={['a', 'c']} /></form>,
    )
    const sent = () => [...new FormData(container.querySelector('form')!)]
    expect(sent()).toEqual([['tag', 'a'], ['tag', 'c']])
    rerender(<form><Combobox multiple name="tag" label="Tags" options={TAGS} value={[]} /></form>)
    expect(sent()).toEqual([])
  })

  it('says it is loading instead of saying nothing matches', async () => {
    render(<Combobox label="Tag" options={[]} loading loadingMessage="Searching…" />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(await screen.findByText('Searching…')).toBeInTheDocument()
    expect(screen.queryByText('Nothing matches.')).toBeNull()
  })

  it('keeps a choice named after a server search has moved on from it', async () => {
    function Host() {
      const [options, setOptions] = useState(TAGS)
      return (
        <Combobox
          multiple
          label="Tags"
          options={options}
          shouldFilter={false}
          onSearchChange={(search) => setOptions(search ? [{ value: 'z', label: 'Zoom' }] : TAGS)}
        />
      )
    }
    render(<Host />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(await screen.findByRole('option', { name: 'Build' }))
    await userEvent.type(screen.getByPlaceholderText('Search…'), 'zo')
    await userEvent.click(await screen.findByRole('option', { name: 'Zoom' }))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveAccessibleName('Tags Zoom, Build'))
  })

  it('names a default the search has replaced, and takes the first late answer on Enter', async () => {
    function Host() {
      const [options, setOptions] = useState(TAGS)
      return (
        <Combobox
          label="Tag"
          options={options}
          defaultValue="b"
          shouldFilter={false}
          onSearchChange={(search) => {
            if (search) setTimeout(() => setOptions([{ value: 'z', label: 'Zoom' }, { value: 'y', label: 'Zone' }]), 30)
          }}
        />
      )
    }
    render(<Host />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.type(await screen.findByPlaceholderText('Search…'), 'zo')
    await screen.findByRole('option', { name: 'Zoom' })
    expect(document.querySelector('button[role=combobox]')).toHaveTextContent('Build')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveAccessibleName('Tag Zoom'))
  })

  it('groups neighbouring options under their heading', async () => {
    render(
      <Combobox
        label="Tag"
        options={[
          { value: 'a', label: 'Access', group: 'Quality' },
          { value: 'b', label: 'Build', group: 'Tooling', description: 'CI and release' },
        ]}
      />,
    )
    await userEvent.click(screen.getByRole('combobox'))
    expect(await screen.findByRole('group', { name: 'Tooling' })).toHaveTextContent('CI and release')
  })
})
