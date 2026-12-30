import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Accordion, AccordionItem } from './Accordion'

describe('Accordion', () => {
  it('opens each row at the heading level the page needs', () => {
    render(
      <Accordion type="multiple">
        <AccordionItem value="a" title="Ship it">Push.</AccordionItem>
        <AccordionItem value="b" title="Roll back" level={4}>Revert.</AccordionItem>
      </Accordion>,
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Ship it' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 4, name: 'Roll back' })).toBeInTheDocument()
  })

  it('dresses the rows from the set, not from each row', () => {
    const { container } = render(
      <Accordion type="multiple" variant="separated">
        <AccordionItem value="a" title="Ship it">Push.</AccordionItem>
      </Accordion>,
    )
    expect(container.firstElementChild).toHaveClass('flex', 'gap-2')
    expect(container.querySelector('h3')?.parentElement).toHaveClass('border-(length:--card-edge-w,1px)', 'bg-(--card-fill,var(--raised))')
  })

  it('leaves a disabled row closed and out of reach', async () => {
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="a" title="Ship it" disabled>Push.</AccordionItem>
      </Accordion>,
    )
    const trigger = screen.getByRole('button', { name: 'Ship it' })
    expect(trigger).toBeDisabled()
    await userEvent.click(trigger).catch(() => {})
    expect(screen.queryByText('Push.')).not.toBeInTheDocument()
  })
})
