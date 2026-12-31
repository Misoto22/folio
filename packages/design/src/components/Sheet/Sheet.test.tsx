import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { Sheet, SheetContent } from './Sheet'
import { OverlayContainer } from '../../lib/overlay-container'

function Framed() {
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  return (
    <div ref={setFrame} data-testid="frame" className="relative" dir="rtl" data-density="compact">
      <OverlayContainer container={frame}>
        <Sheet defaultOpen>
          <SheetContent title="Filters">Body</SheetContent>
        </Sheet>
      </OverlayContainer>
    </div>
  )
}

describe('SheetContent inside an OverlayContainer', () => {
  /** Same defect as `Dialog`, same cause: it IS a Radix dialog, docked. */
  it('portals into the named container rather than the body', () => {
    render(<Framed />)
    expect(screen.getByTestId('frame')).toContainElement(screen.getByRole('dialog'))
  })

  it('inherits the frame’s direction and density', () => {
    render(<Framed />)
    expect(screen.getByRole('dialog').closest('[data-density="compact"]')).not.toBeNull()
    expect(screen.getByRole('dialog').closest('[dir="rtl"]')).not.toBeNull()
  })

  it('docks to the frame’s edge instead of the viewport’s', () => {
    render(<Framed />)
    const panel = screen.getByRole('dialog')
    expect(panel.className).toContain('absolute')
    expect(panel.className).not.toContain('fixed')
  })

  it('stays fixed when no container is named', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent title="Filters">Body</SheetContent>
      </Sheet>,
    )
    expect(screen.getByRole('dialog').className).toContain('fixed')
  })
})

describe('SheetContent under reduced motion', () => {
  /**
   * The scrim asserted that its fade was decorative and the panel asserted
   * nothing, so the two halves of one overlay disagreed: the fade was cancelled
   * and the panel still travelled the full width of itself, which reads worse
   * than leaving both alone. The marker removes the travel outright rather than
   * running an instant frame of it — see the reduced-motion block in
   * `keyframes.css` for why it is an assertion rather than the guarantee.
   */
  it('carries the marker that says its travel is decorative', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent title="Filters">Body</SheetContent>
      </Sheet>,
    )
    expect(screen.getByRole('dialog')).toHaveAttribute('data-folio-animated')
  })

  it('is the same marker the scrim already carried', () => {
    const { baseElement } = render(
      <Sheet defaultOpen>
        <SheetContent title="Filters">Body</SheetContent>
      </Sheet>,
    )
    // Both halves of one overlay, or the reduced-motion rule reaches half of it.
    expect(baseElement.querySelectorAll('[data-folio-animated]').length).toBeGreaterThanOrEqual(2)
  })
})

describe('SheetContent close action', () => {
  it('keeps the icon compact inside a 44px target', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent title="Filters" closeLabel="Close filters">Body</SheetContent>
      </Sheet>,
    )
    expect(screen.getByRole('button', { name: 'Close filters' }).className).toContain('size-(--close-size,2.25rem) after:inset-[calc((var(--close-size,--spacing(9))---spacing(11))/2)]')
  })
})

describe('SheetContent footer', () => {
  it('holds the actions outside the part that scrolls', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent title="Filters" footer={<button>Apply</button>}>Rows</SheetContent>
      </Sheet>,
    )
    const body = screen.getByText('Rows').closest('[data-slot="modal-body"]')
    expect(body).not.toBeNull()
    expect(body).not.toContainElement(screen.getByText('Apply'))
  })
})

describe('SheetContent handle', () => {
  const HEIGHT = 400

  function setup({ dir = 'ltr', side = 'bottom' as 'bottom' | 'end', veto = false } = {}) {
    const onOpenChange = vi.fn()
    render(
      <div dir={dir}>
        <Sheet
          {...(veto ? { open: true } : { defaultOpen: true })}
          onOpenChange={onOpenChange}
        >
          <SheetContent title="Filters" side={side} handle style={{ direction: dir as 'ltr' }}>
            Rows
          </SheetContent>
        </Sheet>
      </div>,
    )
    const panel = screen.getByRole('dialog')
    Object.defineProperty(panel, 'offsetHeight', { value: HEIGHT })
    Object.defineProperty(panel, 'offsetWidth', { value: HEIGHT })
    const grip = panel.querySelector('[data-slot="sheet-handle"]')!
    return { onOpenChange, panel, grip }
  }

  /**
   * jsdom has no PointerEvent geometry and no clock worth asserting on, so each
   * step carries its own. `held` is the pause before letting go: long by
   * default, which makes this a drag by distance rather than a flick.
   */
  function drag(
    grip: Element,
    by: { x?: number; y?: number },
    release = 'pointerup' as 'pointerup' | 'pointercancel',
    held = 500,
  ) {
    const send = (type: string, at: { x?: number; y?: number }, time: number) => {
      const event = new MouseEvent(type, { bubbles: true, button: 0, clientX: at.x ?? 0, clientY: at.y ?? 0 })
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        isPrimary: { value: true },
        timeStamp: { value: time },
      })
      fireEvent(grip, event)
    }
    send('pointerdown', {}, 1000)
    send('pointermove', by, 1020)
    send(release, by, 1020 + held)
  }

  it('closes once pulled past a quarter of the panel', () => {
    const { grip, onOpenChange } = setup()
    drag(grip, { y: HEIGHT * 0.3 })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('comes back when let go sooner', () => {
    const { grip, panel, onOpenChange } = setup()
    drag(grip, { y: HEIGHT * 0.1 })
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(panel.style.getPropertyValue('--sheet-drag-y')).toBe('')
    expect(panel).not.toHaveAttribute('data-dragging')
  })

  it('closes on a short flick, but not once the finger has stopped', () => {
    const { grip, onOpenChange } = setup()
    drag(grip, { y: HEIGHT * 0.1 }, 'pointerup', 200)
    expect(onOpenChange).not.toHaveBeenCalled()
    drag(grip, { y: HEIGHT * 0.1 }, 'pointerup', 8)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('does not close when the browser takes the gesture away', () => {
    const { grip, onOpenChange } = setup()
    drag(grip, { y: HEIGHT * 0.9 }, 'pointercancel')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('does not close when pushed the way it came', () => {
    const { grip, onOpenChange } = setup()
    drag(grip, { y: -HEIGHT })
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('leaves towards its own edge, which is the other one right to left', () => {
    const { grip, onOpenChange } = setup({ side: 'end', dir: 'rtl' })
    drag(grip, { x: HEIGHT * 0.3 })
    expect(onOpenChange).not.toHaveBeenCalled()
    drag(grip, { x: -HEIGHT * 0.3 })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('returns to its edge when the host refuses to close', async () => {
    const { grip, panel, onOpenChange } = setup({ veto: true })
    drag(grip, { y: HEIGHT * 0.5 })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    await vi.waitFor(() => expect(panel).toHaveAttribute('data-settling'))
    expect(panel.style.getPropertyValue('--sheet-drag-y')).toBe('')
  })

  it('draws no handle unless asked', () => {
    render(
      <Sheet defaultOpen>
        <SheetContent title="Filters" side="bottom">Rows</SheetContent>
      </Sheet>,
    )
    expect(screen.getByRole('dialog').querySelector('[data-slot="sheet-handle"]')).toBeNull()
  })
})
