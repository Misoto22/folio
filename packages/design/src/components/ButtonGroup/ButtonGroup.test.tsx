import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../Button/Button'
import { Dialog, DialogContent, DialogTrigger } from '../Dialog/Dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../DropdownMenu/DropdownMenu'
import { Tooltip, TooltipProvider } from '../Tooltip/Tooltip'
import { ButtonGroup } from './ButtonGroup'

const button = (name: string) => screen.getByRole('button', { name })

describe('ButtonGroup', () => {
  it('is a named group, and every button keeps its own tab stop', async () => {
    const user = userEvent.setup()
    render(
      <ButtonGroup label="Page">
        <Button>Previous</Button>
        <Button>Next</Button>
      </ButtonGroup>,
    )
    expect(screen.getByRole('group', { name: 'Page' })).toBeInTheDocument()
    await user.tab()
    expect(button('Previous')).toHaveFocus()
    await user.tab()
    expect(button('Next')).toHaveFocus()
  })

  it('passes variant and size down, and lets a button keep its own', () => {
    render(
      <ButtonGroup label="Page" variant="outline" size="sm">
        <Button>One</Button>
        <Button variant="danger" size="lg">Two</Button>
      </ButtonGroup>,
    )
    expect(button('One')).toHaveClass('border-(--outline-edge,var(--control-edge))', 'min-h-(--control-h-sm)')
    expect(button('Two')).toHaveClass('bg-(--danger-fill)', 'min-h-(--control-h-lg)')
  })

  it('defaults to secondary, so a plain group is not a row of primaries', () => {
    render(<ButtonGroup label="Page"><Button>One</Button></ButtonGroup>)
    expect(button('One')).toHaveClass('bg-(--quiet-fill)')
  })

  it('reaches a button behind a menu trigger, which still opens the menu', async () => {
    const user = userEvent.setup()
    render(
      <ButtonGroup label="Merge" size="lg">
        <Button>Merge</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button iconOnly aria-label="Other ways">v</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent><DropdownMenuItem>Squash</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>,
    )
    expect(button('Other ways')).toHaveClass('size-(--control-h-lg)')
    await user.click(button('Other ways'))
    expect(await screen.findByRole('menuitem', { name: 'Squash' })).toBeInTheDocument()
  })

  it('reaches a button inside a tooltip, a fragment or a list', () => {
    render(
      <TooltipProvider>
        <ButtonGroup label="Marks" size="sm">
          <Tooltip content="Tip"><Button>Tipped</Button></Tooltip>
          <>
            <Button>Framed</Button>
          </>
          {['a', 'b'].map((name) => <Button key={name}>{name}</Button>)}
          {false}
          {null}
        </ButtonGroup>
      </TooltipProvider>,
    )
    for (const one of screen.getAllByRole('button')) expect(one).toHaveClass('min-h-(--control-h-sm)')
  })

  it('leaves the buttons of a dialog it opens alone', async () => {
    const user = userEvent.setup()
    render(
      <ButtonGroup label="Row" size="sm">
        <Dialog>
          <DialogTrigger asChild><Button>Open</Button></DialogTrigger>
          <DialogContent title="Sure?"><Button>Confirm</Button></DialogContent>
        </Dialog>
      </ButtonGroup>,
    )
    expect(button('Open')).toHaveClass('min-h-(--control-h-sm)')
    await user.click(button('Open'))
    expect(await screen.findByRole('button', { name: 'Confirm' })).toHaveClass('min-h-(--control-h-md)', 'bg-(--action)')
  })

  it('turns every button off, except one that says otherwise', async () => {
    const user = userEvent.setup()
    const press = vi.fn()
    render(
      <ButtonGroup label="Row" disabled>
        <Button onClick={press}>Off</Button>
        <Button disabled={false}>On</Button>
        <Button href="/x">Link</Button>
      </ButtonGroup>,
    )
    await user.click(button('Off'))
    expect(press).not.toHaveBeenCalled()
    expect(button('On')).toBeEnabled()
    const link = screen.getByRole('link', { name: 'Link' })
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('href')
    expect(link).not.toHaveAttribute('disabled')
  })

  it('shares a full width between the labelled buttons and leaves the icon square', () => {
    render(
      <ButtonGroup label="Row" fullWidth>
        <Button>Wide</Button>
        <Button iconOnly aria-label="More">v</Button>
      </ButtonGroup>,
    )
    expect(button('Wide')).toHaveClass('flex-1')
    expect(button('More')).not.toHaveClass('flex-1')
  })

  it('stacks when vertical', () => {
    render(<ButtonGroup label="Zoom" orientation="vertical"><Button>In</Button><Button>Out</Button></ButtonGroup>)
    expect(screen.getByRole('group')).toHaveClass('flex-col')
  })
})
