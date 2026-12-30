import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Check, X } from '../../icons'
import { Field } from '../Field/Field'
import { Switch } from './Switch'

describe('Switch', () => {
  it('renders the bare track when it has no words, with className on it', () => {
    const { container } = render(<Switch aria-label="Digest" className="ms-auto" />)
    expect(container.firstElementChild).toBe(screen.getByRole('switch', { name: 'Digest' }))
    expect(container.firstElementChild).toHaveClass('ms-auto')
  })

  it('labels itself, and keeps the description out of the name', async () => {
    const user = userEvent.setup()
    render(<Switch description="Every Monday.">Weekly digest</Switch>)
    const control = screen.getByRole('switch', { name: 'Weekly digest' })
    expect(control).toHaveAccessibleDescription('Every Monday.')

    await user.click(screen.getByText('Every Monday.'))
    expect(control).toBeChecked()
  })

  it('keeps a Field message beside its own description', () => {
    render(
      <Field label="Email" error="Could not save."><Switch description="Every Monday.">Digest</Switch></Field>,
    )
    const control = screen.getByRole('switch', { name: 'Email Digest' })
    expect(control).toHaveAccessibleDescription('Could not save. Every Monday.')
  })

  it('draws its icons without announcing them', () => {
    const { container } = render(<Switch onIcon={Check} offIcon={X}>Digest</Switch>)
    expect(container.querySelectorAll('svg[aria-hidden]')).toHaveLength(2)
    expect(screen.getByRole('switch', { name: 'Digest' })).toBeInTheDocument()
  })

  it('has a track for every size', () => {
    const heights = (['sm', 'md', 'lg'] as const).map((size) => {
      const { container, unmount } = render(<Switch size={size} aria-label="Digest" />)
      const height = /--track-h:var\(--[\w-]+,([\d.]+rem)\)/.exec(container.firstElementChild!.className)?.[1]
      unmount()
      return height
    })
    expect(heights).toEqual(['1.25rem', '1.5rem', '1.75rem'])
  })
})
