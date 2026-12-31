import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { ToggleGroup, ToggleGroupItem } from './ToggleGroup'
import { Field } from '../Field/Field'

describe('ToggleGroup inside a required Field', () => {
  it('marks a single-value strip, which is a radiogroup', () => {
    render(
      <Field label="Layout" required>
        <ToggleGroup type="single" defaultValue="grid">
          <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
          <ToggleGroupItem value="list">List</ToggleGroupItem>
        </ToggleGroup>
      </Field>,
    )
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true')
  })

  it('leaves a multiple-value strip unmarked, because a toolbar takes no aria-required', () => {
    // A multiple-value group is role="toolbar", which allows aria-orientation,
    // aria-activedescendant and aria-expanded and nothing else — so the same
    // Field prop that marks the radiogroup above is an invalid attribute here,
    // which axe's aria-allowed-attr fails on.
    render(
      <Field label="Filters" required>
        <ToggleGroup type="multiple">
          <ToggleGroupItem value="open">Open</ToggleGroupItem>
          <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
        </ToggleGroup>
      </Field>,
    )
    expect(screen.getByRole('toolbar')).not.toHaveAttribute('aria-required')
  })
})

describe('ToggleGroup before hydration', () => {
  const strip = (
    <ToggleGroup type="single" defaultValue="grid" aria-label="Layout">
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
    </ToggleGroup>
  )

  it('fills the chosen item itself, because no pill has been measured', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(strip)
    const [grid, list] = host.querySelectorAll('button')
    expect(grid).toHaveClass('bg-(--segment)')
    expect(list).not.toHaveClass('bg-(--segment)')
  })

  it('hands the fill to the pill once it is measured', () => {
    render(strip)
    expect(screen.getByRole('radio', { name: 'Grid' })).not.toHaveClass('bg-(--segment)')
  })
})

describe('ToggleGroup layout', () => {
  const items = (
    <>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </>
  )

  it('stacks when vertical, announces it, and moves on the vertical arrows only', async () => {
    const user = userEvent.setup()
    render(<ToggleGroup type="multiple" orientation="vertical" aria-label="Marks">{items}</ToggleGroup>)
    expect(screen.getByRole('toolbar')).toHaveAttribute('aria-orientation', 'vertical')
    expect(screen.getByRole('toolbar')).toHaveClass('flex-col')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'A' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'B' })).toHaveFocus())
  })

  it('draws several values as joined buttons and one value as a track', () => {
    render(
      <>
        <ToggleGroup type="multiple" aria-label="Many">{items}</ToggleGroup>
        <ToggleGroup type="single" aria-label="One">{items}</ToggleGroup>
      </>,
    )
    expect(screen.getByRole('toolbar')).not.toHaveClass('bg-(--control-fill)')
    expect(screen.getByRole('radiogroup')).toHaveClass('bg-(--control-fill)')
    expect(screen.getAllByRole('button')[0]).toHaveClass('min-h-(--control-h-md)')
  })

  it('sizes and stretches the segments from the group', () => {
    render(<ToggleGroup type="multiple" size="lg" fullWidth aria-label="Many">{items}</ToggleGroup>)
    for (const item of screen.getAllByRole('button')) expect(item).toHaveClass('min-h-(--control-h-lg)', 'flex-1')
  })

  it('warns about an icon-only segment with no name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <ToggleGroup type="single" aria-label="One">
        <ToggleGroupItem value="a" iconOnly><svg /></ToggleGroupItem>
      </ToggleGroup>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('TOGGLE_ITEM_ICON_ONLY_UNNAMED'))
    warn.mockRestore()
  })
})

describe('a joined single choice', () => {
  const group = (onValueChange = vi.fn()) => {
    render(
      <ToggleGroup type="single" variant="joined" defaultValue="grid" aria-label="Layout" onValueChange={onValueChange}>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
      </ToggleGroup>,
    )
    return onValueChange
  }

  it('fills the chosen segment and draws no pill', () => {
    group()
    expect(screen.getByRole('radio', { name: 'Grid' }).className).toContain('data-[state=on]:bg-(--joined-on,var(--action))')
    expect(document.querySelector('[data-folio-animated]')).toBeNull()
  })

  it('moves the choice and cannot be emptied', async () => {
    const user = userEvent.setup()
    const onValueChange = group()
    await user.click(screen.getByRole('radio', { name: 'Grid' }))
    expect(screen.getByRole('radio', { name: 'Grid' })).toBeChecked()
    expect(onValueChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('radio', { name: 'List' }))
    expect(screen.getByRole('radio', { name: 'List' })).toBeChecked()
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('list')
  })
})
