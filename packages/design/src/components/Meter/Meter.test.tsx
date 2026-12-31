import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Meter, type MeterThreshold } from './Meter'

const DISK: MeterThreshold[] = [
  { from: 90, tone: 'danger', label: 'Almost full' },
  { from: 70, tone: 'warning', label: 'Filling up' },
]
const fill = () => screen.getByRole('meter').firstElementChild as HTMLElement

describe('Meter', () => {
  it('announces a level in a range, not an operation in progress', () => {
    render(<Meter label="Storage" value={30} max={50} formatValue={(v, max) => `${v} of ${max} GB`} />)
    const meter = screen.getByRole('meter', { name: 'Storage' })
    expect(meter).toHaveAttribute('aria-valuenow', '30')
    expect(meter).toHaveAttribute('aria-valuemax', '50')
    expect(meter).toHaveAttribute('aria-valuetext', '30 of 50 GB')
    expect(fill()).toHaveStyle({ width: '60%' })
  })

  it('measures from min, which need not be zero', () => {
    render(<Meter label="Temperature" value={20} min={10} max={30} />)
    expect(fill()).toHaveStyle({ width: '50%' })
  })

  it.each([
    [69, 'text-(--accent)', '69%'],
    [70, 'text-(--warn)', '70%, Filling up'],
    [95, 'text-(--danger-ink)', '95%, Almost full'],
  ])('puts %i in its band and says so in words', (value, tone, text) => {
    render(<Meter label="Storage" value={value} thresholds={DISK} />)
    expect(fill()).toHaveClass(tone)
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', text)
  })

  it('holds a reading past either end inside the track', () => {
    const { rerender } = render(<Meter label="Seats" value={14} max={10} />)
    expect(fill()).toHaveStyle({ width: '100%' })
    rerender(<Meter label="Seats" value={-3} max={10} />)
    expect(fill()).toHaveStyle({ width: '0%' })
  })

  it('draws an empty track for a range with no length', () => {
    render(<Meter label="Quota" value={0} max={0} />)
    expect(fill()).toHaveStyle({ width: '0%' })
  })

  it('keeps the band and the name announced when the row is hidden', () => {
    render(<Meter label="Storage" value={95} thresholds={DISK} hideLabel />)
    expect(screen.queryByText('Storage')).not.toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '95%, Almost full')
  })
})
