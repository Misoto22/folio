'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import type { ComponentProps, ReactNode } from 'react'
import type { IconComponent } from '../../icons'
import { cn } from '../../lib/cn'
import { RememberOpener, useFocusReturn } from '../../lib/focus-return'
import { ModalBody, ModalClose, ModalFooter, ModalHeader, ModalScrim } from '../../lib/modal'
import { SURFACE_PANEL_THICK } from '../../lib/surface'
import { useOverlayContainer } from '../../lib/overlay-container'
import { DEV, warn } from '../../lib/warn'

/** Radix Dialog root + trigger + close, re-exported as typed passthroughs. */
export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

const SIZE: Record<DialogSize, string> = {
  sm: 'w-[min(var(--modal-max-w,92vw),24rem)]',
  md: 'w-[min(var(--modal-max-w,92vw),32rem)]',
  lg: 'w-[min(var(--modal-max-w,92vw),44rem)]',
  xl: 'w-[min(var(--modal-max-w,92vw),60rem)]',
  full: 'h-[calc(100dvh-2rem)] max-h-none w-[calc(100vw-2rem)]',
}

export interface DialogContentProps
  extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title' | 'className'> {
  /**
   * Heading text.
   *
   * Pass one even when `hideTitle` is set. Radix requires a title, so omitting
   * it renders a hidden fallback reading the literal word "Dialog" — which
   * satisfies an automated accessibility check and announces every unnamed
   * modal in the application as the same thing. Development says so out loud.
   */
  title?: ReactNode
  /** Sub-heading under the title. */
  description?: ReactNode
  className?: string
  /**
   * How wide the panel may get: 24, 32, 44 or 60rem, or the whole viewport less
   * a margin. `sm` asks a question, `md` holds a short form, `lg` and `xl` hold
   * a table or two columns, and `full` is an editor that wants the screen.
   */
  size?: DialogSize
  /** A glyph on a plate beside the title. Decoration: the title still says it. */
  icon?: IconComponent | ReactNode
  /**
   * The actions, held at the bottom of the panel.
   *
   * Passing it also changes what scrolls. The title and these stay put and only
   * the content between them moves, so the button that answers the dialog is
   * never below the fold of its own panel.
   */
  footer?: ReactNode
  /** Show the top-end close control (default true). */
  showClose?: boolean
  /** Names the close control, in the reader's language. */
  closeLabel?: string
  /**
   * Keeps the title for assistive tech and hides it visually.
   *
   * For a surface whose purpose is obvious to anyone who can see it — a command
   * palette, a media lightbox — where a printed heading would be furniture. The
   * title itself is never optional: Radix requires one, and a modal with no
   * accessible name drops a screen reader into an unnamed region.
   */
  hideTitle?: boolean
}

/**
 * A modal surface: portal → scrim → centred panel.
 *
 * Radix owns the focus trap, the escape key, the scroll lock and the
 * `aria-modal` wiring — all of which a hand-rolled dialog gets subtly wrong,
 * usually by leaving focus behind in the page underneath.
 *
 * Radix requires a `Dialog.Title` whether or not one is shown, so a dialog
 * without a visible heading still renders a hidden one rather than shipping an
 * unnamed modal — and warns in development, because the fallback it renders is
 * the literal word "Dialog" and a placeholder that passes an accessibility
 * check is how the problem survives a review.
 *
 * Portals into the element an enclosing `OverlayContainer` names, and switches
 * from viewport positioning to container positioning when there is one. A
 * `fixed` panel covers the page whatever it is portalled into, so honouring
 * the container without that swap would have moved the markup and left the
 * picture unchanged.
 *
 * For a question that destroys something, use `AlertDialog`: this one can be
 * dismissed by a stray click, which is right for a form and wrong for a delete.
 *
 * @example
 * <Dialog>
 *   <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
 *   <DialogContent
 *     title="Rename file"
 *     footer={<DialogClose asChild><Button>Rename</Button></DialogClose>}
 *   >
 *     <Field label="Name"><Input /></Field>
 *   </DialogContent>
 * </Dialog>
 */
export function DialogContent({
  title,
  description,
  children,
  className,
  size = 'md',
  icon,
  footer,
  showClose = true,
  closeLabel = 'Close',
  hideTitle = false,
  onCloseAutoFocus,
  ...rest
}: DialogContentProps) {
  const container = useOverlayContainer()
  const { opener, giveFocusBack } = useFocusReturn()

  if (DEV && title === undefined) {
    warn({
      code: 'DIALOG_TITLE_MISSING',
      problem:
        'DialogContent has no title, so its accessible name is the fallback string "Dialog". Every unnamed modal in the app announces identically, and the check that would have caught it passes.',
      field: 'title',
      fix: 'Give it a title that says what the dialog asks. Add hideTitle when the heading would be furniture on screen.',
      component: 'Dialog',
    })
  }

  return (
    <DialogPrimitive.Portal container={container ?? undefined}>
      <ModalScrim contained={container !== null} />
      <DialogPrimitive.Content
        data-folio-animated
        className={cn(
          'fixed left-1/2 top-(--modal-top,50%) z-(--z-modal) max-h-(--modal-max-h,85vh) -translate-x-1/2 translate-y-(--modal-shift,-50%) overflow-auto rounded-(--dialog-radius,var(--radius-lg)) border-(length:--panel-edge-w,1px) p-6 scroll-slim',
          SIZE[size],
          footer !== undefined && 'flex flex-col overflow-hidden',
          SURFACE_PANEL_THICK,
          'data-[state=open]:animate-[folio-dialog-in_var(--duration-slow)_var(--ease-enter)] data-[state=closed]:animate-[folio-dialog-out_var(--duration-exit)_var(--ease-exit)_forwards]',
          // Against the container's box rather than the viewport's, and capped
          // by it: 92vw inside a 400px frame is not a cap at all.
          container && 'absolute max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)]',
          className,
        )}
        {...rest}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          if (!event.defaultPrevented) giveFocusBack()
        }}
      >
        <RememberOpener into={opener} />
        <ModalHeader
          title={title}
          description={description}
          concealed={hideTitle}
          icon={icon}
          clearsClose={showClose}
        />

        {title === undefined && (
          <DialogPrimitive.Title className="sr-only">Dialog</DialogPrimitive.Title>
        )}

        {showClose && <ModalClose label={closeLabel} />}

        {footer === undefined ? (
          children
        ) : (
          <>
            <ModalBody>{children}</ModalBody>
            <ModalFooter>{footer}</ModalFooter>
          </>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export default Dialog
