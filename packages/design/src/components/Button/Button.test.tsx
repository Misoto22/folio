import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders a <button> with type=button by default', () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.tagName).toBe('BUTTON')
    expect(button).toHaveAttribute('type', 'button')
  })

  it('renders a native <a> when given href', () => {
    render(<Button href="/next">Go</Button>)
    const link = screen.getByRole('link', { name: /Go/ })
    expect(link).toHaveAttribute('href', '/next')
  })

  it('renders the keycap glyph after the label', () => {
    render(<Button keycap="S">Save</Button>)
    expect(screen.getByText('S')).toBeInTheDocument()
  })

  it('gives each variant its own look', () => {
    const variants = ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] as const
    const looks = variants.map((variant) => {
      const { unmount } = render(<Button variant={variant}>Go</Button>)
      const { className } = screen.getByRole('button')
      unmount()
      return className
    })
    expect(new Set(looks).size).toBe(variants.length)
  })

  it('draws the outline variant at the control edge, which holds 3:1', () => {
    render(<Button variant="outline">Go</Button>)
    expect(screen.getByRole('button')).toHaveClass('border-(--outline-edge,var(--control-edge))')
  })

  describe('loading', () => {
    it('disables the button and marks it busy', () => {
      render(<Button loading>Saving…</Button>)
      const button = screen.getByRole('button', { name: 'Saving…' })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('aria-busy', 'true')
    })

    it('keeps the label, so the control does not collapse mid-click', () => {
      render(<Button loading>Saving…</Button>)
      expect(screen.getByRole('button')).toHaveTextContent('Saving…')
    })

    it('marks a link aria-disabled, which is the only disable a link has', () => {
      render(
        <Button href="/x" loading>
          Go
        </Button>,
      )
      expect(screen.getByRole('link', { name: /Go/ })).toHaveAttribute('aria-disabled', 'true')
    })

    it('does not announce the spinner separately from the button', () => {
      render(<Button loading>Saving…</Button>)
      // The button's own label already says what is happening; a second live
      // region saying "Loading" would double it.
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })

  it('holds loading even when disabled={false} is passed beside it', () => {
    render(<Button loading disabled={false}>Saving…</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it.each([{ loading: true }, { 'aria-disabled': true }])('gives a link that is off nowhere to go: %o', (off) => {
    // aria-disabled alone still lets Enter follow the href.
    render(<Button href="/x" {...off}>Go</Button>)
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link).not.toHaveAttribute('href')
    expect(link).toHaveAttribute('aria-disabled', 'true')
  })

  describe('icon slots', () => {
    const save = <svg data-testid="save" />

    it('draws both sides of the label and leaves the name to the words', () => {
      render(<Button startIcon={save} endIcon={<span>next</span>}>Save</Button>)
      const button = screen.getByRole('button', { name: 'Save' })
      expect(button.firstElementChild).toContainElement(screen.getByTestId('save'))
      expect(button).toHaveTextContent('Savenext')
    })

    it('puts the spinner in the start slot, so the width does not change', () => {
      const { rerender } = render(<Button startIcon={save}>Save</Button>)
      const slot = screen.getByRole('button').firstElementChild!
      const before = slot.className
      rerender(<Button startIcon={save} loading>Save</Button>)
      expect(screen.queryByTestId('save')).not.toBeInTheDocument()
      expect(slot.className).toBe(before)
      expect(slot.querySelector('[data-folio-animated]')).toBeInTheDocument()
    })

    it('swaps the glyph of an icon button, which has room for one', () => {
      render(<Button iconOnly aria-label="Save" loading>{save}</Button>)
      expect(screen.queryByTestId('save')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    })
  })

  it('fills its container when asked, on a link and a slotted child too', () => {
    render(<><Button fullWidth>One</Button><Button fullWidth href="/x">Two</Button><Button fullWidth asChild><a href="/y">Three</a></Button></>)
    for (const element of [screen.getByRole('button'), ...screen.getAllByRole('link')]) expect(element).toHaveClass('w-full')
  })

  it('hands back a ref to the element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Go</Button>)
    expect(ref.current).toBe(screen.getByRole('button'))
  })

  it('renders the child element when asChild, keeping the button styles', () => {
    render(
      <Button asChild variant="secondary">
        <a href="/work">Work</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Work' })
    expect(link.tagName).toBe('A')
    expect(link.className).toContain('rounded-(--radius-control)')
  })

  it('lets a caller override a base utility rather than emitting both', () => {
    render(<Button className="px-2">Tight</Button>)
    const className = screen.getByRole('button').className
    expect(className).toContain('px-2')
    expect(className).not.toContain('px-6')
  })

  it('forwards arbitrary attributes to the element', () => {
    render(<Button data-testid="cta">Save</Button>)
    expect(screen.getByTestId('cta')).toBeInTheDocument()
  })
})
