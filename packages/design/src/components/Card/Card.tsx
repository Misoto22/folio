import { Slot } from '@radix-ui/react-slot'
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { SURFACE_CARD, SURFACE_CARD_LIFT, SURFACE_FEATURE } from '../../lib/surface'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `outline` is a hairline box on the raised ground — the default, and correct
   * for a card sitting among other cards. `plate` fills with the one reversed
   * surface and is for a card that IS the point of its band; use at most one
   * per screen. `flat` drops the border entirely, for a card whose grid already
   * draws the rules between cells.
   */
  variant?: 'outline' | 'plate' | 'flat'
  /**
   * Gives the card the look of something you can press: it lifts under the
   * pointer, and the focus ring round the whole box. Put one `CardLink` inside,
   * or use `asChild` with a link, or the look promises a press that never lands.
   */
  interactive?: boolean
  /**
   * Render the child element as the box, keeping these styles: an `<a>` for a
   * card with no other control in it, an `<li>` or `<article>` for one that is a
   * record. A link wrapped round a whole card is read out as one long name and
   * may not hold a button, so prefer `CardLink` once the card has more in it.
   */
  asChild?: boolean
}

const VARIANT = {
  outline: SURFACE_CARD,
  plate:
    `border border-(--feature-surface) ${SURFACE_FEATURE} [--card-title:var(--on-feature)] [--card-text:var(--on-feature)] [--card-meta:var(--on-feature)]`,
  flat: 'border border-transparent bg-transparent',
} as const

/**
 * The card draws the ring for its link, and lifts every other control above the
 * link's stretched area so a button in the footer still takes its own click.
 */
const INTERACTIVE =
  `relative ${SURFACE_CARD_LIFT} has-[[data-card-link]:focus-visible]:outline-(length:--focus-w) has-[[data-card-link]:focus-visible]:outline-solid has-[[data-card-link]:focus-visible]:outline-(--focus) has-[[data-card-link]:focus-visible]:outline-offset-(--focus-off) [:where(&_:is(a,button,input,select,textarea):not([data-card-link]))]:relative [:where(&_:is(a,button,input,select,textarea):not([data-card-link]))]:z-1`

/**
 * A bounded surface.
 *
 * White on the page's grey, with the faintest ring and shadow, both read from
 * the `data-depth` axis. A card that must stand out is a `plate`, which
 * separates by reversal instead.
 *
 * The parts are separated by space, not by rules. A line under the header and
 * another over the footer cut a small card into three boxes of equal weight;
 * a card whose content genuinely needs a divider draws one inside it.
 *
 * It clips to its own corner. A card that rounds and does not clip lays a
 * full-bleed image's square corners over its round ones at all four corners,
 * and the same goes for a filled first child — a defect that is invisible until
 * the first card with an image at the top of it. Pass `overflow-visible` for
 * the rarer card that deliberately overhangs.
 *
 * Compose with the named sub-parts, or drop children straight in when the card
 * has no header or footer to speak of.
 *
 * @example
 * <Card>
 *   <CardHeader><CardTitle>Recent deploys</CardTitle><Badge>12</Badge></CardHeader>
 *   <CardBody>…</CardBody>
 *   <CardFooter>Updated just now</CardFooter>
 * </Card>
 * @example
 * <Card interactive>
 *   <CardMedia><img src={cover} alt="" /></CardMedia>
 *   <CardHeader><CardTitle><CardLink href="/work/atlas">Atlas</CardLink></CardTitle></CardHeader>
 *   <CardBody>…</CardBody>
 * </Card>
 */
export function Card({
  variant = 'outline',
  interactive = false,
  asChild = false,
  className,
  children,
  ...rest
}: CardProps) {
  const Comp = asChild ? Slot : 'div'
  return (
    <Comp
      className={cn(
        // `block` for the slotted anchor, which would otherwise be inline.
        'block [overflow:var(--card-overflow,hidden)] rounded-(--card-radius,var(--radius-lg))',
        VARIANT[variant],
        interactive && INTERACTIVE,
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export interface CardLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
  /** Render the child element instead of an `<a>`: a router's own link, or a `<button>`. */
  asChild?: boolean
}

/**
 * The one link an `interactive` card is about, stretched over the whole box.
 *
 * It goes round the title's words, so a screen reader hears "Atlas, link" and
 * not the card read end to end, while a pointer can land anywhere. Other links
 * and buttons in the card keep working on top of it.
 */
export function CardLink({ asChild = false, className, children, ...rest }: CardLinkProps) {
  const Comp = asChild ? Slot : 'a'
  return (
    <Comp
      data-card-link=""
      className={cn(
        "text-inherit no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none",
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** An `<img>`, a `<video>`, or your framework's image component. */
  children: ReactNode
  /**
   * The shape held open for it, as a CSS ratio. Held before the file arrives,
   * so a grid of cards does not jump as the pictures land.
   */
  ratio?: string
}

/** A picture at the full width of the card, cropped to fill. Goes first, above the header. */
export function CardMedia({ ratio = '16 / 9', className, style, children, ...rest }: CardMediaProps) {
  return (
    <div
      className={cn(
        'overflow-hidden bg-(--control-fill) [&_:is(img,video)]:size-full [&_:is(img,video)]:object-cover',
        className,
      )}
      style={{ aspectRatio: ratio, ...style }}
      {...rest}
    >
      {children}
    </div>
  )
}

/** Header row — title on the left, an action or marker on the right. */
export function CardHeader({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 px-(--card-pad,1.25rem) pt-(--card-pad,1.25rem)',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

/**
 * The card's title, in the editorial serif.
 *
 * An `<h3>` by default, which is right inside a section with its own `<h2>` and
 * wrong nearly everywhere else — pass `as` rather than leaving a page with a
 * heading order that jumps.
 */
export function CardTitle({
  as: Comp = 'h3',
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & { as?: 'h2' | 'h3' | 'h4' }) {
  return (
    <Comp
      // Reads the card's own title colour rather than --ink directly. A plate
      // is a reversed surface, and a hardcoded ink title on it came out at
      // 1.25:1 — invisible, and invisible only on the one variant whose whole
      // job is to be different.
      className={cn(
        'm-0 font-heading text-(length:--card-title-size,var(--fs-item)) [font-weight:var(--heading-weight)] tracking-(--heading-tracking) text-[var(--card-title,var(--ink))]',
        className,
      )}
      {...rest}
    >
      {children}
    </Comp>
  )
}

/**
 * A line under the title, for what the card is rather than what it holds. Put it
 * and the title in one element inside `CardHeader`, whose row sets things side
 * by side.
 */
export function CardDescription({ className, children, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('m-0 mt-1 text-sm leading-snug text-[var(--card-meta,var(--ink-3-aa))]', className)} {...rest}>
      {children}
    </p>
  )
}

/** The content well. */
export function CardBody({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-(--card-pad,1.25rem) not-first:pt-3 text-sm leading-relaxed text-[var(--card-text,var(--ink-2))]', className)} {...rest}>
      {children}
    </div>
  )
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `text` is a line of metadata, set as prose. `row` lays its children side by
   * side with a gap and wraps them, which is what a pair of buttons needs.
   */
  layout?: 'text' | 'row'
}

/** A quiet strip for metadata or secondary actions. */
export function CardFooter({ layout = 'text', className, children, ...rest }: CardFooterProps) {
  return (
    <div
      className={cn(
        'px-(--card-pad,1.25rem) pb-(--card-pad,1.25rem) mono-meta text-[var(--card-meta,var(--ink-3-aa))]',
        layout === 'row' && 'flex flex-wrap items-center gap-3',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export default Card
