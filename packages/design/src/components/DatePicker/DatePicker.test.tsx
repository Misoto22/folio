import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { enAU } from 'react-day-picker/locale'
import { Field } from '../Field/Field'
import { DatePicker, DateRangePicker } from './DatePicker'

const startOfToday = () => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date
}

describe('DatePicker', () => {
  it('announces the printed date as well as the name', () => {
    // `format` is the only place the chosen date is written. A name that
    // replaces the trigger's text hides the whole answer.
    render(<DatePicker label="Publish on" defaultValue={new Date(2026, 0, 9)} format={() => '9 Jan 2026'} />)
    expect(screen.getByRole('button')).toHaveAccessibleName('Publish on 9 Jan 2026')
  })

  it('refuses a preset the calendar itself would refuse', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        label="Publish on"
        presets
        disabledDates={{ before: new Date(3000, 0, 1) }}
        onValueChange={onValueChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Publish on/ }))
    const today = await screen.findByRole('button', { name: 'Today' })
    expect(today).toBeDisabled()

    await user.click(today)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('leaves a reachable preset alone', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker label="Publish on" presets onValueChange={onValueChange} />)

    await user.click(screen.getByRole('button', { name: /Publish on/ }))
    await user.click(await screen.findByRole('button', { name: 'Today' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange.mock.calls[0][0].getDate()).toBe(startOfToday().getDate())
  })
})

describe('invalid dates', () => {
  it.each([
    ['DatePicker', DatePicker],
    ['DateRangePicker', DateRangePicker],
  ])('%s shows the error on its own edge, as every other field does', (_, Picker) => {
    const { rerender } = render(<Picker label="Due" />)
    expect(screen.getByRole('button', { name: /Due/ })).not.toHaveClass('border-(--danger)')
    rerender(<Picker label="Due" aria-invalid />)
    expect(screen.getByRole('button', { name: /Due/ })).toHaveClass('border-(--danger)')
  })
})

describe('DateRangePicker', () => {
  it('announces the printed range as well as the name', () => {
    render(
      <DateRangePicker
        label="Reporting period"
        defaultValue={{ from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) }}
        format={(date) => (date.getDate() === 1 ? 'start' : 'end')}
      />,
    )
    expect(screen.getByRole('button', { name: /Reporting period/ })).toHaveAccessibleName(
      'Reporting period start – end',
    )
  })

  it('refuses a preset whose ends the calendar refuses', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DateRangePicker
        label="Reporting period"
        disabledDates={{ before: new Date(3000, 0, 1) }}
        onValueChange={onValueChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Reporting period/ }))
    expect(await screen.findByRole('button', { name: 'Last 7 days' })).toBeDisabled()
  })
})

/** The parts on show, which are how a typed picker prints its value. */
const shown = () => screen.getAllByRole<HTMLInputElement>('spinbutton').map(({ value }) => value)

describe('opening', () => {
  it('closes the month picker on the first Escape and the calendar on the second', async () => {
    const user = userEvent.setup()
    render(<DatePicker label="Publish on" value={new Date(2026, 0, 12)} />)
    await user.click(screen.getByRole('button', { name: /Publish on/ }))
    await user.click(screen.getByRole('button', { name: /January 2026/ }))
    expect(screen.getByRole('dialog', { name: 'Month and year' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Month and year' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /January 2026/ })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Publish on' })).not.toBeInTheDocument()
  })

  it('opens on the chosen month rather than on this one', async () => {
    const user = userEvent.setup()
    render(<DatePicker label="Born" defaultValue={new Date(1968, 4, 9)} />)
    await user.click(screen.getByRole('button', { name: /Born/ }))
    expect(await screen.findByRole('button', { name: 'May 1968' })).toBeInTheDocument()
  })

  it('opens on defaultMonth while nothing is chosen, and stops at min and max', async () => {
    const user = userEvent.setup()
    render(
      <DatePicker
        label="Visit"
        defaultMonth={new Date(2030, 2, 1)}
        min={new Date(2030, 2, 10)}
        max={new Date(2030, 2, 20)}
      />,
    )
    await user.click(screen.getByRole('button', { name: /Visit/ }))
    expect(await screen.findByRole('button', { name: /^9, / })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^10, / })).toBeEnabled()
    expect(screen.getByRole('button', { name: /^21, / })).toBeDisabled()
  })

  it('says which shortcut is the one chosen', async () => {
    const user = userEvent.setup()
    render(<DatePicker label="Due" presets defaultValue={new Date()} />)
    await user.click(screen.getByRole('button', { name: /Due/ }))
    expect(await screen.findByRole('button', { name: 'Today' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Tomorrow' })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('clearing', () => {
  it('empties a held date, and leaves focus on the control', async () => {
    const user = userEvent.setup()
    function Held() {
      const [date, setDate] = useState<Date | undefined>(undefined)
      return (
        <>
          <DatePicker label="Due" clearable value={date} onValueChange={setDate} format={() => 'chosen'} />
          <button onClick={() => setDate(new Date(2026, 0, 9))}>Set</button>
        </>
      )
    }
    render(<Held />)
    expect(screen.queryByRole('button', { name: 'Clear date' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Set' }))
    await user.click(screen.getByRole('button', { name: 'Clear date' }))

    // Held by undefined, the old date used to come back from the picker's own copy.
    const trigger = screen.getByRole('button', { name: 'Due Pick a date' })
    expect(trigger).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Clear date' })).toBeNull()
  })

  it('clears a range', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DateRangePicker
        label="Period"
        clearable
        defaultValue={{ from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) }}
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Clear dates' }))
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
    expect(screen.getByRole('button', { name: 'Period Pick a range' })).toBeInTheDocument()
  })
})

describe('editable', () => {
  it('types into the same value the calendar sets', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker label="Due" editable locale={enAU} name="due" onValueChange={onValueChange} />)

    await user.click(screen.getByRole('spinbutton', { name: 'day' }))
    await user.keyboard('09032027')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 2, 9))

    await user.click(screen.getByRole('button', { name: 'Open calendar' }))
    expect(await screen.findByRole('button', { name: 'March 2027' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^10, / }))
    expect(shown()).toEqual(['10', '03', '2027'])
    expect(document.querySelector<HTMLInputElement>('input[name=due]')?.value).toBe('2027-03-10')
  })

  it('opens the calendar with Alt and the down arrow', async () => {
    const user = userEvent.setup()
    render(<DatePicker label="Due" editable locale={enAU} />)
    await user.click(screen.getByRole('spinbutton', { name: 'day' }))
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(await screen.findByRole('dialog', { name: 'Due' })).toBeInTheDocument()
  })

  it('marks a typed day the calendar would have refused', async () => {
    render(
      <DatePicker
        label="Visit"
        editable
        locale={enAU}
        disabledDates={{ dayOfWeek: [0] }}
        defaultValue={new Date(2026, 8, 6)}
      />,
    )
    expect(screen.getByRole('spinbutton', { name: 'day' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('carries required and the label of a Field', async () => {
    render(
      <Field label="Due" required hint="A weekday.">
        <DatePicker label="Due" editable locale={enAU} />
      </Field>,
    )
    expect(screen.getByRole('group', { name: /Due/ })).toHaveAccessibleDescription('A weekday.')
    expect(screen.getByRole('spinbutton', { name: 'day' })).toHaveAttribute('aria-required', 'true')
  })

  it('types a range as two dates, and marks one that runs backwards', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DateRangePicker label="Stay" editable locale={enAU} onValueChange={onValueChange} />)

    const start = screen.getByRole('group', { name: 'Start date' })
    const end = screen.getByRole('group', { name: 'End date' })
    await user.click(within(start).getByRole('spinbutton', { name: 'day' }))
    await user.keyboard('09032027')
    expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2027, 2, 9), to: undefined })

    await user.click(within(end).getByRole('spinbutton', { name: 'day' }))
    await user.keyboard('08032027')
    expect(within(end).getByRole('spinbutton', { name: 'day' })).toHaveAttribute('aria-invalid', 'true')
    await user.click(within(end).getByRole('spinbutton', { name: 'day' }))
    await user.keyboard('12032027')
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: new Date(2027, 2, 9),
      to: new Date(2027, 2, 12),
    })
    expect(within(end).getByRole('spinbutton', { name: 'day' })).not.toHaveAttribute('aria-invalid')
  })
})

describe('a range of one day', () => {
  const day = new Date(2026, 0, 9)

  it('is printed once, not as a range still waiting for its end', () => {
    render(<DateRangePicker label="Stay" defaultValue={{ from: day, to: day }} format={() => '9 Jan'} />)
    expect(screen.getByRole('button')).toHaveAccessibleName('Stay 9 Jan')
  })

  it('still reads as unfinished after a single click', async () => {
    const user = userEvent.setup()
    render(<DateRangePicker label="Stay" defaultMonth={day} format={() => '9 Jan'} />)
    await user.click(screen.getByRole('button', { name: /Stay/ }))
    await user.click((await screen.findAllByRole('button', { name: /^9, .*January/ }))[0]!)
    expect(screen.getByText('9 Jan – …')).toBeInTheDocument()
  })
})
