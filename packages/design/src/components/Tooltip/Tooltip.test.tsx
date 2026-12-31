import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Tooltip, TooltipProvider, type TooltipProps } from './Tooltip'

const open = (props: Partial<TooltipProps> = {}) =>
  render(
    <TooltipProvider>
      <Tooltip content="Save the draft" open {...props}>
        <button>Save</button>
      </Tooltip>
    </TooltipProvider>,
  )

describe('Tooltip', () => {
  it('describes its trigger', () => {
    open()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription('Save the draft')
  })

  it('prints a shortcut as a key and reads it with the tip', () => {
    open({ shortcut: '⌘S' })
    expect(document.querySelector('kbd')).toHaveTextContent('⌘S')
    expect(screen.getByRole('button')).toHaveAccessibleDescription(/Save the draft\s*⌘S/)
  })

  it('has an arrow only when asked', () => {
    const { unmount } = open()
    expect(document.querySelector('svg')).toBeNull()
    unmount()
    open({ arrow: true })
    expect(document.querySelector('svg')).not.toBeNull()
  })
})

it('takes the ground of a menu, and classes of its own', () => {
  render(
    <TooltipProvider>
      <Tooltip defaultOpen content="Why this matters" variant="panel" contentClassName="max-w-96">
        <button type="button">Why</button>
      </Tooltip>
    </TooltipProvider>,
  )
  const tip = document.querySelector('[data-radix-popper-content-wrapper] > *')!
  expect(tip).toHaveClass('bg-(--panel-bg)', 'max-w-96')
  expect(tip.className).not.toContain('max-w-80')
  expect(tip.className).not.toContain('bg-(--feature-surface)')
})
