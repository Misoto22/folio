'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { CircleCheck, Info, TriangleAlert, type IconComponent } from '../../icons'
import { cn } from '../../lib/cn'
import { RememberOpener, useFocusReturn } from '../../lib/focus-return'
import { ModalFooter, ModalHeader, ModalScrim } from '../../lib/modal'
import { useOverlayContainer } from '../../lib/overlay-container'
import { SURFACE_PANEL_THICK } from '../../lib/surface'
import { Button } from '../Button/Button'

export type AlertDialogTone = 'info' | 'success' | 'warning' | 'danger'

const TONE_ICON: Record<AlertDialogTone, IconComponent> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: TriangleAlert,
}

interface AlertDialogState {
  open: boolean
  setOpen: (open: boolean) => void
}

const AlertDialogContext = createContext<AlertDialogState | null>(null)

export interface AlertDialogProps {
  children: ReactNode
  /** Controlled open state. */
  open?: boolean
  /** Whether it starts open, uncontrolled. */
  defaultOpen?: boolean
  /** Called with the state it wants next: `false` on cancel, on Escape and after the action. */
  onOpenChange?: (open: boolean) => void
}

/**
 * A question that must be answered before anything else happens.
 *
 * It holds its own open state rather than leaving it to Radix, because the
 * content has to be able to close it LATER: when the action it started has
 * finished, not when the button was pressed.
 */
export function AlertDialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: AlertDialogProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = openProp ?? ownOpen

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setOwnOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange],
  )
  const state = useMemo(() => ({ open, setOpen }), [open, setOpen])

  return (
    <AlertDialogContext value={state}>
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        {children}
      </DialogPrimitive.Root>
    </AlertDialogContext>
  )
}

/** Opens it. Pass `asChild` with a `Button`; focus returns here on close. */
export const AlertDialogTrigger = DialogPrimitive.Trigger

export interface AlertDialogContentProps
  extends Omit<
    ComponentProps<typeof DialogPrimitive.Content>,
    | 'title'
    | 'role'
    | 'asChild'
    | 'onOpenAutoFocus'
    | 'onPointerDownOutside'
    | 'onInteractOutside'
    | 'onFocusOutside'
  > {
  /** The question, naming the thing: “Delete kyoto-february?”, never “Are you sure?”. */
  title: ReactNode
  /** What will happen and whether it can be undone. Read aloud with the title. */
  description: ReactNode
  /**
   * How bad a wrong answer is. `danger` (the default) destroys something,
   * `warning` is costly to reverse, `info` and `success` only need a decision.
   * It sets the glyph and, for `danger`, the colour of the action.
   */
  tone?: AlertDialogTone
  /** Replaces the tone's glyph; `null` removes it. */
  icon?: IconComponent | ReactNode
  /** The action, as the verb from the title: “Delete”, never “OK” or “Yes”. */
  actionLabel: ReactNode
  /**
   * Runs the action.
   *
   * Return a promise and the dialog stays open and busy until it settles, so a
   * slow delete cannot be pressed twice or walked away from by accident. It
   * closes when the promise resolves. Resolve or return `false` to keep it open
   * — the request failed and the reason is now in `children`. A rejection keeps
   * it open too, and is passed to `reportError` rather than swallowed.
   */
  onAction?: () => void | boolean | Promise<void | boolean>
  /** Holds the action back, for a dialog that asks the reader to type a name first. */
  actionDisabled?: boolean
  /** The way out, in the reader's language. */
  cancelLabel?: ReactNode
  /** Anything between the question and the answers: a field, a list, an error. */
  children?: ReactNode
}

/**
 * The panel of an `AlertDialog`: a question and exactly two answers.
 *
 * It differs from `Dialog` in what it refuses. A click on the scrim does
 * nothing, there is no X, and focus lands on Cancel, so Enter pressed out of
 * habit is the safe answer rather than the destructive one. Escape still
 * cancels: a keyboard user must always have a way back. The role is
 * `alertdialog`, which has the description read out along with the title.
 *
 * Use it sparingly. A confirmation in front of everything teaches readers to
 * confirm without reading; an action that can be undone wants a `Toast` with an
 * Undo and no question at all.
 *
 * Built on the Radix dialog already in this package, since a second primitive
 * would add only the refusals above.
 *
 * @example
 * <AlertDialog>
 *   <AlertDialogTrigger asChild><Button variant="danger-soft">Delete</Button></AlertDialogTrigger>
 *   <AlertDialogContent
 *     title="Delete kyoto-february?"
 *     description="The frame and its history go for good."
 *     actionLabel="Delete"
 *     onAction={() => deleteFrame(id)}
 *   />
 * </AlertDialog>
 */
export function AlertDialogContent({
  title,
  description,
  tone = 'danger',
  icon,
  actionLabel,
  onAction,
  actionDisabled = false,
  cancelLabel = 'Cancel',
  children,
  className,
  onEscapeKeyDown,
  onCloseAutoFocus,
  ...rest
}: AlertDialogContentProps) {
  const container = useOverlayContainer()
  const { opener, giveFocusBack } = useFocusReturn()
  // Read by the Escape handler, which has to know the answer at the moment the
  // key goes down and never needs to render it.
  const isBusy = useRef(false)

  return (
    <DialogPrimitive.Portal container={container ?? undefined}>
      <ModalScrim contained={container !== null} />
      <DialogPrimitive.Content
        role="alertdialog"
        aria-modal
        data-folio-animated
        data-tone={tone}
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          const panel = event.currentTarget as HTMLElement
          panel.querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]')?.focus()
        }}
        onEscapeKeyDown={(event) => {
          if (isBusy.current) event.preventDefault()
          else onEscapeKeyDown?.(event)
        }}
        className={cn(
          'fixed left-1/2 top-(--modal-top,50%) z-(--z-modal) max-h-(--modal-max-h,85vh) w-[min(var(--modal-max-w,92vw),28rem)] -translate-x-1/2 translate-y-(--modal-shift,-50%) overflow-auto rounded-(--dialog-radius,var(--radius-lg)) border-(length:--panel-edge-w,1px) p-6 scroll-slim',
          SURFACE_PANEL_THICK,
          'data-[state=open]:animate-[folio-dialog-in_var(--duration-slow)_var(--ease-enter)] data-[state=closed]:animate-[folio-dialog-out_var(--duration-exit)_var(--ease-exit)_forwards]',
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
          icon={icon === undefined ? TONE_ICON[tone] : icon}
          tone={tone}
          clearsClose={false}
        />
        {children}
        <Answers
          busyRef={isBusy}
          variant={tone === 'danger' ? 'danger' : 'primary'}
          actionLabel={actionLabel}
          onAction={onAction}
          actionDisabled={actionDisabled}
          cancelLabel={cancelLabel}
        />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

interface AnswersProps
  extends Pick<
    AlertDialogContentProps,
    'actionLabel' | 'onAction' | 'actionDisabled' | 'cancelLabel'
  > {
  busyRef: { current: boolean }
  variant: 'danger' | 'primary'
}

/**
 * The two buttons and the state between them.
 *
 * Mounted inside the panel, so closing discards it: an action that settles
 * after its dialog has gone — a controlled host shut it, the page moved on —
 * must not reach out and close the next one that opens.
 */
function Answers({
  busyRef,
  variant,
  actionLabel,
  onAction,
  actionDisabled,
  cancelLabel,
}: AnswersProps) {
  const state = useContext(AlertDialogContext)
  const [isPending, setIsPending] = useState(false)
  const isMounted = useRef(false)
  const footer = useRef<HTMLDivElement>(null)
  const wasPending = useRef(false)
  const isOpen = state?.open === true

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
      busyRef.current = false
    }
  }, [busyRef])

  // A disabled button gives up focus, so an action that comes back without
  // closing has to hand it back or the reader is left on the page body.
  useEffect(() => {
    if (wasPending.current && !isPending && isOpen) {
      footer.current?.querySelector<HTMLElement>('[data-slot="alert-dialog-action"]')?.focus()
    }
    wasPending.current = isPending
  }, [isPending, isOpen])

  if (!state) throw new Error('AlertDialogContent must be rendered inside an AlertDialog.')

  const act = async () => {
    // The panel stays on screen while it fades, and a second click must not
    // run the action a second time.
    if (busyRef.current || !state.open) return
    let result: void | boolean | Promise<void | boolean>
    try {
      result = onAction?.()
    } catch (error) {
      reportError(error)
      return
    }
    if (!(result instanceof Promise)) {
      if (result !== false) state.setOpen(false)
      return
    }

    busyRef.current = true
    setIsPending(true)
    let outcome: void | boolean = false
    try {
      outcome = await result
    } catch (error) {
      reportError(error)
    }
    if (!isMounted.current) return
    busyRef.current = false
    setIsPending(false)
    if (outcome !== false) state.setOpen(false)
  }

  return (
    <div ref={footer}>
      <ModalFooter>
        <DialogPrimitive.Close asChild>
          <Button variant="secondary" disabled={isPending} data-slot="alert-dialog-cancel">
            {cancelLabel}
          </Button>
        </DialogPrimitive.Close>
        <Button
          variant={variant}
          loading={isPending}
          disabled={actionDisabled || isPending}
          onClick={() => void act()}
          data-slot="alert-dialog-action"
        >
          {actionLabel}
        </Button>
      </ModalFooter>
    </div>
  )
}

export default AlertDialog
