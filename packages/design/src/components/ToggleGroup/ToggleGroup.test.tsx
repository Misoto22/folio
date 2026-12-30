import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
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
    expect(grid).toHaveClass('bg-(--action)')
    expect(list).not.toHaveClass('bg-(--action)')
  })

  it('hands the fill to the pill once it is measured', () => {
    render(strip)
    expect(screen.getByRole('radio', { name: 'Grid' })).not.toHaveClass('bg-(--action)')
  })
})
