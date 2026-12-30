import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from '../Checkbox/Checkbox'
import { Field } from '../Field/Field'
import { Input } from '../Input/Input'
import { ListBox, ListBoxItem } from '../ListBox/ListBox'
import { Slider } from '../Slider/Slider'
import { Fieldset } from './Fieldset'

describe('Fieldset', () => {
  it('is a group named by its legend', () => {
    render(<Fieldset legend="Billing address">x</Fieldset>)
    expect(screen.getByRole('group', { name: 'Billing address' }).tagName).toBe('FIELDSET')
  })

  it('announces the description, the error and whatever the caller pointed at', () => {
    render(
      <>
        <span id="extra">Elsewhere.</span>
        <Fieldset legend="Dates" description="Local time." error="Ends first." aria-describedby="extra">
          x
        </Fieldset>
      </>,
    )
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Elsewhere. Local time. Ends first.')
  })

  it('points at nothing when there is nothing to describe', () => {
    render(<Fieldset legend="Dates">x</Fieldset>)
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-describedby')
  })

  it('switches off native controls, and the two that have no native control in them', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Fieldset legend="Delivery" disabled>
          <Field label="Street"><Input name="street" defaultValue="1 High St" /></Field>
          <Checkbox name="gift" defaultChecked>Gift wrap</Checkbox>
          <Slider label="Tip" defaultValue={[10]} />
          <ListBox label="Speed" name="speed" defaultValue="fast">
            <ListBoxItem value="fast">Fast</ListBoxItem>
          </ListBox>
        </Fieldset>
      </form>,
    )
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('checkbox')).toBeDisabled()
    expect(screen.getByRole('slider')).toHaveAttribute('data-disabled')
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-disabled', 'true')

    // Nothing in it is a tab stop, and nothing in it is submitted.
    await user.tab()
    expect(document.body).toHaveFocus()
    expect([...new FormData(container.querySelector('form')!).keys()]).toEqual([])
  })

  it('stays off inside a disabled parent, whatever it says itself', () => {
    render(
      <Fieldset legend="Outer" disabled>
        <Fieldset legend="Inner"><Slider label="Tip" /></Fieldset>
      </Fieldset>,
    )
    expect(screen.getByRole('slider')).toHaveAttribute('data-disabled')
  })
})
