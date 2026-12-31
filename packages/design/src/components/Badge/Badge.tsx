import type { HTMLAttributes, ReactNode } from 'react'
import type { IconComponent } from '../../icons'
import { cn } from '../../lib/cn'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'outline'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode
  /**
   * `neutral` is the default and the right answer nearly always. `accent` marks
   * the one that is new, chosen or yours. The three status tones are bound to
   * STATE — a badge that is red because the design wanted a red badge is the
   * thing this scale exists to prevent.
   */
  tone?: BadgeTone
  /**
   * `soft` tints the ground and is right in a row of text. `solid` fills it, for
   * a badge that sits on top of something: a soft tint is translucent, so over
   * a photograph or a button it takes on whatever is under it.
   */
  variant?: 'soft' | 'solid'
  /** `sm` for a count on a corner or in a dense row, `lg` beside a heading. */
  size?: 'sm' | 'md' | 'lg'
  /** Draws a dot in the text's own colour before the words. */
  dot?: boolean
  /** A glyph before the words, sized to them and hidden from assistive tech. */
  icon?: IconComponent
}

const SIZE = {
  sm: 'min-h-4 min-w-4 gap-(--badge-gap,0.25rem) px-(--badge-px-sm,0.375rem) py-0 text-(length:--badge-text-sm,11px) leading-(--badge-lh,inherit)',
  md: 'gap-(--badge-gap,0.375rem) px-(--badge-px,0.625rem) py-(--badge-py,0.25rem) text-xs leading-(--badge-lh,1rem)',
  lg: 'gap-(--badge-gap,0.375rem) px-(--badge-px-lg,0.75rem) py-(--badge-py-lg,0.375rem) text-sm',
} as const

const ICON_SIZE = { sm: 11, md: 12, lg: 14 } as const

const SOLID: Record<BadgeTone, string> = {
  neutral: 'bg-(--action) text-(--action-foreground) border-transparent',
  accent: 'bg-(--accent) text-(--accent-foreground) border-transparent',
  success: 'bg-(--ok) text-(--paper) border-transparent',
  warning: 'bg-(--warn) text-(--paper) border-transparent',
  danger: 'bg-(--danger) text-(--paper) border-transparent',
  outline: 'bg-(--raised) text-(--ink-2) border-(--rule-2)',
}

const TONE: Record<BadgeTone, string> = {
  neutral: 'bg-(--badge-fill,var(--control-fill)) text-(--badge-ink,var(--ink-2)) border-transparent',
  accent: 'bg-(--red-soft) text-(--clay-ink) border-transparent',
  success: 'bg-(--ok-soft) text-(--ok-soft-ink,var(--ok)) border-transparent',
  warning: 'bg-(--warn-soft) text-(--warn-soft-ink,var(--warn)) border-transparent',
  danger: 'bg-(--danger-soft) text-(--danger-soft-ink,var(--danger-ink)) border-transparent',
  outline: 'bg-transparent text-(--ink-2) border-(--rule-2)',
}

/**
 * A count, a state, a small inline marker.
 *
 * Mono and small, so it reads as metadata rather than as content. A badge is
 * not interactive — if it can be clicked or dismissed it is a `Tag` or a
 * button, and giving this one an `onClick` produces a control a keyboard cannot
 * reach.
 *
 * To pin one to the corner of an avatar or an icon button, wrap that element in
 * `BadgeAnchor`.
 *
 * @example
 * <Badge>12</Badge>
 * @example
 * <Badge tone="success">Deployed</Badge>
 */
export function Badge({
  children,
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  dot = false,
  icon: Icon,
  className,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-(--radius-chip) border-(length:--badge-edge-w,1px) font-(family-name:--label-font) font-medium tracking-[calc(0.025em*var(--label-tracking-scale))]',
        SIZE[size],
        variant === 'solid' ? SOLID[tone] : TONE[tone],
        className,
      )}
      {...rest}
    >
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {Icon && <Icon size={ICON_SIZE[size]} aria-hidden className="shrink-0" />}
      {children}
    </span>
  )
}

export type BadgePlacement = 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start'

export interface BadgeAnchorProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The thing the badge is about: an `Avatar`, an icon `Button`. */
  children: ReactNode
  /** What sits on the corner: a `Badge` with `variant="solid"`, or a `StatusDot`. */
  badge: ReactNode
  /**
   * What the badge means, in full: "3 unread messages". A bare number on a
   * corner says nothing, so the badge itself is hidden from assistive tech and
   * this is read in its place.
   *
   * Pass an empty string when the element already says it. A button should: a
   * reader who tabs to it hears the button's own name and nothing beside it.
   */
  label: string
  /** Which corner. Start and end follow the reading direction. */
  placement?: BadgePlacement
  /**
   * The outline of the thing underneath. A circle's edge falls short of its
   * box's corner, so the badge moves in to meet it.
   */
  shape?: 'square' | 'circle'
}

/** The half-turn of each corner, and how far in a circle pulls it. */
const PLACEMENT: Record<BadgePlacement, { square: string; circle: string }> = {
  'top-end': {
    square: 'top-0 end-0 -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
    circle: 'top-[14.6%] end-[14.6%] -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
  },
  'top-start': {
    square: 'top-0 start-0 -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2',
    circle: 'top-[14.6%] start-[14.6%] -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2',
  },
  'bottom-end': {
    square: 'bottom-0 end-0 translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
    circle: 'bottom-[14.6%] end-[14.6%] translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2',
  },
  'bottom-start': {
    square: 'bottom-0 start-0 translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2',
    circle: 'bottom-[14.6%] start-[14.6%] translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2',
  },
}

/**
 * Pins a badge to the corner of another element: unread on a bell, online on an
 * avatar.
 *
 * The badge takes no clicks, so the whole of a button underneath stays a
 * target. The hairline of paper around it is what keeps a dark count apart from
 * a dark photograph.
 *
 * @example
 * <BadgeAnchor label="Online" shape="circle" placement="bottom-end" badge={<StatusDot pulse={false} />}>
 *   <Avatar alt="Henry Chen" fallback="HC" />
 * </BadgeAnchor>
 * @example
 * <BadgeAnchor label="" badge={<Badge size="sm" variant="solid">3</Badge>}>
 *   <Button iconOnly aria-label="Inbox, 3 unread"><Inbox size={18} /></Button>
 * </BadgeAnchor>
 */
export function BadgeAnchor({
  children,
  badge,
  label,
  placement = 'top-end',
  shape = 'square',
  className,
  ...rest
}: BadgeAnchorProps) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)} {...rest}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute z-1 inline-flex *:rounded-(--radius-pill) *:ring-2 *:ring-(--paper)',
          PLACEMENT[placement][shape],
        )}
      >
        {badge}
      </span>
      {label.trim() !== '' && <span className="sr-only">{label}</span>}
    </span>
  )
}

export default Badge
