import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { Textarea } from './Textarea'

const box = () => screen.getByRole<HTMLTextAreaElement>('textbox')

describe('Textarea', () => {
  afterEach(() => vi.restoreAllMocks())

  it('counts what is typed and describes the field with it', async () => {
    render(
      <Field label="Bio" hint="Shown on your profile.">
        <Textarea showCount maxLength={20} defaultValue="Hello" />
      </Field>,
    )
    expect(box()).toHaveAccessibleDescription('Shown on your profile. 5/20')
    await userEvent.type(box(), '!!')
    expect(box()).toHaveAccessibleDescription('Shown on your profile. 7/20')
  })

  it('speaks up only as the limit comes close', async () => {
    render(<Textarea aria-label="Bio" showCount maxLength={10} defaultValue="12345678" />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await userEvent.type(box(), '9')
    expect(screen.getByRole('status')).toHaveTextContent('9/10')
  })

  it('counts a controlled value by the value, not by the keystrokes', async () => {
    render(<Textarea aria-label="Bio" showCount value="abc" onChange={() => {}} />)
    await userEvent.type(box(), 'def')
    expect(box()).toHaveAccessibleDescription('3')
  })

  it('counts again after the form is reset', async () => {
    const { container } = render(
      <form><Textarea aria-label="Bio" showCount defaultValue="ab" /></form>,
    )
    await userEvent.type(box(), 'cdef')
    container.querySelector('form')!.reset()
    await waitFor(() => expect(box()).toHaveAccessibleDescription('2'))
  })

  it('starts at rows and stops at maxRows', () => {
    render(<Textarea aria-label="Bio" autoGrow rows={3} maxRows={6} />)
    expect(box().style.minHeight).toContain('3 * 1lh')
    expect(box().style.maxHeight).toContain('6 * 1lh')
  })

  it('measures the content where the browser cannot size a field itself', async () => {
    vi.spyOn(CSS, 'supports').mockReturnValue(false)
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(140)
    render(<Textarea aria-label="Bio" autoGrow />)
    expect(box().style.height).toBe('140px')
  })

  it('stays a bare textarea when nothing was asked of it', () => {
    const { container } = render(<Textarea aria-label="Bio" className="max-w-md" />)
    expect(container.firstElementChild).toBe(box())
    expect(box()).toHaveClass('max-w-md')
    expect(box()).not.toHaveAttribute('aria-describedby')
  })
})
