import { Fragment } from 'react'
import type { ComponentType, HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { DEV, warn } from '../../lib/warn'
import { CollapsedCrumbs } from '../../lib/collapsed-crumbs'

export interface Crumb {
  label: ReactNode
  /** Omit on the last crumb — the page you are already on is not a link. */
  href?: string
  /** Classes for this crumb's own item: `hidden sm:block` for one a phone can lose, `truncate` for a long last one. */
  className?: string
}

/** What a `linkComponent` is handed: an anchor's essentials. */
export interface CrumbLinkProps {
  href: string
  className?: string
  children: ReactNode
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: Crumb[]
  /** Names this trail when a page has more than one. */
  label?: string
  /** Rendered between crumbs. A slash by default; it is decorative either way. */
  separator?: ReactNode
  /**
   * The most crumbs to show at first. A longer trail keeps its first crumb and
   * its last ones and holds the middle behind a button that opens it in place.
   * Counted as at least 2; every crumb shows when omitted.
   */
  maxItems?: number
  /** Names the button that opens the middle. It prints only an ellipsis. */
  expandLabel?: string
  /** Draws the links: a router's own, so a crumb does not load the page again. */
  linkComponent?: ComponentType<CrumbLinkProps>
}

/**
 * Where you are, as a path.
 *
 * The last crumb is plain text with `aria-current="page"` rather than a link to
 * itself — a self-link is the most common breadcrumb bug, and it makes a screen
 * reader offer a navigation that goes nowhere.
 *
 * Separators live in `<li aria-hidden>` so the trail is read as its items and
 * not as "home slash work slash".
 *
 * A middle crumb with no `href` is a defect that is invisible twice over: it
 * renders as plain text in the same `--ink-3-aa` as the links beside it, and it
 * carries no `aria-current` either — so it reads as the page the reader is on
 * when it is not, and neither the browser nor a review says a word. The console
 * does, in development.
 *
 * @example
 * <Breadcrumb items={[{ label: 'Components', href: '/components' }, { label: 'Button' }]} />
 */
export function Breadcrumb({
  items,
  label = 'Breadcrumb',
  separator = '/',
  maxItems,
  expandLabel = 'Show the full path',
  linkComponent: Link,
  className,
  ...rest
}: BreadcrumbProps) {
  if (DEV) warnUnlinked(items)

  const kept = maxItems === undefined ? items.length : Math.max(2, Math.floor(maxItems))
  const heldBack = Math.max(0, items.length - kept)

  const divider = (
    <li aria-hidden="true" className="select-none text-(--crumb-divider,var(--ink-3))">
      {separator}
    </li>
  )

  const LinkOrAnchor = Link ?? 'a'

  const crumb = (item: Crumb, index: number) => {
    const last = index === items.length - 1
    const collapsed = index > 0 && index <= heldBack
    return (
      <Fragment key={index}>
        <li className={cn('min-w-0', item.className)} data-collapsed-crumb={collapsed ? '' : undefined}>
          {item.href && !last ? (
            <LinkOrAnchor
              href={item.href}
              className="text-(--ink-3-aa) underline decoration-transparent underline-offset-4 transition-colors duration-(--duration-fast) hover:text-(--crumb-ink-hover,var(--ink)) hover:decoration-(--crumb-rule,var(--rule-2))"
            >
              {item.label}
            </LinkOrAnchor>
          ) : (
            <span aria-current={last ? 'page' : undefined} className={last ? 'text-(--crumb-ink-here,var(--ink))' : undefined}>
              {item.label}
            </span>
          )}
        </li>
        {!last && divider}
      </Fragment>
    )
  }

  return (
    <nav aria-label={label} className={cn('font-(family-name:--label-font) text-(length:--crumb-text,13px) leading-(--crumb-lh,inherit) [font-weight:var(--crumb-weight,inherit)] text-(--ink-3-aa)', className)} {...rest}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-(--crumb-gap,0.5rem) p-0">
        {heldBack === 0 ? (
          items.map(crumb)
        ) : (
          <>
            {crumb(items[0]!, 0)}
            {/* Keyed by the trail, so moving to another page folds it again. */}
            <CollapsedCrumbs
              key={items.map((item) => item.href).join('|')}
              label={expandLabel}
              divider={divider}
            >
              {items.slice(1, heldBack + 1).map((item, index) => crumb(item, index + 1))}
            </CollapsedCrumbs>
            {items.slice(heldBack + 1).map((item, index) => crumb(item, index + heldBack + 1))}
          </>
        )}
      </ol>
    </nav>
  )
}

/**
 * Dev only: every crumb but the last owes the reader a destination.
 *
 * The label is a ReactNode, so a crumb whose label is not a string is named by
 * its position instead — the message has to identify the crumb well enough to
 * repair the call without opening anything.
 */
function warnUnlinked(items: Crumb[]): void {
  items.forEach((item, index) => {
    if (item.href || index === items.length - 1) return
    const named = typeof item.label === 'string' ? `"${item.label}"` : `at ${index}`

    warn({
      code: 'BREADCRUMB_CRUMB_NOT_LINKED',
      problem: `The crumb ${named} has no href, so it renders as plain text in the same colour as the links beside it and takes no aria-current. It reads as the current page, and it is not.`,
      field: `items[${index}]`,
      fix: 'Give every crumb but the last an href, or drop the crumb if there is nothing to link to.',
      component: 'Breadcrumb',
    })
  })
}

export default Breadcrumb
