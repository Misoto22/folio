import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Table, TableEmpty, TableLoading, TableSelect, TBody, TD, TH, THead, TR } from './Table'

const TABLE = (
  <Table caption="Deploy history">
    <THead>
      <TR>
        <TH>Commit</TH>
      </TR>
    </THead>
    <TBody>
      <TR>
        <TD>
          <span className="sr-only">Succeeded</span>a1b2c3d
        </TD>
      </TR>
    </TBody>
  </Table>
)

/**
 * jsdom has no layout, so nothing here can watch a visually-hidden label
 * escape the table and widen the page. What it CAN prove is the mechanism the
 * escape needs: `sr-only` is `position: absolute`, and an absolute element
 * without a positioned ancestor resolves against the document. The containing
 * block is the fix, and its presence is a fact about the markup.
 *
 * The escape itself is a browser fact and belongs in the documentation site's
 * browser suite — see the note in the report.
 */
describe('Table', () => {
  it('positions its scroll container, so nothing absolute inside it escapes', () => {
    const { container } = render(TABLE)
    const region = container.firstElementChild as HTMLElement
    expect(region.className).toContain('relative')
  })

  it('keeps the scroll container the named, focusable region', () => {
    // The containing block must not cost the region what it already had.
    const { container } = render(TABLE)
    const region = container.firstElementChild as HTMLElement

    expect(region).toHaveAttribute('role', 'region')
    expect(region).toHaveAttribute('aria-label', 'Deploy history')
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region.className).toContain('overflow-x-auto')
  })
})

describe('selecting rows', () => {
  it('names each box, and marks the row the reader chose', async () => {
    const onCheckedChange = vi.fn()
    render(
      <Table caption="Deploys">
        <THead><TR><TableSelect header label="Select all deploys" checked="indeterminate" /></TR></THead>
        <TBody>
          <TR selected><TableSelect label="Select a1b2c3d" checked onCheckedChange={onCheckedChange} /></TR>
        </TBody>
      </Table>,
    )
    expect(screen.getByRole('checkbox', { name: 'Select all deploys' })).toHaveAttribute('aria-checked', 'mixed')
    const box = screen.getByRole('checkbox', { name: 'Select a1b2c3d' })
    expect(box.closest('tr')).toHaveAttribute('data-state', 'selected')
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenCalledWith(false)
  })
})

describe('a table with no rows to show', () => {
  it('keeps the header over the message', () => {
    render(
      <Table caption="Deploys">
        <THead><TR><TH>Commit</TH><TH>Branch</TH></TR></THead>
        <TableEmpty columns={2}>No deploys yet</TableEmpty>
      </Table>,
    )
    expect(screen.getAllByRole('columnheader')).toHaveLength(2)
    expect(screen.getByText('No deploys yet')).toHaveAttribute('colspan', '2')
  })

  it('says what is loading once, and marks the body busy', () => {
    const { container } = render(
      <Table caption="Deploys"><TableLoading columns={3} rows={4} label="Loading deploys" /></Table>,
    )
    expect(container.querySelector('tbody')).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelectorAll('tr')).toHaveLength(4)
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Loading deploys')
  })
})

describe('maxHeight', () => {
  it('bounds the scrolling region, which is what a sticky header sticks to', () => {
    render(<Table caption="Deploys" stickyHeader maxHeight="20rem"><TBody /></Table>)
    expect(screen.getByRole('region').style.maxHeight).toBe('20rem')
  })
})
