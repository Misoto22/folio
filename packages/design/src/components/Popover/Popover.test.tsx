import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Popover, PopoverContent, PopoverTrigger, type PopoverContentProps } from './Popover'

const open = (props: Partial<PopoverContentProps> = {}) =>
  render(
    <Popover defaultOpen>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent label="Filter options" {...props}>
        Fields
      </PopoverContent>
    </Popover>,
  )
const panel = () => screen.getByRole('dialog', { name: 'Filter options' })

describe('PopoverContent', () => {
  it('scrolls inside the room it has, so its last control stays reachable', () => {
    open()
    expect(panel().className).toContain('max-h-(--radix-popover-content-available-height)')
    expect(panel().className).toContain('overflow-y-auto')
  })

  it('draws an arrow only when asked, and does not clip it', () => {
    open({ arrow: true })
    expect(panel().querySelector('svg')).not.toBeNull()
    expect(panel().className).not.toContain('overflow-y-auto')
  })

  it('closes from its own control, named by the host', async () => {
    open({ showClose: true, closeLabel: '关闭' })
    await userEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
