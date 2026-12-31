'use client'

import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from '../../icons'
import { Children, isValidElement, useId, type ComponentProps, type ReactNode } from 'react'
import { joinIds } from '../../lib/choice'
import { cn } from '../../lib/cn'
import { SURFACE_PANEL } from '../../lib/surface'
import { OPTION_ROW, OPTION_TICK } from '../../lib/option-row'
import { warnBlankName } from '../../lib/warn'
import { useOverlayContainer } from '../../lib/overlay-container'
import { useFieldControl } from '../Field/field-control'
import { CONTROL_BASE, CONTROL_BORDER, CONTROL_QUIET, isInvalid, type ControlVariant } from '../../lib/control'

/** Radix Select root, group and label, as typed passthroughs. */
export const SelectRoot = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group

export type SelectSize = 'sm' | 'md' | 'lg'

const FIELD: Record<SelectSize, string> = {
  sm: 'min-h-(--control-h-sm) py-1',
  md: '',
  lg: 'min-h-(--control-h-lg)',
}

/** The height of one option, set on the panel and read by every row in it. */
const ROW: Record<SelectSize, string> = {
  sm: '[--option-h:var(--row-h,var(--control-h-sm))]',
  md: '[--option-h:var(--row-h,var(--control-h-md))]',
  lg: '[--option-h:var(--row-h,var(--control-h-lg))]',
}

/** Latin letters are about half as wide as a CJK one, which is all this has to know. */
const widthOf = (text: string) => [...text].reduce((sum, char) => sum + (char.codePointAt(0)! > 0x2e7f ? 2 : 1), 0)

/**
 * The widest option's words, read from the elements. An option inside a
 * component of the caller's own is not seen, and the field then hugs its value.
 */
function longestLabel(children: ReactNode): string {
  let longest = ''
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return
    const inner = child.props.children
    const label = child.type === SelectItem ? plainText(inner) : longestLabel(inner)
    if (widthOf(label) > widthOf(longest)) longest = label
  })
  return longest
}

const plainText = (node: ReactNode): string =>
  Children.toArray(node)
    .filter((part) => typeof part === 'string' || typeof part === 'number')
    .join('')

export interface SelectProps extends ComponentProps<typeof SelectPrimitive.Root> {
  /**
   * Classes for the option PANEL, not the trigger.
   *
   * `className` styles the trigger, which is the common case. This exists for
   * the uncommon one: a select inside a bounded surface, where the default
   * 18rem of list would cover the thing the reader is choosing for — a year
   * picker over its own calendar, say.
   */
  contentClassName?: string
  /**
   * Names the control. Required — the trigger shows a value, and a value is not
   * a name.
   *
   * It is announced together with the value, not instead of it: the trigger is
   * named by the label and by its own text, so a reader hears "Region,
   * Australia". Inside a `Field` with a label, that label is used and this one
   * is not repeated.
   */
  label: string
  placeholder?: string
  /** Paints the resting border with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  disabled?: boolean
  /**
   * How tall the field is: 32, 36 or 40px under a mouse, never under 44 on a
   * touch screen. The options take the same height, so the list reads as the
   * field unrolled.
   */
  size?: SelectSize
  /** `quiet` is a tint with no edge, for a field on a ground of its own. */
  variant?: ControlVariant
  /**
   * What the trigger shows in place of the chosen option's own words: the words
   * with a flag before them, or a shorter form. It is also what the trigger is
   * announced with, so it has to say the choice.
   */
  valueContent?: ReactNode
  /**
   * Stands at the end of the trigger in place of the chevron, for a value that
   * is not the reader's to change: "from your dates" on a disabled field.
   */
  endContent?: ReactNode
  /** Pixels between the trigger and its list. */
  sideOffset?: number
  className?: string
  /** The TRIGGER's id — the element a label points at. A `Field` sets it. */
  id?: string
  /** Ids of the copy describing the control. A `Field` sets it from hint, error and description. */
  'aria-describedby'?: string
  /** The spelling a form library sets; read together with `invalid`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Announced on the trigger. A `Field` sets it from `required`. */
  'aria-required'?: boolean
  /** `SelectItem`s, optionally wrapped in `SelectGroup` with a `SelectLabel`. */
  children: ReactNode
}

/**
 * A choice from a list, styled the whole way down.
 *
 * The option list is ours — drawn from the same tokens as everything else, so
 * it does not change typeface, spacing and selection colour the moment it
 * opens. That is the whole reason this replaced the native control as the
 * default: a design system whose most common form control stops being part of
 * the system on click is not a design system, it is a stylesheet for closed
 * states.
 *
 * The keyboard contract is Radix's, which means it is the platform's: typeahead
 * works, the arrows move, Home and End reach the ends, and Escape closes
 * without choosing. That was the one genuine argument for staying native, and
 * it is answered.
 *
 * Past roughly a dozen options, reach for `Combobox` — a list nobody can filter
 * is worse than one they can type into. Where the platform picker is genuinely
 * better — a phone, or a form that must survive without JavaScript — reach for
 * `NativeSelect`.
 *
 * @example
 * <Field label="Region">
 *   <Select label="Region" defaultValue="au">
 *     <SelectItem value="au">Australia</SelectItem>
 *     <SelectItem value="nz">New Zealand</SelectItem>
 *   </Select>
 * </Field>
 */
export function Select({
  label,
  placeholder = 'Select…',
  invalid,
  disabled,
  size = 'md',
  className,
  contentClassName,
  children,
  variant = 'default',
  valueContent,
  endContent,
  sideOffset = 6,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  ...props
}: SelectProps) {
  warnBlankName('Select', 'label', label, 'the trigger is announced with no name')
  const bad = isInvalid(invalid, ariaInvalid)

  const field = useFieldControl()
  const generated = useId()
  // The id belongs on the TRIGGER: Radix's root renders no DOM node at all, so
  // an id handed to it lands nowhere and the label above points at nothing.
  const triggerId = id ?? generated
  const valueId = `${triggerId}-value`
  const nameId = field?.labelId ?? `${triggerId}-name`

  const container = useOverlayContainer()

  return (
    <SelectPrimitive.Root disabled={disabled} {...props}>
      <SelectPrimitive.Trigger
        id={triggerId}
        // Named by the label AND by its own value, in that order. `aria-label`
        // outranks name-from-content, so naming it "Region" told a reader the
        // noun and never the answer — and the answer is the only thing on the
        // trigger.
        aria-labelledby={`${nameId} ${valueId}`}
        aria-describedby={describedBy}
        aria-required={ariaRequired}
        aria-invalid={bad || undefined}
        className={cn(
          CONTROL_BASE,
          FIELD[size],
          'group flex cursor-pointer items-center justify-between gap-(--select-gap,0.5rem) pe-(--select-pe,var(--field-px)) text-start outline-offset-(--focus-off) data-[state=open]:border-(--ink) data-[placeholder]:text-(--ink-3-aa)',
          bad ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting,
          variant === 'quiet' && !bad && CONTROL_QUIET,
          className,
        )}
      >
        {field?.labelId == null && (
          <span id={nameId} className="sr-only">
            {label}
          </span>
        )}
        {/* Wrapped rather than styled directly: Radix's Value drops className.
            The wrapper is also what `aria-labelledby` points at, so the name
            picks up the value and not the chevron. */}
        <span className={cn('flex min-w-0 flex-col', valueContent != null && 'flex-1')}>
          <span id={valueId} className="truncate">
            <SelectPrimitive.Value placeholder={placeholder}>{valueContent}</SelectPrimitive.Value>
          </span>
          {/* The longest option, holding the width without being text on the
              page: a field that hugs its value would otherwise change width
              with every choice, and stand narrower than its own list. It may wrap,
              or a phone's column could be no narrower than that option. */}
          <span
            aria-hidden
            data-label={longestLabel(children)}
            className="invisible h-0 overflow-hidden pe-2 before:content-[attr(data-label)]"
          />
        </span>
        {endContent != null ? (
          <span className="shrink-0">{endContent}</span>
        ) : (
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              size={16}
              aria-hidden
              className="shrink-0 text-(--ink-3-aa) transition-transform duration-(--duration-settle) ease-(--spring) group-data-[state=open]:rotate-180"
            />
          </SelectPrimitive.Icon>
        )}
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal container={container ?? undefined}>
        <SelectPrimitive.Content
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
          position="popper"
          sideOffset={sideOffset}
          data-folio-animated
          className={cn(
            'z-(--z-dropdown) max-h-72 max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width) overflow-hidden rounded-(--list-radius,var(--radius-lg)) border-(length:--panel-edge-w,1px) [--pop-from:var(--list-from)]',
            SURFACE_PANEL,
            ROW[size],
            contentClassName,
            'data-[state=open]:animate-[folio-pop-in_var(--duration-base)_var(--ease-enter)] data-[state=closed]:animate-[folio-pop-out_var(--duration-exit)_var(--ease-exit)_forwards] origin-(--radix-popper-transform-origin)',
          )}
        >
          <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center text-(--ink-3-aa)">
            <ChevronUp size={14} aria-hidden />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport className="p-1.5">{children}</SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center text-(--ink-3-aa)">
            <ChevronDown size={14} aria-hidden />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export interface SelectItemProps extends ComponentProps<typeof SelectPrimitive.Item> {
  /**
   * A second line under the option, for what decides the choice: a price, a
   * limit, what a role may do.
   *
   * It stays in the panel. The trigger shows the option's own words, and so
   * does typeahead, which is why this is a prop and not more children.
   */
  description?: ReactNode
  /**
   * Stands at the end of the row, before the tick: a price, a count, points.
   * It stays in the panel, and is read out with the option as its description.
   */
  endContent?: ReactNode
}

/** One option. The tick marks the chosen one; the fill marks the highlighted one. */
export function SelectItem({ className, children, description, endContent, ...props }: SelectItemProps) {
  const descriptionId = useId()
  const endId = useId()
  return (
    <SelectPrimitive.Item
      aria-describedby={joinIds(description != null && descriptionId, endContent != null && endId)}
      className={cn(
        OPTION_ROW,
        'transition-colors duration-(--duration-fast) hover:bg-(--control-fill) focus-visible:bg-(--control-fill) data-[highlighted]:bg-(--row-lit,var(--control-fill)) data-[highlighted]:text-(--ink) data-[disabled]:pointer-events-none data-[disabled]:opacity-(--disabled-opacity)',
        className,
      )}
      {...props}
    >
      {description == null ? (
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      ) : (
        <span className="flex min-w-0 flex-col gap-0.5">
          <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
          <span id={descriptionId} className="text-xs text-(--ink-3-aa)">
            {description}
          </span>
        </span>
      )}
      {endContent != null && (
        <span id={endId} className="ms-auto shrink-0 ps-2 text-(--ink-3-aa) tabular-nums">
          {endContent}
        </span>
      )}
      {/* The box is always there and only the tick inside it appears, so
          choosing an option does not change how wide the list is. */}
      <span className={cn(OPTION_TICK, endContent != null && 'ms-0')}>
        <SelectPrimitive.ItemIndicator asChild>
          <Check aria-hidden />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

/**
 * Mono eyebrow heading for a group of options.
 *
 * Must sit inside a `SelectGroup` — Radix throws otherwise, because a heading
 * with no group is a heading for nothing, and assistive tech would announce it
 * as an option.
 */
export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      className={cn('px-2.5 py-1.5 eyebrow text-(--ink-3-aa)', className)}
      {...props}
    />
  )
}

/** Hairline divider between groups. */
export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator className={cn('my-1 h-px bg-(--rule)', className)} {...props} />
  )
}

export default Select
