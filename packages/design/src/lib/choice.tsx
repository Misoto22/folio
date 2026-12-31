import type { ReactNode } from 'react'
import { cn } from './cn'

/**
 * The row a tick box, a radio and a switch each become once they are handed
 * their own words.
 *
 * One export for the three, so a form that mixes them cannot end up with three
 * gaps and three ways of dimming. The words fade through colour rather than
 * opacity, because the control beside them already carries the disabled opacity
 * and a row that applied it twice would leave a sentence nobody can read.
 * `has-disabled` rather than a prop: it also matches inside a disabled
 * `<fieldset>`, which no prop on the control would know about.
 *
 * On a touch screen the row grows to 44px. A pointer can hit a 20px line; a
 * thumb cannot, and the row is the whole target.
 */
export const CHOICE_ROW =
  'flex cursor-pointer items-start gap-(--choice-gap,0.625rem) text-sm [font-weight:var(--choice-weight,inherit)] text-(--ink) has-disabled:cursor-default has-disabled:text-(--ink-3-aa) pointer-coarse:py-(--choice-py,0.75rem)'

export interface ChoiceWordsProps {
  /** The visible name. */
  children: ReactNode
  /** A second line under it. */
  description?: ReactNode
  /** Id of the name alone, so the control is not named by its description too. */
  labelId: string
  /** Id of the description, for `aria-describedby`. */
  descriptionId: string
  /** Prints the asterisk. */
  required?: boolean
}

/**
 * The name and the line under it.
 *
 * Both sit inside the `<label>`, so both are part of the click target, but only
 * the first is the accessible name: the control points at the two ids
 * separately, and the detail is announced as a description after the state
 * instead of being read out as part of the name every time.
 */
export function ChoiceWords({
  children,
  description,
  labelId,
  descriptionId,
  required = false,
}: ChoiceWordsProps) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span id={labelId}>
        {children}
        {required && (
          <span className="text-(--danger-ink)" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </span>
      {description != null && (
        <span id={descriptionId} className="text-xs text-(--ink-3-aa)">
          {description}
        </span>
      )}
    </span>
  )
}

export interface ChoiceRowProps extends ChoiceWordsProps {
  /** The box or the track. */
  control: ReactNode
  className?: string
}

/** Control first, words after, one `<label>` round both. */
export function ChoiceRow({ control, className, ...words }: ChoiceRowProps) {
  return (
    <label className={cn(CHOICE_ROW, className)}>
      {/* One line tall, so the control sits on the first line of the words
          however many lines follow. */}
      <span className="flex h-lh shrink-0 items-center">{control}</span>
      <ChoiceWords {...words} />
    </label>
  )
}

/** Joins ids for an `aria-*` list, or nothing at all when there are none. */
export function joinIds(...ids: (string | false | null | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(' ') || undefined
}
