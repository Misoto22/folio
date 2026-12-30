import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Check, Minus } from '../../icons'
import { Field } from '../Field/Field'
import { Checkbox } from './Checkbox'

/**
 * The drawn path is what tells the dash from the tick, without leaning on the
 * icon set's class names. Render the icon the state is supposed to draw and compare
 * against it, rather than pinning path data a version bump is free to redraw.
 */
const glyph = (container: HTMLElement) =>
  container.querySelector('svg path')?.getAttribute('d') ?? ''

const drawn = (Icon: typeof Check) => {
  const { container } = render(<Icon />)
  return container.querySelector('svg path')?.getAttribute('d') ?? ''
}

describe('Checkbox', () => {
  it('draws the dash for an uncontrolled indeterminate box', () => {
    // The tick here is the "all of them" picture on a partly selected list —
    // the one thing the indeterminate state exists to avoid saying.
    const { container } = render(<Checkbox aria-label="Select all" defaultChecked="indeterminate" />)
    expect(glyph(container)).toBe(drawn(Minus))
  })

  it('draws the dash for a controlled indeterminate box', () => {
    const { container } = render(
      <Checkbox aria-label="Select all" checked="indeterminate" onCheckedChange={() => {}} />,
    )
    expect(glyph(container)).toBe(drawn(Minus))
  })

  it('draws the tick when it is simply checked', () => {
    const { container } = render(<Checkbox aria-label="Ship on merge" defaultChecked />)
    expect(glyph(container)).toBe(drawn(Check))
  })

  it('is the bare box without words, with className on it', () => {
    const { container } = render(<Checkbox aria-label="Row 1" className="ms-2" />)
    expect(container.firstElementChild).toBe(screen.getByRole('checkbox', { name: 'Row 1' }))
    expect(container.firstElementChild).toHaveClass('ms-2')
  })

  it('labels itself, and keeps the description out of the name', async () => {
    const user = userEvent.setup()
    render(<Checkbox description="Seven days ahead.">Remind me</Checkbox>)
    const box = screen.getByRole('checkbox', { name: 'Remind me' })
    expect(box).toHaveAccessibleDescription('Seven days ahead.')
    await user.click(screen.getByText('Seven days ahead.'))
    expect(box).toBeChecked()
  })

  it('is announced and drawn invalid, from the prop or from a Field', () => {
    render(
      <>
        <Checkbox invalid>Terms</Checkbox>
        <Field label="Consent" error="Required."><Checkbox /></Field>
      </>,
    )
    for (const box of screen.getAllByRole('checkbox')) {
      expect(box).toHaveAttribute('aria-invalid', 'true')
      expect(box.className).toContain('border-(--danger)')
    }
    expect(screen.getByRole('checkbox', { name: 'Consent' })).toHaveAccessibleDescription('Required.')
  })
})
