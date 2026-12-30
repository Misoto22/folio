import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../Field/Field'
import { DateField, type DateFieldProps } from './DateField'

const part = (name: string) => screen.getByRole('spinbutton', { name })
const shown = () => screen.getAllByRole<HTMLInputElement>('spinbutton').map(({ value }) => value)
const last = (spy: ReturnType<typeof vi.fn>) => spy.mock.lastCall?.[0] as Date | undefined

describe('DateField typing', () => {
  it('fills the parts in the order of the locale and moves on by itself', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DateField label="Due" locale="en-AU" onValueChange={onValueChange} />)

    await user.click(part('day'))
    await user.keyboard('03042027')

    expect(shown()).toEqual(['03', '04', '2027'])
    // Progress is not an answer: one report, for the one whole date.
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(last(onValueChange)).toEqual(new Date(2027, 3, 3))
  })

  it('moves on when no further digit could belong to the part', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" />)
    await user.click(part('day'))
    await user.keyboard('4')
    expect(part('month')).toHaveFocus()
  })

  it('treats a separator as the end of a part', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" />)
    await user.click(part('day'))
    await user.keyboard('3/4/2027')
    expect(shown()).toEqual(['03', '04', '2027'])
  })

  it('reads a short year when the field is left', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DateField label="Born" locale="en-AU" onValueChange={onValueChange} />)
    await user.click(part('day'))
    await user.keyboard('3/4/68')
    await user.tab()
    expect(last(onValueChange)?.getFullYear()).toBe(1968)
  })

  it('ignores a letter, and refuses to be typed into when read-only', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<DateField label="Due" locale="en-AU" />)
    await user.click(part('day'))
    await user.keyboard('x')
    expect(shown()).toEqual(['', '', ''])

    rerender(<DateField label="Due" locale="en-AU" readOnly value={new Date(2027, 3, 3)} />)
    await user.click(part('day'))
    await user.keyboard('9{ArrowUp}{Backspace}')
    expect(shown()).toEqual(['03', '04', '2027'])
  })

  it('takes a pasted date', async () => {
    const onValueChange = vi.fn()
    render(<DateField label="Due" locale="en-AU" onValueChange={onValueChange} />)
    fireEvent.paste(part('day'), { clipboardData: { getData: () => '2027-04-03' } })
    expect(last(onValueChange)).toEqual(new Date(2027, 3, 3))
  })
})

describe('DateField keys', () => {
  it('steps a part, round the corner, without touching the others', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" defaultValue={new Date(2026, 11, 5)} />)
    part('month').focus()
    await user.keyboard('{ArrowUp}')
    expect(shown()).toEqual(['05', '01', '2026'])
    await user.keyboard('{End}')
    expect(shown()).toEqual(['05', '12', '2026'])
  })

  it('holds the 31st while the month is passing, and settles it on the way out', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DateField label="Due" locale="en-AU" defaultValue={new Date(2026, 0, 31)} onValueChange={onValueChange} />,
    )
    part('month').focus()
    await user.keyboard('{ArrowUp}')
    expect(shown()[0]).toBe('31')
    expect(last(onValueChange)?.getDate()).toBe(28)
    // One more and it is a real day again. Clamping early would have lost it.
    await user.keyboard('{ArrowUp}')
    expect(last(onValueChange)).toEqual(new Date(2026, 2, 31))

    await user.keyboard('{ArrowDown}')
    await user.tab()
    await user.tab()
    expect(shown()).toEqual(['28', '02', '2026'])
  })

  it('clears a part with Backspace, then walks back', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DateField label="Due" locale="en-AU" defaultValue={new Date(2026, 0, 31)} onValueChange={onValueChange} />,
    )
    part('month').focus()
    await user.keyboard('{Backspace}')
    expect(shown()).toEqual(['31', '', '2026'])
    expect(last(onValueChange)).toBeUndefined()
    await user.keyboard('{Backspace}')
    expect(part('day')).toHaveFocus()
  })

  it('moves between parts with the arrows, and stops at the ends', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" />)
    part('day').focus()
    await user.keyboard('{ArrowRight}')
    expect(part('month')).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(part('day')).toHaveFocus()
  })
})

describe('DateField value', () => {
  function Held(props: DateFieldProps) {
    const [value, setValue] = useState<Date | undefined>(new Date(2026, 0, 31))
    return (
      <>
        <DateField {...props} label="Due" locale="en-AU" value={value} onValueChange={setValue} />
        <button onClick={() => setValue(undefined)}>Reset</button>
      </>
    )
  }

  it('keeps the other parts when its own "not a date any more" comes back', async () => {
    const user = userEvent.setup()
    render(<Held />)
    part('month').focus()
    await user.keyboard('{Backspace}')
    expect(shown()).toEqual(['31', '', '2026'])
  })

  it('empties when the caller clears it', async () => {
    const user = userEvent.setup()
    render(<Held />)
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(shown()).toEqual(['', '', ''])
  })

  it('puts back a date the caller refused to change', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" value={new Date(2026, 0, 31)} />)
    part('month').focus()
    await user.keyboard('{ArrowUp}')
    await user.tab()
    await user.tab()
    expect(shown()).toEqual(['31', '01', '2026'])
  })

  it('submits yyyy-mm-dd, and nothing while it is unfinished', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <DateField label="Due" name="due" locale="en-AU" defaultValue={new Date(2026, 0, 5)} />
      </form>,
    )
    const data = () => new FormData(container.querySelector('form')!).get('due')
    expect(data()).toBe('2026-01-05')
    part('month').focus()
    await user.keyboard('{Backspace}')
    expect(data()).toBe('')
  })
})

describe('DateField wiring', () => {
  it('reports a date out of range as it stands, and marks it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DateField label="Due" locale="en-AU" min={new Date(2026, 5, 1)} onValueChange={onValueChange} />,
    )
    await user.click(part('day'))
    await user.keyboard('31052026')
    expect(last(onValueChange)).toEqual(new Date(2026, 4, 31))
    expect(part('day')).toHaveAttribute('aria-invalid', 'true')
    await user.click(part('day'))
    await user.keyboard('01062026')
    expect(part('day')).not.toHaveAttribute('aria-invalid')
  })

  it('takes its name, its message and its state from a Field', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Date of birth" required error="Enter a date.">
        <DateField locale="en-AU" />
      </Field>,
    )
    const group = screen.getByRole('group', { name: /Date of birth/ })
    expect(group).toHaveAccessibleDescription('Enter a date.')
    expect(part('day')).toHaveAccessibleDescription('Enter a date.')
    expect(part('month')).toHaveAttribute('aria-required', 'true')
    expect(part('month')).toHaveAttribute('aria-invalid', 'true')

    await user.click(screen.getByText('Date of birth'))
    expect(part('day')).toHaveFocus()
  })

  it('announces a month as its number and an empty part as its placeholder', () => {
    render(<DateField label="Due" locale="de" />)
    expect(part('Jahr')).toHaveAttribute('aria-valuetext', 'jjjj')
    expect(part('Jahr')).not.toHaveAttribute('aria-valuenow')
  })

  it('leaves the tab order when disabled', async () => {
    const user = userEvent.setup()
    render(<DateField label="Due" locale="en-AU" disabled />)
    await user.tab()
    expect(document.body).toHaveFocus()
  })
})
