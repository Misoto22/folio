import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { RadioGroup, RadioGroupItem, type RadioGroupProps } from './RadioGroup'

const Plans = (props: Partial<RadioGroupProps>) => (
  <RadioGroup defaultValue="solo" aria-label="Plan" {...props}>
    <RadioGroupItem value="solo" description="One seat.">Solo</RadioGroupItem>
    <RadioGroupItem value="studio">Studio</RadioGroupItem>
  </RadioGroup>
)

describe('RadioGroup', () => {
  it('keeps the description out of the name and inside the click target', async () => {
    const user = userEvent.setup()
    render(<Plans defaultValue="studio" />)
    const solo = screen.getByRole('radio', { name: 'Solo' })
    expect(solo).toHaveAccessibleDescription('One seat.')
    await user.click(screen.getByText('One seat.'))
    expect(solo).toBeChecked()
  })

  it.each(['{ArrowDown}', '{ArrowRight}'])('moves with %s when it is horizontal', async (key) => {
    // The primitive drops two of the four once it is told an orientation, and a
    // row that wraps has all four directions.
    const user = userEvent.setup()
    render(<Plans orientation="horizontal" />)
    await user.tab()
    await user.keyboard(key)
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Studio' })).toHaveFocus())
  })

  it('lays horizontal options out in a row', () => {
    render(<Plans orientation="horizontal" />)
    expect(screen.getByRole('radiogroup')).not.toHaveClass('flex-col')
  })

  it('marks the group and every circle when a Field has an error', () => {
    render(<Field label="Plan" error="Pick one."><Plans aria-label={undefined} variant="card" /></Field>)
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toHaveAttribute('aria-invalid', 'true')
    for (const radio of screen.getAllByRole('radio')) expect(radio.className).toContain('border-(--danger)')
  })

  it('is not invalid by default', () => {
    render(<Plans />)
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid')
  })
})
