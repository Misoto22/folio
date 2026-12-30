'use client'

import { useId, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { Calendar as CalendarIcon, X } from '../../../icons'
import { cn } from '../../../lib/cn'
import { CONTROL_BASE, CONTROL_BORDER } from '../../../lib/control'
import { SegmentBox } from '../../../lib/segment-group'
import { useOverlayContainer } from '../../../lib/overlay-container'
import { useFieldControl } from '../../Field/field-control'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '../../Popover/Popover'

/** Two months side by side with the shortcuts beside them, in pixels. */
const PAIR = 680

const subscribe = (notify: () => void) => {
  window.addEventListener('resize', notify)
  return () => window.removeEventListener('resize', notify)
}

/**
 * Whether two months fit beside each other in what the panel may cover: the
 * window, or the frame an `OverlayContainer` names. Asked of the window alone, a
 * picker in a narrow frame on a wide screen drew its second month past the edge.
 *
 * Asked rather than styled: a second month hidden with CSS is still a month the
 * arrow keys walk into.
 */
export function useRoomForPair(): boolean {
  const container = useOverlayContainer()
  return useSyncExternalStore(
    subscribe,
    () => (container?.clientWidth || window.innerWidth) >= PAIR,
    () => true,
  )
}

/** An icon button seated inside the control: 36px, or the control's own height under a finger. */
const SEATED =
  'grid size-9 shrink-0 place-items-center rounded-(--radius-row) text-(--ink-3-aa) pressable hover:bg-(--stone) hover:text-(--ink) disabled:pointer-events-none pointer-coarse:size-11'

/**
 * The control and its panel, for both date pickers.
 *
 * Two shapes. Closed over a calendar it is one button that prints the value;
 * given `typed`, it is a box holding the segments with the calendar behind a
 * button at the end. What the panel contains and what a value means belong to
 * the picker around it.
 */
export function PickerShell({
  open,
  onOpenChange,
  id,
  label,
  describedBy,
  invalid,
  disabled,
  className,
  printed,
  placeholder,
  clearLabel,
  openLabel,
  clearable,
  onClear,
  typed,
  pair = false,
  hidden,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  id?: string
  label: string
  describedBy?: string
  invalid: boolean
  disabled: boolean
  className?: string
  /** The value as text; undefined shows the placeholder. */
  printed?: string
  placeholder: string
  clearLabel: string
  openLabel: string
  /** Whether there is ever a clear button. Decides the wrapper, so it must not come and go with the value. */
  clearable: boolean
  /** Present only while there is something to clear. */
  onClear?: () => void
  /** Draws the segments, handed the id the label points at. */
  typed?: (firstId: string) => ReactNode
  /** Two groups of segments rather than one, which then need a name for the pair. */
  pair?: boolean
  /** Inputs that carry the value into a form. */
  hidden?: ReactNode
  children: ReactNode
}) {
  const field = useFieldControl()
  const generated = useId()
  const controlId = id ?? generated
  const valueId = `${controlId}-value`
  const nameId = field?.labelId ?? `${controlId}-name`
  const root = useRef<HTMLDivElement>(null)

  const clear = onClear && (
    <button
      type="button"
      aria-label={clearLabel}
      disabled={disabled}
      onClick={() => {
        onClear()
        // The button is about to go, and focus with it. The control it emptied
        // is where the reader still is.
        root.current?.querySelector<HTMLElement>(`[id="${controlId}"]`)?.focus()
      }}
      className={cn(SEATED, !typed && 'absolute inset-y-0 end-9 my-auto')}
    >
      <X size={14} aria-hidden />
    </button>
  )

  const panel = (
    <PopoverContent
      label={label}
      align="start"
      // Scrolls inside itself rather than running off a short screen, where the
      // shortcuts are stacked on top of the month — but never shorter than one
      // month, because a grid cut at its second week is worse than one that
      // reaches past its frame.
      className="max-h-[max(var(--radix-popover-content-available-height),24rem)] w-auto overflow-x-hidden overflow-y-auto scroll-slim p-0"
    >
      <div className="flex flex-col sm:flex-row">{children}</div>
    </PopoverContent>
  )

  if (typed) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverAnchor asChild>
          <div
            ref={root}
            role={pair ? 'group' : undefined}
            aria-label={pair && !field?.labelId ? label : undefined}
            aria-labelledby={pair ? field?.labelId : undefined}
            className={cn('w-full', className)}
          >
            <SegmentBox
              invalid={invalid}
              disabled={disabled}
              className="flex-wrap gap-x-2 gap-y-0 pe-1"
              onKeyDown={(event) => {
                // What the platform's own date input opens its calendar with.
                if (!event.altKey || event.key !== 'ArrowDown') return
                event.preventDefault()
                onOpenChange(true)
              }}
            >
              {typed(controlId)}
              <span className="ms-auto flex items-center">
                {clear}
                <PopoverTrigger aria-label={openLabel} disabled={disabled} className={SEATED}>
                  <CalendarIcon size={14} aria-hidden />
                </PopoverTrigger>
              </span>
            </SegmentBox>
            {hidden}
          </div>
        </PopoverAnchor>
        {panel}
      </Popover>
    )
  }

  const trigger = (
    <PopoverTrigger
      id={controlId}
      // The label and the printed date, in that order. `aria-label` outranked
      // the trigger's own text, so `format` reached the screen and nothing
      // else — the chosen date was invisible to a screen reader.
      aria-labelledby={`${nameId} ${valueId}`}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      className={cn(
        CONTROL_BASE,
        'flex items-center justify-between gap-2 text-start',
        CONTROL_BORDER[invalid ? 'invalid' : 'resting'],
        printed === undefined ? 'text-(--ink-3-aa)' : 'text-(--ink)',
        clear && 'pe-20 pointer-coarse:pe-22',
        !clearable && className,
      )}
    >
      {field?.labelId == null && (
        <span id={nameId} className="sr-only">
          {label}
        </span>
      )}
      <span id={valueId} className="truncate">
        {printed ?? placeholder}
      </span>
      <CalendarIcon
        size={14}
        aria-hidden
        className={cn('shrink-0 text-(--ink-3-aa)', clear && 'pointer-events-none absolute end-(--field-px)')}
      />
    </PopoverTrigger>
  )

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {clearable ? (
        // The clear button cannot go inside the trigger — a button in a button
        // is neither — so the two sit in one box, and it is the box the caller
        // sizes.
        <div ref={root} className={cn('relative w-full', className)}>
          {trigger}
          {clear}
        </div>
      ) : (
        trigger
      )}
      {hidden}
      {panel}
    </Popover>
  )
}
