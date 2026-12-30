'use client'

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
} from 'react'
import { CHOICE_ROW, ChoiceWords, joinIds } from '../../lib/choice'
import { cn } from '../../lib/cn'
import { isInvalid } from '../../lib/control'
import { useFieldControl } from '../Field/field-control'

/**
 * How recently an arrow key was pressed, in milliseconds, for selection to
 * still count as "caused by" it.
 *
 * A boolean cleared on `keyup` — which is how the upstream primitive tracks
 * this — loses the race: the roving focus moves through a React state update,
 * and by the time the commit lands and the element takes focus, a normal
 * keypress has already released. The result is a group whose arrow keys move
 * the outline and select nothing, which is half the ARIA radiogroup pattern
 * missing. A timestamp cannot be cleared out from under the focus handler.
 */
const ARROW_GRACE_MS = 300

export type RadioGroupVariant = 'plain' | 'card'

export interface RadioGroupProps extends ComponentProps<typeof RadioGroupPrimitive.Root> {
  /**
   * `card` puts each option on a box of its own, for a choice that is compared
   * rather than scanned: a plan, a shipping speed. Past four or five the boxes
   * cost more room than they repay; use `plain`.
   */
  variant?: RadioGroupVariant
  /**
   * `horizontal` lays the options out in a row that wraps, or as equal columns
   * when they are cards. All four arrow keys work either way, because a row that
   * wraps has an up and a down.
   */
  orientation?: 'vertical' | 'horizontal'
  /** Draws every circle's edge in `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
}

/** What the group tells its options about how to draw themselves. */
const RadioGroupLook = createContext<{ variant: RadioGroupVariant; isInvalid: boolean }>({
  variant: 'plain',
  isInvalid: false,
})

/**
 * A set of mutually exclusive choices.
 *
 * Radix owns the roving tabindex, so the whole group is ONE tab stop and the
 * arrow keys move between options — which is what the ARIA radiogroup pattern
 * requires and what a stack of hand-rolled `<input type="radio">` wrappers
 * usually gets wrong.
 *
 * Inside a `Field` the group takes its name from that label, by pointing back
 * at it: the root is a `<div role="radiogroup">` and `<label for>` does not bind
 * to one, so the words above it click through no more than a `<legend>` does.
 * Standing alone, it still needs an `aria-label` of its own — an unnamed group
 * is three unlabelled radios.
 *
 * @example
 * <RadioGroup defaultValue="light" aria-label="Theme">
 *   <RadioGroupItem value="light">Light</RadioGroupItem>
 *   <RadioGroupItem value="dark">Dark</RadioGroupItem>
 * </RadioGroup>
 */
export function RadioGroup({
  className,
  variant = 'plain',
  orientation = 'vertical',
  invalid,
  'aria-invalid': ariaInvalid,
  ...props
}: RadioGroupProps) {
  const field = useFieldControl()
  const bad = isInvalid(invalid, ariaInvalid)
  const named = props['aria-label'] != null || props['aria-labelledby'] != null

  return (
    <RadioGroupLook.Provider value={{ variant, isInvalid: bad }}>
      {/* `orientation` stays here. Passed on, it makes the primitive drop two of
          the four arrow keys. */}
      <RadioGroupPrimitive.Root
        aria-labelledby={named ? undefined : field?.labelId}
        aria-invalid={bad || undefined}
        className={cn(
          orientation === 'vertical'
            ? 'flex flex-col gap-2.5'
            : variant === 'card'
              ? 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-2.5'
              : 'flex flex-wrap gap-x-6 gap-y-2.5',
          className,
        )}
        {...props}
      />
    </RadioGroupLook.Provider>
  )
}

export interface RadioGroupItemProps
  extends Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, 'children'> {
  /** The visible label. Rendered inside the `<label>` that wraps the control. */
  children: ReactNode
  /**
   * A second line under the label: the price or the limit that settles the
   * choice. Announced as a description, after the name and the state.
   */
  description?: ReactNode
}

/**
 * One option, and its label, as a single click target.
 *
 * The `<label>` wraps both, so the whole row is clickable — a bare 18px circle
 * is below every pointer-target guideline and is miserable on a phone. It is
 * also what gives the control its accessible name: remove the wrapper and the
 * radio has no name at all.
 *
 * Selection follows focus, which is the half of the pattern that makes a
 * radiogroup usable from the keyboard: moving to an option chooses it, so
 * nobody has to press an extra key to commit. That is implemented here rather
 * than inherited, because the upstream primitive gates it on a flag cleared by
 * `keyup` and loses the race against its own focus move — see ARROW_GRACE_MS.
 * Re-selecting an already-selected option is a no-op, so this stays correct
 * even where the upstream path does fire.
 */
export function RadioGroupItem({
  children,
  description,
  className,
  id,
  onFocus,
  'aria-describedby': describedBy,
  ...props
}: RadioGroupItemProps) {
  const look = useContext(RadioGroupLook)
  const generated = useId()
  const labelId = `${generated}-label`
  const descriptionId = `${generated}-description`

  const arrowPressedAt = useRef(0)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.startsWith('Arrow')) arrowPressedAt.current = Date.now()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const selectOnArrowFocus = (event: FocusEvent<HTMLButtonElement>) => {
    onFocus?.(event)
    if (Date.now() - arrowPressedAt.current < ARROW_GRACE_MS) event.currentTarget.click()
  }

  return (
    <label
      className={cn(
        CHOICE_ROW,
        // Centred until there is a second line to centre against.
        description == null && 'items-center',
        look.variant === 'card' && [
          'rounded-(--radius-lg) border border-(--control-edge) bg-(--raised) p-4 transition-[border-color,box-shadow,background-color] duration-(--duration-fast) hover:border-(--ink-3-aa)',
          // Two pixels of edge rather than a fill: the chosen card has to stay
          // as readable as the ones it is being compared with.
          'has-data-[state=checked]:border-(--accent) has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--accent)]',
          'has-disabled:pointer-events-none',
          look.isInvalid && 'border-(--danger) hover:border-(--danger)',
        ],
        className,
      )}
    >
      {/* One line tall, so a caller aligning to the first line of a two-line
          option gets the circle on that line rather than above it. */}
      <span className="flex h-lh shrink-0 items-center">
        <RadioGroupPrimitive.Item
          id={id}
          onFocus={selectOnArrowFocus}
          // Only with a description. Otherwise the <label> names it, and that
          // covers whatever a caller composed inside.
          aria-labelledby={description != null ? labelId : undefined}
          aria-describedby={joinIds(describedBy, description != null && descriptionId)}
          className={cn(
            'grid size-[18px] shrink-0 place-items-center rounded-full border border-(--control-edge) bg-(--raised) pressable [--press-scale:0.88] hover:border-(--ink-3-aa) data-[state=checked]:border-(--accent) data-[state=checked]:bg-(--accent) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
            look.isInvalid &&
              'border-(--danger) hover:border-(--danger) data-[state=checked]:border-(--danger)',
          )}
          {...props}
        >
          <RadioGroupPrimitive.Indicator
            data-folio-animated
            className="size-2 rounded-full bg-(--accent-foreground) motion-safe:animate-[folio-glyph-in_var(--duration-settle)_var(--spring-lively)]"
          />
        </RadioGroupPrimitive.Item>
      </span>
      {description == null ? (
        children
      ) : (
        <ChoiceWords labelId={labelId} descriptionId={descriptionId} description={description}>
          {children}
        </ChoiceWords>
      )}
    </label>
  )
}

export default RadioGroup
