import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from '../Checkbox/Checkbox'
import { Field } from '../Field/Field'
import { CheckboxGroup, CheckboxGroupAll, type CheckboxGroupProps } from './CheckboxGroup'

const Channels = (props: Partial<CheckboxGroupProps>) => (
  <CheckboxGroup label="Channels" {...props}>
    <CheckboxGroupAll values={['email', 'sms']}>Every channel</CheckboxGroupAll>
    <Checkbox value="email">Email</Checkbox>
    <Checkbox value="sms">SMS</Checkbox>
    <Checkbox value="fax" disabled>Fax</Checkbox>
  </CheckboxGroup>
)

const box = (name: string) => screen.getByRole('checkbox', { name })

describe('CheckboxGroup', () => {
  it('keeps one array, in the order things were ticked', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<Channels onValueChange={seen} />)

    await user.click(box('SMS'))
    await user.click(screen.getByText('Email'))
    expect(seen).toHaveBeenLastCalledWith(['sms', 'email'])

    await user.click(box('SMS'))
    expect(seen).toHaveBeenLastCalledWith(['email'])
  })

  it('does not move when a controlled parent refuses', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<Channels value={['email']} onValueChange={seen} />)

    await user.click(box('SMS'))
    expect(box('SMS')).not.toBeChecked()
    // The refused change is not remembered as if it had happened.
    await user.click(box('SMS'))
    expect(seen).toHaveBeenLastCalledWith(['email', 'sms'])
  })

  it('reports on the boxes it stands for, and sets them all', async () => {
    const user = userEvent.setup()
    const seen = vi.fn()
    render(<Channels defaultValue={['email', 'fax']} onValueChange={seen} />)
    expect(box('Every channel')).toBePartiallyChecked()

    await user.click(box('Every channel'))
    expect(box('Every channel')).toBeChecked()

    // The value it was not given is left alone both ways.
    await user.click(box('Every channel'))
    expect(seen).toHaveBeenLastCalledWith(['fax'])
    expect(box('Every channel')).not.toBeChecked()
  })

  it('submits one entry per ticked box and none for the select-all row', () => {
    const { container } = render(
      <form><Channels name="via" defaultValue={['email', 'sms']} /></form>,
    )
    const data = new FormData(container.querySelector('form')!)
    expect(data.getAll('via')).toEqual(['email', 'sms'])
    expect([...data.keys()]).toEqual(['via', 'via'])
  })

  it('returns to its first state when the form is reset', async () => {
    const user = userEvent.setup()
    const { container } = render(<form><Channels defaultValue={['email']} /></form>)
    await user.click(box('Every channel'))
    await user.click(box('Every channel'))
    expect(box('Email')).not.toBeChecked()

    act(() => container.querySelector('form')!.reset())
    expect(box('Email')).toBeChecked()
    expect(box('SMS')).not.toBeChecked()
    expect(box('Every channel')).toBePartiallyChecked()
  })

  it('restores several boxes in one reset', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <CheckboxGroup label="Days" defaultValue={['mon', 'tue']}>
          <Checkbox value="mon">Mon</Checkbox>
          <Checkbox value="tue">Tue</Checkbox>
        </CheckboxGroup>
      </form>,
    )
    await user.click(box('Mon'))
    await user.click(box('Tue'))
    act(() => container.querySelector('form')!.reset())
    expect(box('Mon')).toBeChecked()
    expect(box('Tue')).toBeChecked()
  })

  it('announces the description and the error with the group, and marks the boxes', () => {
    render(<Channels description="Pick any." error="Pick at least one." />)
    const group = screen.getByRole('group', { name: 'Channels' })
    expect(group).toHaveAccessibleDescription('Pick any. Pick at least one.')
    expect(group).not.toHaveAttribute('aria-invalid')
    expect(box('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('disables every box, including one that says otherwise', () => {
    render(
      <CheckboxGroup label="Days" disabled>
        <Checkbox value="mon" disabled={false}>Mon</Checkbox>
      </CheckboxGroup>,
    )
    expect(box('Mon')).toBeDisabled()
  })

  it('takes its name from a Field without passing it on to the boxes', () => {
    render(
      <Field label="Channels" required error="Pick one.">
        <CheckboxGroup><Checkbox value="email">Email</Checkbox></CheckboxGroup>
      </Field>,
    )
    const group = screen.getByRole('group', { name: 'Channels' })
    expect(group).toHaveAccessibleDescription('Pick one.')
    expect(group).not.toHaveAttribute('aria-required')
    expect(box('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('follows a controlled value', async () => {
    const user = userEvent.setup()
    function Held() {
      const [value, setValue] = useState<string[]>([])
      return <Channels value={value} onValueChange={setValue} />
    }
    render(<Held />)
    await user.click(box('Every channel'))
    expect(box('Email')).toBeChecked()
    expect(box('SMS')).toBeChecked()
    expect(box('Fax')).not.toBeChecked()
  })
})
