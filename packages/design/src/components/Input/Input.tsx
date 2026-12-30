import type { InputHTMLAttributes, Ref } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_BASE, CONTROL_BORDER, CONTROL_QUIET, CONTROL_READONLY, isInvalid, type ControlVariant } from '../../lib/control'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Paints the resting border with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  /** `quiet` is a tint with no edge, for a field on a ground of its own. */
  variant?: ControlVariant
  ref?: Ref<HTMLInputElement>
}

/**
 * A single line of text entry.
 *
 * Shares `CONTROL_BASE` with Textarea and Select, so the three cannot drift
 * apart. Pair with `Field` for the label, hint and error — an input with a
 * placeholder and no label is not labelled, because the placeholder disappears
 * the moment anyone types.
 *
 * `readOnly` gives up the raised ground a field sits on, so a value that cannot
 * be edited does not look like one that can. For a unit, an icon or a button
 * inside the edge, reach for `InputGroup`.
 *
 * @example
 * <Field label="Email" htmlFor="email"><Input id="email" type="email" /></Field>
 */
export function Input({ invalid, variant = 'default', className, ref, 'aria-invalid': ariaInvalid, ...rest }: InputProps) {
  const bad = isInvalid(invalid, ariaInvalid)
  return (
    <input
      ref={ref}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      className={cn(
        CONTROL_BASE,
        CONTROL_READONLY,
        bad ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting,
        variant === 'quiet' && !bad && CONTROL_QUIET,
        className,
      )}
      {...rest}
    />
  )
}

export default Input
