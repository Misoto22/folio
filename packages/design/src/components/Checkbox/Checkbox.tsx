'use client'

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check, Minus } from '../../icons'
import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { ChoiceRow, joinIds } from '../../lib/choice'
import { cn } from '../../lib/cn'
import { isInvalid } from '../../lib/control'
import { useCheckboxGroup } from '../CheckboxGroup/checkbox-group-context'
import { useFieldControl } from '../Field/field-control'

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  /**
   * The words beside the box. Given these, the control renders its own
   * `<label>` round both, so the whole row is the click target, and `className`
   * lands on that row instead of on the box.
   */
  children?: ReactNode
  /**
   * A second line under the words: what ticking this costs. Announced as a
   * description, after the name and the state. Needs `children`.
   */
  description?: ReactNode
  /** Draws the edge in `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
}

/**
 * A choice that takes effect when the form is submitted.
 *
 * Supports the indeterminate state (`checked="indeterminate"`), which is what a
 * "select all" header needs when only some rows are selected — a plain
 * unchecked box there tells the reader the opposite of the truth. Controlled or
 * not: the glyph follows the state the box is actually in, so an uncontrolled
 * `defaultChecked="indeterminate"` draws the dash rather than the tick that says
 * the opposite.
 *
 * Give it `children` and it labels itself. Without them it is the bare box, for
 * a table row or a layout of your own, and naming it is the call site's job:
 * wrap it in a `<label>`, put it in a `Field`, or pass `aria-label`.
 *
 * Inside a `CheckboxGroup`, a box with a `value` takes its state, its `name` and
 * its disabled and invalid states from the group.
 *
 * @example
 * <Checkbox name="terms" required description="You can withdraw at any time.">
 *   I agree to the terms
 * </Checkbox>
 */
export function Checkbox({
  className,
  children,
  description,
  invalid,
  value,
  name,
  disabled,
  checked,
  defaultChecked,
  onCheckedChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: CheckboxProps) {
  const id = useId()
  const field = useFieldControl()
  const group = useCheckboxGroup()
  // A box in a group with no `value` stands for nothing in the group's array:
  // that is the "select all" row, which keeps its own state.
  const member = group && typeof value === 'string' ? { group, value } : null

  // Tracked here rather than read off `checked`, which is set only by a
  // CONTROLLED box: an uncontrolled `defaultChecked="indeterminate"` drew the
  // tick — the "all of them" picture on a partly selected list, which is the one
  // thing this state exists to avoid saying.
  const [uncontrolled, setUncontrolled] = useState<CheckboxPrimitive.CheckedState>(
    defaultChecked ?? false,
  )
  const given = member ? member.group.value.includes(member.value) : checked
  const state = given ?? uncontrolled
  const bad = isInvalid(invalid, ariaInvalid) || group?.invalid === true

  const handleChange = (next: CheckboxPrimitive.CheckedState) => {
    if (member) member.group.setValues([member.value], next === true)
    else if (checked === undefined) setUncontrolled(next)
    onCheckedChange?.(next)
  }

  const hasWords = children != null
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`

  const box = (
    <CheckboxPrimitive.Root
      checked={given}
      defaultChecked={defaultChecked}
      onCheckedChange={handleChange}
      value={value}
      name={name ?? member?.group.name}
      disabled={disabled || group?.disabled}
      aria-label={ariaLabel}
      // Named by the words alone, not by everything the <label> wraps, or the
      // description would be read out twice.
      aria-labelledby={
        ariaLabelledBy ?? (hasWords && ariaLabel == null ? joinIds(field?.labelId, labelId) : undefined)
      }
      aria-describedby={joinIds(describedBy, hasWords && description != null && descriptionId)}
      aria-invalid={bad || undefined}
      className={cn(
        'inline-flex size-(--checkbox-size,18px) shrink-0 align-middle items-center justify-center rounded-(--radius-tick) border-(length:--field-edge-w,1px) border-(--checkbox-edge,var(--control-edge)) bg-(--checkbox-fill,var(--raised)) text-(--accent-foreground) shadow-(--field-lift,0_0_#0000) pressable [--press-scale:var(--press-scale-tick,0.88)] hover:border-(--ink-3-aa) data-[state=checked]:border-(--accent) data-[state=checked]:bg-(--accent) data-[state=indeterminate]:border-(--accent) data-[state=indeterminate]:bg-(--accent) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
        bad &&
          'border-(--danger) not-focus-visible:outline-(length:--field-invalid-w,0px) not-focus-visible:outline-(--danger) hover:border-(--danger) data-[state=checked]:border-(--danger) data-[state=indeterminate]:border-(--danger)',
        !hasWords && className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        // Keyed, so going from the dash to the tick draws the tick.
        key={state === 'indeterminate' ? 'dash' : 'tick'}
        data-folio-animated
        className="flex items-center justify-center text-current motion-safe:animate-[folio-tick-in_var(--duration-base)_var(--ease-enter)]"
      >
        {state === 'indeterminate' ? (
          <Minus className="size-3" aria-hidden />
        ) : (
          <Check className="size-3" aria-hidden />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )

  if (!hasWords) return box

  return (
    <ChoiceRow
      control={box}
      labelId={labelId}
      descriptionId={descriptionId}
      description={description}
      required={props.required}
      className={className}
    >
      {children}
    </ChoiceRow>
  )
}

export default Checkbox
