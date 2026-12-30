import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProgressCircle } from './ProgressCircle'

const arcs = (container: HTMLElement) => container.querySelectorAll('circle')

describe('ProgressCircle', () => {
  it('draws the fraction of max it announces', () => {
    const { container } = render(<ProgressCircle value={100} max={500} label="Restoring" showValue />)
    expect(screen.getByRole('progressbar', { name: 'Restoring' })).toHaveAttribute('aria-valuenow', '100')
    expect(arcs(container)[1]).toHaveAttribute('stroke-dasharray', '20 100')
    expect(screen.getByText('20%')).toHaveAttribute('aria-hidden', 'true')
  })

  it('gives no number while the end is unknown, and does not draw a full ring', () => {
    const { container } = render(<ProgressCircle label="Indexing" showValue />)
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
    expect(container.querySelector('[data-folio-animated]')).toBeInTheDocument()
    expect(arcs(container)[1]).toHaveAttribute('stroke-dasharray', '25 100')
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it('draws no dot at zero', () => {
    const { container } = render(<ProgressCircle value={0} label="Uploading" />)
    expect(arcs(container)).toHaveLength(1)
  })

  it('clamps past the end', () => {
    const { container } = render(<ProgressCircle value={140} label="Uploading" />)
    expect(arcs(container)[1]).toHaveAttribute('stroke-dasharray', '100 100')
  })

  it('takes a centre of your own, except at the size with no room for one', () => {
    const { rerender } = render(<ProgressCircle value={60} label="Steps">3/5</ProgressCircle>)
    expect(screen.getByText('3/5')).toBeInTheDocument()
    rerender(<ProgressCircle value={60} label="Steps" size="sm">3/5</ProgressCircle>)
    expect(screen.queryByText('3/5')).not.toBeInTheDocument()
  })
})
