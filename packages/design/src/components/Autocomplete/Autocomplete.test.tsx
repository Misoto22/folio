import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Autocomplete, type AutocompleteProps } from './Autocomplete'
import { Field } from '../Field/Field'

const JOBS = [
  { value: '261313', label: 'Software Engineer', keywords: ['developer'] },
  { value: '261312', label: 'Developer Programmer' },
  { value: '221111', label: 'Accountant' },
  { value: '999', label: 'Closed role', disabled: true },
]

const setup = (props: Partial<AutocompleteProps> = {}) => {
  const user = userEvent.setup()
  render(<><Autocomplete label="Occupation" options={JOBS} {...props} /><button>After</button></>)
  return { user, input: screen.getByRole('combobox', { name: 'Occupation' }) }
}
const rows = () => screen.queryAllByRole('option').map((row) => row.textContent)

describe('Autocomplete', () => {
  it('opens on focus, filters as it is typed and chooses with Enter', async () => {
    const onValueChange = vi.fn()
    const { user, input } = setup({ onValueChange })
    await user.click(input)
    expect(rows()).toHaveLength(4)

    await user.type(input, 'developer')
    expect(rows()).toEqual(['Software Engineer', 'Developer Programmer'])
    expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0]!.id)

    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('261312')
    expect(input).toHaveValue('Developer Programmer')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveFocus()
  })

  it('goes back to the choice on Escape and on leaving', async () => {
    const { user, input } = setup({ defaultValue: '221111' })
    await user.type(input, 'zzz')
    expect(screen.getByRole('status')).toHaveTextContent('Nothing matches.')
    await user.keyboard('{Escape}')
    expect(input).toHaveValue('Accountant')

    await user.clear(input)
    await user.tab()
    expect(input).toHaveValue('Accountant')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the choice when it is chosen again', async () => {
    const onValueChange = vi.fn()
    const { user, input } = setup({ defaultValue: '221111', onValueChange })
    await user.click(input)
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Accountant')
    await user.click(screen.getByRole('option', { name: 'Accountant' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('Accountant')
  })

  it('empties only where that is an answer', async () => {
    const onValueChange = vi.fn()
    const { user, input } = setup({ defaultValue: '221111', clearable: true, onValueChange })
    await user.clear(input)
    await user.tab()
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('')
    expect(input).toHaveValue('')
  })

  it('leaves the text and the matches to a caller who holds them', async () => {
    function Held() {
      const [text, setText] = useState('')
      const found = JOBS.filter((job) => job.value.startsWith(text))
      return (
        <Autocomplete
          label="Occupation"
          options={found}
          shouldFilter={false}
          inputValue={text}
          onInputValueChange={setText}
          renderOption={(job, { highlighted }) => <b data-on={highlighted}>{job.value}</b>}
          footer="2 more results"
        />
      )
    }
    const user = userEvent.setup()
    render(<Held />)
    const input = screen.getByRole('combobox')
    await user.type(input, '2613')
    expect(rows()).toEqual(['261313', '261312'])
    expect(screen.getByText('2 more results')).toBeInTheDocument()
    await user.click(screen.getByRole('option', { name: 'Software Engineer' }))
    expect(input).toHaveValue('Software Engineer')
  })

  it('points at nothing while typing when autoHighlight is off', async () => {
    const onValueChange = vi.fn()
    const { user, input } = setup({ onValueChange, autoHighlight: false })
    await user.type(input, 'developer')
    expect(input).not.toHaveAttribute('aria-activedescendant')
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('261313')
  })

  it('opens and closes from its chevron, and keeps the focus in the field', async () => {
    const { user, input } = setup({ showChevron: true })
    const chevron = document.querySelector('[data-slot=chevron]')!
    await user.click(chevron)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(input).toHaveFocus()
    await user.click(chevron)
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveFocus()
  })

  it('gives the end of the field to the clear button, or to the chevron, never to both', async () => {
    const { user, input } = setup({ showChevron: true, clearable: true, defaultValue: '221111' })
    expect(document.querySelector('[data-slot=chevron]')).toBeNull()
    expect(input).toHaveClass('pe-10')
    await user.click(screen.getByRole('button', { name: 'Clear Occupation' }))
    expect(document.querySelector('[data-slot=chevron]')).not.toBeNull()
    expect(input).toHaveClass('pe-7')
  })

  it('skips a disabled option and goes round at the ends', async () => {
    const { user, input } = setup()
    await user.click(input)
    await user.keyboard('{ArrowUp}{Enter}')
    expect(input).toHaveValue('Accountant')
  })

  it('does not submit the form while its list is open, and submits the value after', async () => {
    const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      return Object.fromEntries(new FormData(event.currentTarget))
    })
    const user = userEvent.setup()
    render(
      <form onSubmit={onSubmit}>
        <Field label="Job" error="Pick one"><Autocomplete label="Occupation" name="job" options={JOBS} /></Field>
        <button>Send</button>
      </form>,
    )
    const input = screen.getByRole('combobox', { name: 'Job' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await user.type(input, 'acc{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveReturnedWith({ job: '221111' })
  })
})
