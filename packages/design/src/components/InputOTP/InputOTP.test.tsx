import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { InputOTP } from './InputOTP'

const box = () => screen.getByRole<HTMLInputElement>('textbox')
const slots = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot-index]')].map((slot) => slot.textContent)

describe('InputOTP', () => {
  it('is one field, wired by a Field and offered to the phone', () => {
    render(
      <Field label="Code" error="That code has expired.">
        <InputOTP />
      </Field>,
    )
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(box()).toHaveAccessibleName('Code')
    expect(box()).toHaveAccessibleDescription('That code has expired.')
    expect(box()).toHaveAttribute('aria-invalid', 'true')
    expect(box()).toHaveAttribute('autocomplete', 'one-time-code')
    expect(box()).toHaveAttribute('inputmode', 'numeric')
  })

  it('draws a character to a slot and reports the finished code once', async () => {
    const done = vi.fn()
    const { container } = render(<InputOTP aria-label="Code" length={4} onComplete={done} />)
    await userEvent.type(box(), '12a34')
    expect(slots(container)).toEqual(['1', '2', '3', '4'])
    expect(done).toHaveBeenCalledExactlyOnceWith('1234')
  })

  it('pastes a code past its separators, through onChange as well', async () => {
    const changed = vi.fn()
    const done = vi.fn()
    render(<InputOTP aria-label="Code" onChange={(e) => changed(e.target.value)} onComplete={done} />)
    box().focus()
    await userEvent.paste('123-456')
    expect(box()).toHaveValue('123456')
    expect(changed).toHaveBeenCalledExactlyOnceWith('123456')
    expect(done).toHaveBeenCalledExactlyOnceWith('123456')
  })

  it('ignores a paste with nothing usable in it', async () => {
    render(<InputOTP aria-label="Code" defaultValue="12" />)
    box().focus()
    await userEvent.paste('hello')
    expect(box()).toHaveValue('12')
  })

  it('takes full-width digits for the digits they are', () => {
    render(<InputOTP aria-label="Code" />)
    fireEvent.change(box(), { target: { value: '１２３' } })
    expect(box()).toHaveValue('123')
  })

  it('keeps letters and their case when the code has them', async () => {
    render(<InputOTP aria-label="Code" length={5} characters="alphanumeric" />)
    await userEvent.type(box(), 'aB-3_x')
    expect(box()).toHaveValue('aB3x')
    expect(box()).toHaveAttribute('inputmode', 'text')
  })

  it('replaces the character under an arrowed-to slot rather than pushing the rest along', async () => {
    render(<InputOTP aria-label="Code" length={4} defaultValue="1234" />)
    box().focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}9')
    expect(box()).toHaveValue('1934')
    expect([box().selectionStart, box().selectionEnd]).toEqual([2, 3])
  })

  it('deletes backwards from the end', async () => {
    render(<InputOTP aria-label="Code" length={4} defaultValue="1234" />)
    box().focus()
    await userEvent.keyboard('{Backspace}{Backspace}')
    expect(box()).toHaveValue('12')
  })

  it('follows a parent that clears it', async () => {
    function Host() {
      const [code, setCode] = useState('')
      return <InputOTP aria-label="Code" length={3} value={code} onValueChange={(next) => setCode(next.length === 3 ? '' : next)} />
    }
    const { container } = render(<Host />)
    await userEvent.type(box(), '123')
    expect(slots(container)).toEqual(['', '', ''])
  })

  it('submits under its name, and tells the form when half a code is there', () => {
    const { container } = render(
      <form><InputOTP aria-label="Code" name="otp" defaultValue="123" /></form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).get('otp')).toBe('123')
    expect(form.checkValidity()).toBe(false)
    fireEvent.change(box(), { target: { value: '123456' } })
    expect(form.checkValidity()).toBe(true)
  })

  it('keeps the drawn slots out of the accessibility tree', () => {
    const { container } = render(<InputOTP aria-label="Code" groupSize={3} />)
    for (const part of container.querySelectorAll('[data-slot-index]')) {
      expect(part).toHaveAttribute('aria-hidden', 'true')
    }
  })
})
