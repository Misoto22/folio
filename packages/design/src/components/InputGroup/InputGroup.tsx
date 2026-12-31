'use client'

import { useId, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_GROUP, CONTROL_GROUP_BORDER, CONTROL_INNER, isInvalid } from '../../lib/control'
import type { InputProps } from '../Input/Input'

export interface InputGroupProps extends Omit<InputProps, 'prefix'> {
  /**
   * What the value starts from: a scheme, a currency sign, an icon.
   *
   * Text is announced through `aria-describedby` as well as drawn. An element
   * is drawn only, so give an icon `aria-hidden` and let the label say it.
   */
  prefix?: ReactNode
  /** What the value ends in: a domain, a unit, a key hint. Announced on the same terms as `prefix`. */
  suffix?: ReactNode
  /**
   * A control at the end of the field that acts on the value: copy, reveal,
   * generate. Use `Button` at `size="sm"`; it takes the field's height, inset
   * evenly, whatever its own.
   *
   * A slot of its own, because a button is pressed and a suffix is not:
   * pressing the suffix puts the caret in the field.
   */
  action?: ReactNode
  /**
   * Classes for the GROUP, which draws the edge. The input inside fills it, so
   * a width set here is the width of the field.
   */
  className?: string
}

/** Text is worth hearing; a glyph is not, and pointing at one describes the field with silence. */
const isText = (slot: ReactNode): boolean => typeof slot === 'string' || typeof slot === 'number'

/** The slots are part of the field to look at, so pressing one goes to the field. */
function focusControl(event: MouseEvent<HTMLElement>) {
  // Otherwise the press blurs the input that is about to be focused.
  event.preventDefault()
  event.currentTarget.parentElement?.querySelector<HTMLElement>('[data-control]')?.focus()
}

const SLOT = 'flex shrink-0 cursor-text items-center text-(--ink-3-aa) [&_svg]:size-4'

/**
 * The action sits the same distance in from all three edges, and its corner is
 * the field's own less that distance, so the two curves share a centre. A small
 * button left at its own height filled the field to a pixel of the top and stood
 * nine from the side.
 */
const ACTION =
  'flex shrink-0 items-stretch gap-0.5 p-0.75 [&>*]:h-full [&>*]:min-h-0 [&>*]:rounded-[calc(var(--radius-input)-var(--spacing))]'

/**
 * An `Input` with something fixed inside its edge.
 *
 * The part of a value the reader should not have to type: `https://` before an
 * address, `AUD` after an amount, a button that copies what is there. Set
 * beside the field instead, the two read as separate things and wrap apart on a
 * phone. Laid over it, the value runs underneath.
 *
 * Focus, hover and the invalid state are drawn on the group, because it is the
 * group that looks like the field. Only the input lights it: tabbing to the
 * button inside rings the button.
 *
 * Every other prop goes to the `<input>`, so it takes a `Field` exactly as
 * `Input` does. What the slots print is not part of the value and is not
 * submitted.
 *
 * Reach for `SearchField` for a search, and for `NumberField` with `unit` when
 * the number has a range.
 *
 * @example
 * <Field label="Website"><InputGroup prefix="https://" suffix=".com" /></Field>
 * @example
 * <InputGroup readOnly value={key} action={<Button size="sm" variant="ghost">Copy</Button>} />
 */
export function InputGroup({
  prefix,
  suffix,
  action,
  invalid,
  className,
  ref,
  'aria-invalid': ariaInvalid,
  'aria-describedby': describedBy,
  ...rest
}: InputGroupProps) {
  const base = useId()
  const prefixId = isText(prefix) ? `${base}-prefix` : undefined
  const suffixId = isText(suffix) ? `${base}-suffix` : undefined
  const bad = isInvalid(invalid, ariaInvalid)

  return (
    <div
      className={cn(
        CONTROL_GROUP,
        // A value to act on keeps the field's own ground: a grey button on a grey
        // field was two greys and no edge between them.
        action == null && 'has-[[data-control][readonly]]:bg-(--control-fill)',
        bad ? CONTROL_GROUP_BORDER.invalid : CONTROL_GROUP_BORDER.resting,
        className,
      )}
    >
      {prefix != null && (
        <span id={prefixId} onMouseDown={focusControl} className={cn(SLOT, 'ps-(--field-px)')}>
          {prefix}
        </span>
      )}
      <input
        ref={ref}
        data-control=""
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        aria-describedby={[describedBy, prefixId, suffixId].filter(Boolean).join(' ') || undefined}
        className={cn(CONTROL_INNER, prefix != null && 'ps-2', (suffix ?? action) != null && 'pe-2')}
        {...rest}
      />
      {suffix != null && (
        <span
          id={suffixId}
          onMouseDown={focusControl}
          className={cn(SLOT, action == null ? 'pe-(--field-px)' : 'pe-2')}
        >
          {suffix}
        </span>
      )}
      {action != null && <span className={ACTION}>{action}</span>}
    </div>
  )
}

export default InputGroup
