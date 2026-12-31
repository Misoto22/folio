'use client'

import { useId, type FieldsetHTMLAttributes, type ReactNode, type Ref } from 'react'
import { cn } from '../../lib/cn'
import { joinIds } from '../../lib/choice'
import { FieldsetDisabledProvider, useFieldsetDisabled } from './fieldset-context'

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /**
   * The question the fields answer together. Required: it is announced as the
   * group's name when a reader enters any field inside, and a fieldset without
   * one is a box that says nothing.
   */
  legend: ReactNode
  /** A line under the legend, for what every field below has in common. */
  description?: ReactNode
  /**
   * What is wrong with the fields TAKEN TOGETHER: the end date is before the
   * start date. A problem with one field belongs in that `Field`'s own `error`,
   * where it reaches the control.
   */
  error?: ReactNode
  /**
   * Switches off everything inside. Native controls get this from the browser,
   * `Slider` and `ListBox` get it from context, and nothing inside is submitted.
   */
  disabled?: boolean
  /** The fields, stacked. */
  children: ReactNode
  ref?: Ref<HTMLFieldSetElement>
}

/**
 * Several fields that answer one question.
 *
 * A real `<fieldset>` and `<legend>`, because that pair is the only one a
 * screen reader reads out on ENTERING the group: "Billing address, group,
 * Street". A heading above a stack of fields looks the same and says nothing at
 * the point where it is needed.
 *
 * `disabled` is the other half of the argument for the native element. One
 * attribute switches off every control inside and keeps their values out of the
 * submission, which a prop drilled through a dozen fields does until somebody
 * adds a thirteenth.
 *
 * Use it for fields of different kinds. A set of tick boxes is a
 * `CheckboxGroup` and a set of radios is a `RadioGroup`; both already name
 * themselves.
 *
 * @example
 * <Fieldset legend="Billing address" description="Printed on every invoice.">
 *   <Field label="Street"><Input /></Field>
 *   <Field label="City"><Input /></Field>
 * </Fieldset>
 */
export function Fieldset({
  legend,
  description,
  error,
  disabled = false,
  children,
  className,
  'aria-describedby': describedBy,
  ...rest
}: FieldsetProps) {
  const id = useId()
  const isDisabled = useFieldsetDisabled() || disabled
  const descriptionId = description != null ? `${id}-description` : undefined
  const errorId = error != null ? `${id}-error` : undefined

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={joinIds(describedBy, descriptionId, errorId)}
      // `min-w-0` undoes the browser's own `min-inline-size: min-content`,
      // which lets one long select push the whole form wider than its column.
      className={cn('m-0 flex min-w-0 flex-col border-0 p-0', className)}
      {...rest}
    >
      <legend
        className={cn(
          'p-0 text-base font-medium',
          isDisabled ? 'text-(--ink-3-aa)' : 'text-(--ink)',
        )}
      >
        {legend}
      </legend>
      {description != null && (
        <p id={descriptionId} className="m-0 mt-1 text-sm text-(--ink-3-aa)">
          {description}
        </p>
      )}
      <div className="mt-5 flex flex-col gap-5">
        <FieldsetDisabledProvider value={isDisabled}>{children}</FieldsetDisabledProvider>
      </div>
      {error != null && (
        <p id={errorId} className="m-0 mt-3 text-xs text-(--danger-ink)">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default Fieldset
