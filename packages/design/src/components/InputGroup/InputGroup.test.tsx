import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../Button/Button'
import { Field } from '../Field/Field'
import { InputGroup } from './InputGroup'

describe('InputGroup', () => {
  it('takes the label, hint and required state from a Field, on the input itself', () => {
    render(
      <Field label="Website" hint="Public." required>
        <InputGroup prefix="https://" suffix=".com" />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: /Website/ })
    expect(input).toHaveAccessibleDescription('Public. https:// .com')
    expect(input).toHaveAttribute('aria-required', 'true')
  })

  it('does not describe the input with a glyph that has nothing to say', () => {
    render(<InputGroup aria-label="Email" prefix={<svg aria-hidden />} />)
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby')
  })

  it('puts the caret in the field when the prefix is pressed', async () => {
    render(<InputGroup aria-label="Website" prefix="https://" />)
    await userEvent.click(screen.getByText('https://'))
    expect(screen.getByRole('textbox')).toHaveFocus()
  })

  it('leaves focus on the action when that is what was pressed', async () => {
    const copy = vi.fn()
    render(<InputGroup aria-label="Key" action={<Button onClick={copy}>Copy</Button>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(copy).toHaveBeenCalledOnce()
    expect(screen.getByRole('textbox')).not.toHaveFocus()
  })

  it('draws the invalid state on the group, from either spelling', () => {
    const { container, rerender } = render(<InputGroup aria-label="Price" invalid />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
    expect(container.firstElementChild).toHaveClass('border-(--danger)')

    rerender(<InputGroup aria-label="Price" aria-invalid="true" />)
    expect(container.firstElementChild).toHaveClass('border-(--danger)')
  })

  it('submits the value without what the slots print', () => {
    const { container } = render(
      <form>
        <InputGroup aria-label="Website" name="site" prefix="https://" defaultValue="folio" />
      </form>,
    )
    expect([...new FormData(container.querySelector('form')!)]).toEqual([['site', 'folio']])
  })
})
