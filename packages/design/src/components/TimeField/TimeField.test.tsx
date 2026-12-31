import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TimeField } from './TimeField'

const part = (name: string) => screen.getByRole('spinbutton', { name })
const shown = () => screen.getAllByRole<HTMLInputElement>('spinbutton').map(({ value }) => value)

describe('TimeField', () => {
  it('reports the twenty-four-hour clock whatever the reader sees', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<TimeField label="Starts" locale="en-US" onValueChange={onValueChange} />)
    await user.click(part('hour'))
    await user.keyboard('230p')
    expect(shown()).toEqual(['02', '30', 'PM'])
    expect(onValueChange).toHaveBeenLastCalledWith('14:30')
  })

  it('has no day period where the locale has none', () => {
    render(<TimeField label="Starts" locale="de" defaultValue="14:30" />)
    expect(shown()).toEqual(['14', '30'])
  })

  it('switches the day period with the arrows', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <TimeField label="Starts" locale="en-US" defaultValue="09:05" onValueChange={onValueChange} />,
    )
    part('AM/PM').focus()
    await user.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith('21:05')
  })

  it('pages minutes by a quarter of an hour', async () => {
    const user = userEvent.setup()
    render(<TimeField label="Starts" locale="de" defaultValue="09:05" />)
    part('Minute').focus()
    await user.keyboard('{PageUp}')
    expect(shown()).toEqual(['09', '20'])
  })

  it('shows and reports seconds when asked for them', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <TimeField label="At" locale="de" granularity="second" defaultValue="09:05" onValueChange={onValueChange} />,
    )
    part('Sekunde').focus()
    await user.keyboard('7')
    expect(onValueChange).toHaveBeenLastCalledWith('09:05:07')
  })

  it('keeps the time when the clock it is shown on changes', () => {
    const { rerender } = render(<TimeField label="At" locale="en-US" defaultValue="15:20" />)
    expect(shown()).toEqual(['03', '20', 'PM'])
    rerender(<TimeField label="At" locale="de" defaultValue="15:20" />)
    expect(shown()).toEqual(['15', '20'])
  })

  it('marks a time outside its span, and lets the span cross midnight', () => {
    const { rerender } = render(<TimeField label="At" locale="de" value="08:00" min="09:00" max="17:00" />)
    expect(part('Stunde')).toHaveAttribute('aria-invalid', 'true')
    rerender(<TimeField label="At" locale="de" value="23:30" min="22:00" max="06:00" />)
    expect(part('Stunde')).not.toHaveAttribute('aria-invalid')
    rerender(<TimeField label="At" locale="de" value="12:00" min="22:00" max="06:00" />)
    expect(part('Stunde')).toHaveAttribute('aria-invalid', 'true')
  })

  it('draws nothing from a value that is not a time', () => {
    render(<TimeField label="At" locale="de" defaultValue="soon" name="at" />)
    expect(shown()).toEqual(['', ''])
  })
})
