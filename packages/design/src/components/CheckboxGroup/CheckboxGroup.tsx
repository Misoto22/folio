'use client'

import { useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { joinIds } from '../../lib/choice'
import { isInvalid } from '../../lib/control'
import { Checkbox, type CheckboxProps } from '../Checkbox/Checkbox'
import { FieldControlProvider, useFieldControl } from '../Field/field-control'
import { CheckboxGroupProvider, useCheckboxGroup } from './checkbox-group-context'

export interface CheckboxGroupProps
  extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /**
   * The question the boxes answer. Names the group.
   *
   * Leave it off inside a `Field`, whose label is used instead. Without either,
   * pass `aria-label`: an unnamed group is a list of answers to nothing.
   */
  label?: ReactNode
  /** A line under the label, announced with the group. */
  description?: ReactNode
  /**
   * What is wrong with the choice as a whole: "Pick at least one". Marks every
   * box invalid and is announced with the group.
   */
  error?: ReactNode
  /** The ticked values. */
  value?: string[]
  /** The values ticked to begin with, when the group keeps its own state. */
  defaultValue?: string[]
  /** Fires with every ticked value, in the order they were ticked. */
  onValueChange?: (value: string[]) => void
  /** Submitted once per ticked box, so a server reads it with `getAll`. */
  name?: string
  disabled?: boolean
  /** Marks every box invalid without printing a message. `error` implies it. */
  invalid?: boolean
  /**
   * Draws the asterisk, and no more than that. HTML has no "at least one of
   * these", and `role="group"` has nowhere to say it, so check it on submit and
   * pass `error`.
   */
  required?: boolean
  /** `horizontal` lays short options out in a row that wraps. */
  orientation?: 'vertical' | 'horizontal'
}

/**
 * Several boxes that answer one question, as one array.
 *
 * Every `Checkbox` inside with a `value` takes its state from the group, so the
 * call site holds one `string[]` rather than a boolean per option and the code
 * to fold them together.
 *
 * Each box stays its own tab stop. That is the pattern for check boxes, and it
 * is the difference from `RadioGroup` a keyboard reader will notice: arrows
 * move between answers that exclude each other, Tab moves between ones that do
 * not.
 *
 * `CheckboxGroupAll` adds the "select all" row.
 *
 * @example
 * <CheckboxGroup label="Notify me about" defaultValue={['replies']}>
 *   <Checkbox value="replies">Replies</Checkbox>
 *   <Checkbox value="mentions">Mentions</Checkbox>
 * </CheckboxGroup>
 */
export function CheckboxGroup({
  label,
  description,
  error,
  value: controlled,
  defaultValue,
  onValueChange,
  name,
  disabled = false,
  invalid = false,
  required = false,
  orientation = 'vertical',
  children,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  // `role="group"` takes no aria-required; a Field sets it on whatever it wraps.
  'aria-required': _ariaRequired,
  ...rest
}: CheckboxGroupProps) {
  const field = useFieldControl()
  const id = useId()
  const labelId = label != null ? `${id}-label` : field?.labelId
  const descriptionId = description != null ? `${id}-description` : undefined
  const errorId = error != null ? `${id}-error` : undefined

  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultValue ?? [])
  const value = controlled ?? uncontrolled

  // Resetting a form changes several boxes inside ONE event, before anything
  // has rendered, so each change has to build on the one before it rather than
  // on the array this render closed over. Cleared as soon as the event is done,
  // because a controlled parent is free to refuse the change.
  const pending = useRef<string[] | null>(null)

  const setValues = (values: readonly string[], isChecked: boolean) => {
    const current = pending.current ?? value
    const next = isChecked
      ? [...current, ...values.filter((entry) => !current.includes(entry))]
      : current.filter((entry) => !values.includes(entry))
    pending.current = next
    queueMicrotask(() => {
      pending.current = null
    })
    if (controlled === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (ariaLabel == null ? labelId : undefined)}
      aria-describedby={joinIds(describedBy, descriptionId, errorId)}
      className={cn('flex flex-col gap-1.5', className)}
      {...rest}
    >
      {label != null && (
        <span id={labelId} className="text-sm text-(--ink)">
          {label}
          {required && (
            <span className="text-(--danger-ink)" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </span>
      )}
      {description != null && (
        <p id={descriptionId} className="m-0 text-xs text-(--ink-3-aa)">
          {description}
        </p>
      )}
      <div
        className={cn(
          'flex',
          orientation === 'horizontal' ? 'flex-wrap gap-x-6 gap-y-2.5' : 'flex-col gap-2.5',
          (label != null || description != null) && 'mt-1.5',
        )}
      >
        <CheckboxGroupProvider
          value={{
            value,
            name,
            disabled,
            invalid: error != null || isInvalid(invalid, ariaInvalid),
            setValues,
          }}
        >
          {/* A Field's label names the GROUP. Left in reach, every box inside
              would announce it again in front of its own words. */}
          <FieldControlProvider value={null}>{children}</FieldControlProvider>
        </CheckboxGroupProvider>
      </div>
      {error != null && (
        <p id={errorId} className="m-0 mt-1 text-xs text-(--danger-ink)">
          {error}
        </p>
      )}
    </div>
  )
}

export interface CheckboxGroupAllProps
  extends Omit<CheckboxProps, 'checked' | 'defaultChecked' | 'value' | 'name'> {
  /**
   * The values this row stands for. Leave a disabled option out, or the row
   * changes an answer the reader is not allowed to change.
   */
  values: readonly string[]
}

/**
 * The "select all" row of a `CheckboxGroup`.
 *
 * It holds no value of its own and submits nothing: it reports on the boxes in
 * `values`, drawing the dash when only some are ticked, and sets them all when
 * pressed. The values are passed rather than collected from the boxes, so the
 * dash is already right in the server's HTML.
 *
 * @example
 * <CheckboxGroup label="Channels" defaultValue={['email']}>
 *   <CheckboxGroupAll values={['email', 'sms']}>Every channel</CheckboxGroupAll>
 *   <Checkbox value="email">Email</Checkbox>
 *   <Checkbox value="sms">SMS</Checkbox>
 * </CheckboxGroup>
 */
export function CheckboxGroupAll({ values, onCheckedChange, ...props }: CheckboxGroupAllProps) {
  const group = useCheckboxGroup()
  const ticked = values.filter((entry) => group?.value.includes(entry)).length

  return (
    <Checkbox
      {...props}
      checked={ticked === 0 ? false : ticked === values.length ? true : 'indeterminate'}
      onCheckedChange={(next) => {
        // Pressing the dash arrives as `true`. `indeterminate` arrives only when
        // a form reset restores this row's first state, and the boxes below are
        // restoring themselves in that same event.
        if (next !== 'indeterminate') group?.setValues(values, next)
        onCheckedChange?.(next)
      }}
    />
  )
}

export default CheckboxGroup
