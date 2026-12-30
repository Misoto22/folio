import { Breadcrumb, type Crumb } from '@misoto22/folio'
import type { ReactNode } from 'react'

export interface PageIntroProps {
  eyebrow?: string
  title: string
  summary?: string
  crumbs?: Crumb[]
  /** What a reader does with this page: a copy button, the way to its source. */
  actions?: ReactNode
  children?: ReactNode
}

/**
 * Every page's masthead: the trail, the title, the one-line summary, and
 * whatever facts the page wants pinned under it.
 *
 * One component rather than a heading written per route, so `<h1>` appears
 * exactly once per page and always at the same step. The words stand alone: a
 * tinted tile beside the title was the largest coloured thing on every page and
 * said nothing the title did not.
 */
export function PageIntro({ eyebrow, title, summary, crumbs, actions, children }: PageIntroProps) {
  return (
    <header className="folio-intro flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {crumbs && <Breadcrumb items={crumbs} />}
        {!crumbs && eyebrow && <p className="m-0 eyebrow text-(--ink-3-aa)">{eyebrow}</p>}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h1 className="m-0 font-heading text-title font-(--heading-weight) tracking-tight text-balance text-(--ink)">{title}</h1>
          {actions}
        </div>
      </div>
      {summary && <p className="m-0 max-w-(--w-reading) text-lede text-pretty text-(--ink-3-aa)">{summary}</p>}
      {children}
    </header>
  )
}

/**
 * A section heading inside a page, one step below the title.
 */
export function SectionHeading({
  id,
  isLoud = false,
  children,
}: {
  id: string
  /** The home page's size, where a heading has to carry the section alone. */
  isLoud?: boolean
  children: ReactNode
}) {
  return (
    <h2
      id={id}
      data-reveal=""
      // Joined by hand: tailwind-merge reads `text-section` as a colour and
      // drops it beside `text-(--ink)`.
      className={`m-0 scroll-mt-(--scroll-offset) font-heading text-(--ink) ${
        isLoud ? 'folio-loud font-semibold text-balance' : 'text-section font-(--heading-weight) tracking-tight'
      }`}
    >
      {children}
    </h2>
  )
}
