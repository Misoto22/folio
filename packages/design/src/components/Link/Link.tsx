import { Slot, Slottable } from '@radix-ui/react-slot'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { LinkArrow } from '../LinkArrow/LinkArrow'

export type LinkUnderline = 'always' | 'hover' | 'none'

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
  /**
   * When the line under the words is drawn.
   *
   * `always` is the default and the only right answer inside a sentence: with no
   * colour in the system, the line is all that says a word can be followed.
   * `hover` is for a place that already reads as a list of links, such as a
   * footer. `none` is for a link whose surroundings draw it.
   */
  underline?: LinkUnderline
  /**
   * `default` is full ink, `muted` a step back for a footer or a caption, and
   * `inherit` takes the colour it is given, which is what a reversed plate or a
   * status panel needs.
   */
  tone?: 'default' | 'muted' | 'inherit'
  /**
   * Adds the mark for a link that leaves the site. It draws and does nothing
   * else: whether the link opens a new tab is `target`.
   */
  external?: boolean
  /**
   * Announced after the words when `target` is `_blank`. A new tab breaks the
   * Back button, and no screen reader mentions it unprompted.
   */
  newTabLabel?: string
  /**
   * Render the child element instead of an `<a>`, keeping the styles, the mark
   * and the announcement. This is how a router's own link gets the look.
   */
  asChild?: boolean
}

const UNDERLINE: Record<LinkUnderline, string> = {
  always: 'underline decoration-(--control-edge) hover:decoration-current',
  hover: 'underline decoration-transparent hover:decoration-current focus-visible:decoration-current',
  none: 'no-underline',
}

const TONE = {
  default: 'text-(--ink)',
  muted: 'text-(--ink-3-aa) hover:text-(--ink)',
  inherit: 'text-inherit',
} as const

/**
 * A link in text.
 *
 * It takes its size, weight and family from the words around it, so the same
 * link is right in a caption and in a heading. Something that looks like a
 * button is a `Button` with an `href`, and a row of a menu is a `NavItem`.
 *
 * The line is drawn in the control edge, not the dividing rule: a theme may
 * quiet a rule to nothing, and here the line is the only sign of a link.
 *
 * `target="_blank"` gets `rel="noreferrer"` unless you pass your own.
 *
 * @example
 * <Link href="/changelog">Read the changelog</Link>
 * @example
 * <Link asChild underline="hover"><RouterLink to="/work">Work</RouterLink></Link>
 */
export function Link({
  children,
  underline = 'always',
  tone = 'default',
  external = false,
  newTabLabel = 'opens in a new tab',
  asChild = false,
  className,
  target,
  rel,
  ...rest
}: LinkProps) {
  const Comp = asChild ? Slot : 'a'
  const opensTab = target === '_blank'

  return (
    <Comp
      target={target}
      rel={rel ?? (opensTab ? 'noreferrer' : undefined)}
      className={cn(
        'rounded-(--radius-mark) underline-offset-4 transition-colors duration-(--duration-fast)',
        UNDERLINE[underline],
        TONE[tone],
        className,
      )}
      {...rest}
    >
      <Slottable>{children}</Slottable>
      {external && <LinkArrow className="text-current" />}
      {opensTab && <span className="sr-only">, {newTabLabel}</span>}
    </Comp>
  )
}

export default Link
