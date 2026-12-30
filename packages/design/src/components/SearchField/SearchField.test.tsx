import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { SearchField } from './SearchField'

describe('SearchField', () => {
  it('is a searchbox named by its Field', () => {
    render(<Field label="Projects"><SearchField /></Field>)
    expect(screen.getByRole('searchbox', { name: 'Projects' })).toBeInTheDocument()
  })

  it('empties an uncontrolled field from the button and keeps the caret there', async () => {
    const seen = vi.fn()
    const cleared = vi.fn()
    render(<SearchField aria-label="Search" defaultValue="folio" onValueChange={seen} onClear={cleared} />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(seen).toHaveBeenCalledExactlyOnceWith('')
    expect(cleared).toHaveBeenCalledOnce()
  })

  it('empties a controlled field through its parent', async () => {
    function Host() {
      const [query, setQuery] = useState('folio')
      return <SearchField aria-label="Search" value={query} onValueChange={setQuery} />
    }
    render(<Host />)
    await userEvent.type(screen.getByRole('searchbox'), 's{Escape}')
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('leaves Escape alone when there is nothing to clear', () => {
    const cleared = vi.fn()
    render(<SearchField aria-label="Search" onClear={cleared} />)
    // `fireEvent` returns false when the default was prevented.
    expect(fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' })).toBe(true)
    expect(cleared).not.toHaveBeenCalled()
  })

  it('does not clear a read-only field', async () => {
    render(<SearchField aria-label="Search" readOnly defaultValue="folio" />)
    await userEvent.type(screen.getByRole('searchbox'), '{Escape}')
    expect(screen.getByRole('searchbox')).toHaveValue('folio')
  })

  it('submits the text on Enter, and not the form around it', async () => {
    const search = vi.fn()
    const submit = vi.fn((event) => event.preventDefault())
    render(
      <form onSubmit={submit}>
        <SearchField aria-label="Search" onSubmit={search} />
      </form>,
    )
    await userEvent.type(screen.getByRole('searchbox'), 'folio{Enter}')
    expect(search).toHaveBeenCalledExactlyOnceWith('folio')
    expect(submit).not.toHaveBeenCalled()
  })

  it('lets Enter submit the form when it has no onSubmit of its own', async () => {
    const submit = vi.fn((event) => event.preventDefault())
    render(<form onSubmit={submit}><SearchField aria-label="Search" /></form>)
    await userEvent.type(screen.getByRole('searchbox'), 'folio{Enter}')
    expect(submit).toHaveBeenCalledOnce()
  })

  it('ignores the Enter that accepts a word from an input method', () => {
    const search = vi.fn()
    render(<SearchField aria-label="Search" onSubmit={search} />)
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter', isComposing: true })
    expect(search).not.toHaveBeenCalled()
  })

  it('takes the clear button out of a disabled field', () => {
    render(<SearchField aria-label="Search" disabled defaultValue="folio" />)
    expect(screen.getByRole('button', { hidden: true })).toBeDisabled()
  })
})
