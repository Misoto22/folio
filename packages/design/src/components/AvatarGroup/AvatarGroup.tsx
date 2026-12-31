'use client'

import { Children, type HTMLAttributes, type ReactNode } from 'react'
import { AvatarGroupSizeContext } from '../../lib/avatar-size'
import { cn } from '../../lib/cn'
import { warnBlankName } from '../../lib/warn'
import type { AvatarSize } from '../Avatar/Avatar'

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** The `Avatar`s, in the order they should read. */
  children: ReactNode
  /**
   * Names the set: "Reviewers", "On this thread". Required, because a row of
   * names with nothing over it does not say what the people have in common.
   */
  label: string
  /** How many circles to draw before the rest become a count. All of them if omitted. */
  max?: number
  /**
   * How many people there are, when that is more than the avatars you passed: a
   * server that sends five of two hundred. The count is worked out from this.
   */
  total?: number
  /** The size of every circle in the row, whatever its own `size` says. */
  size?: AvatarSize
  /**
   * Names the count for a screen reader. A function, because the number does
   * not sit in the same place in every language.
   */
  overflowLabel?: (count: number) => string
}

/** `--avatar-d` is the diameter, and every length the overlap needs is a share of it. */
const SIZE: Record<AvatarSize, string> = {
  sm: '[--avatar-d:--spacing(7)] text-[10px]',
  md: '[--avatar-d:--spacing(9)] text-[11px]',
  lg: '[--avatar-d:--spacing(12)] text-[13px]',
  xl: '[--avatar-d:--spacing(16)] text-lg',
}

/**
 * The seam between two circles, cut out of the one underneath.
 *
 * The next circle's centre sits one diameter plus a half along, less the
 * overlap. Initials move a little the other way, into the part still showing.
 * The cut lifts while something inside has keyboard focus, because a
 * mask would take the focus ring with it.
 */
const SEAM =
  'not-last:[mask-image:radial-gradient(circle_calc(var(--avatar-d)/2+--spacing(0.5))_at_calc(var(--avatar-d)*1.3)_50%,transparent_98%,black)] rtl:not-last:[mask-image:radial-gradient(circle_calc(var(--avatar-d)/2+--spacing(0.5))_at_calc(var(--avatar-d)*-0.3)_50%,transparent_98%,black)] not-last:[&_[data-avatar-fallback]]:pe-[calc(var(--avatar-d)*0.08)] has-focus-visible:z-1 has-focus-visible:[mask-image:none]'

/**
 * Several people in the space of two or three.
 *
 * The gap between circles is cut out of the circle underneath rather than drawn
 * as a ring in the page colour. A ring has to know the ground it sits on, and
 * the same row goes on paper, in a card and over a table row's hover.
 *
 * The count is the only part that hides anyone, so it says how many in words.
 * It is not a control: to let a reader see the rest, put the group inside a
 * `Button` or a `Popover` trigger.
 *
 * @example
 * <AvatarGroup label="Reviewers" max={3}>
 *   {people.map((p) => <Avatar key={p.id} src={p.photo} alt={p.name} fallback={p.initials} />)}
 * </AvatarGroup>
 */
export function AvatarGroup({
  children,
  label,
  max,
  total,
  size = 'md',
  overflowLabel = (count) => `${count} more`,
  className,
  ...rest
}: AvatarGroupProps) {
  warnBlankName('AvatarGroup', 'label', label, 'the row is announced as a group of names with nothing to say what they have in common')

  const avatars = Children.toArray(children)
  const shown = max === undefined ? avatars : avatars.slice(0, Math.max(0, max))
  const hidden = Math.max(avatars.length, total ?? 0) - shown.length

  return (
    <AvatarGroupSizeContext value={size}>
      <div
        role="group"
        aria-label={label}
        className={cn('inline-flex items-center', SIZE[size], className)}
        {...rest}
      >
        {shown.map((avatar, index) => (
          <span
            // `toArray` has already keyed the children; the wrapper only holds
            // the seam, so its position is its identity.
            key={index}
            className={cn('relative inline-flex shrink-0 not-first:-ms-[calc(var(--avatar-d)*0.2)]', SEAM)}
          >
            {avatar}
          </span>
        ))}
        {hidden > 0 && (
          <span
            className="relative inline-flex h-(--avatar-d) min-w-(--avatar-d) shrink-0 items-center justify-center rounded-full bg-(--control-fill-hover) px-1 font-(family-name:--label-font) font-medium tabular-nums text-(--ink) not-first:-ms-[calc(var(--avatar-d)*0.2)]"
          >
            {/* Left to right always, or the sign jumps to the far side in Arabic. */}
            <span aria-hidden="true" dir="ltr">
              +{hidden}
            </span>
            <span className="sr-only">{overflowLabel(hidden)}</span>
          </span>
        )}
      </div>
    </AvatarGroupSizeContext>
  )
}

export default AvatarGroup
