'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type Ref, type TextareaHTMLAttributes } from 'react'
import { assignRef } from '../../lib/assign-ref'
import { cn } from '../../lib/cn'
import {
  CONTROL_BASE,
  CONTROL_BORDER,
  CONTROL_GROUP,
  CONTROL_GROUP_BORDER,
  CONTROL_INNER,
  CONTROL_READONLY,
  isInvalid,
} from '../../lib/control'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Paints the resting border with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  /**
   * Lets the box follow its content instead of scrolling. It starts at `rows`
   * and stops at `maxRows`.
   *
   * The drag handle goes away: a height set by hand and a height set by the
   * text cannot both win.
   */
  autoGrow?: boolean
  /** Where `autoGrow` stops and scrolling starts. Without one the box grows with the page. */
  maxRows?: number
  /**
   * Prints how much has been written, against `maxLength` when there is one.
   *
   * Pair it with `maxLength`, which otherwise swallows the keystroke past the
   * limit and cuts a long paste short without a word. The count is announced on
   * focus and again as the limit comes close.
   */
  showCount?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

/** The share of `maxLength` past which the count is worth interrupting for. */
const NEARLY_FULL = 0.9

/** A height in lines of text plus the box's own padding, so `rows` means rows. */
const linesHigh = (rows: number) => `calc(${rows} * 1lh + 2 * var(--field-py) + 2px)`

/**
 * Multi-line text entry.
 *
 * Resizes vertically only: horizontal resize lets a reader drag the control
 * past the measure and past the page's own gutter.
 *
 * `className` lands on the box that draws the edge. That is the `<textarea>`
 * itself, or with `showCount` the frame around it and the count.
 *
 * @example
 * <Field label="Notes" htmlFor="notes"><Textarea id="notes" rows={4} /></Field>
 * @example
 * <Field label="Bio"><Textarea autoGrow maxRows={8} maxLength={160} showCount /></Field>
 */
export function Textarea({
  invalid,
  autoGrow = false,
  maxRows,
  showCount = false,
  className,
  style,
  ref,
  rows,
  value,
  defaultValue,
  maxLength,
  onChange,
  'aria-invalid': ariaInvalid,
  'aria-describedby': describedBy,
  ...rest
}: TextareaProps) {
  const bad = isInvalid(invalid, ariaInvalid)
  const countId = useId()
  const innerRef = useRef<HTMLTextAreaElement | null>(null)
  const [typed, setTyped] = useState(() => String(defaultValue ?? '').length)
  const count = value === undefined ? typed : String(value).length

  // `field-sizing` does this with no script where it exists. Where it does not,
  // the height is measured.
  useEffect(() => {
    const area = innerRef.current
    if (!area || !autoGrow || CSS.supports?.('field-sizing', 'content')) return
    const fit = () => {
      area.style.height = 'auto'
      area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`
    }
    fit()
    area.addEventListener('input', fit)
    return () => area.removeEventListener('input', fit)
  }, [autoGrow, value])

  // A form reset empties the box without an input event, and would leave the
  // count describing text that is no longer there.
  useEffect(() => {
    const form = innerRef.current?.form
    if (!form || !showCount) return
    const recount = () => requestAnimationFrame(() => setTyped(innerRef.current?.value.length ?? 0))
    form.addEventListener('reset', recount)
    return () => form.removeEventListener('reset', recount)
  }, [showCount])

  const height: CSSProperties | undefined = autoGrow
    ? { minHeight: linesHigh(rows ?? 2), maxHeight: maxRows === undefined ? undefined : linesHigh(maxRows) }
    : undefined

  const area = (
    <textarea
      ref={(node) => {
        innerRef.current = node
        return assignRef(ref, node)
      }}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      aria-describedby={[describedBy, showCount ? countId : null].filter(Boolean).join(' ') || undefined}
      onChange={(event) => {
        setTyped(event.target.value.length)
        onChange?.(event)
      }}
      data-control={showCount ? '' : undefined}
      style={{ ...height, ...style }}
      className={cn(
        showCount ? [CONTROL_INNER, 'pb-0'] : [CONTROL_BASE, CONTROL_READONLY],
        'min-h-24 resize-y text-base/6 md:text-sm/5 scroll-slim',
        autoGrow && 'field-sizing-content resize-none',
        !showCount && (bad ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting),
        !showCount && className,
      )}
      {...rest}
    />
  )

  if (!showCount) return area

  const printed = maxLength === undefined ? String(count) : `${count}/${maxLength}`
  return (
    <div
      className={cn(
        CONTROL_GROUP,
        'flex-col has-[[data-control][readonly]]:bg-(--control-fill)',
        bad ? CONTROL_GROUP_BORDER.invalid : CONTROL_GROUP_BORDER.resting,
        className,
      )}
    >
      {area}
      <span
        id={countId}
        className="self-end px-(--field-px) pt-1 pb-1.5 text-xs text-(--ink-3-aa) tabular-nums"
      >
        {printed}
      </span>
      {/* Said only near the end: a count read out on every keystroke is noise. */}
      <span role="status" className="sr-only">
        {maxLength !== undefined && count >= maxLength * NEARLY_FULL ? printed : ''}
      </span>
    </div>
  )
}

export default Textarea
