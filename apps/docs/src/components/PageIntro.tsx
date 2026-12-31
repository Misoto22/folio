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
 * Every page's masthead, standing on the light: the trail, the title at the
 * size of a headline, the one-line summary, and whatever the page wants under it.
 *
 * One component rather than a heading written per route, so `<h1>` appears
 * exactly once per page. A name in two languages is set as a name and its
 * translation, not as one long line with a dash in it.
 */
export function PageIntro({ eyebrow, title, summary, crumbs, actions, children }: PageIntroProps) {
  const [name = title, local] = title.split(' - ')
  return (
    <header className="folio-over-light folio-on-light folio-intro">
      {crumbs && <Breadcrumb items={crumbs} />}
      {!crumbs && eyebrow && <p className="m-0 eyebrow text-(--ink-3-aa)">{eyebrow}</p>}
      <h1 className="folio-title m-0 font-heading font-semibold text-balance text-(--ink)">
        {/* A long component name may break between its words, never inside one. */}
        {name.split(/(?<=[a-z])(?=[A-Z])/).flatMap((word, i) => (i ? [<wbr key={i} />, word] : [word]))}
        {local && (
          <>
            <span className="sr-only"> - </span>
            <span className="folio-title-local">{local}</span>
          </>
        )}
      </h1>
      {summary && <p className="m-0 max-w-xl text-lede text-pretty text-(--ink-2)">{summary}</p>}
      {children}
      {actions}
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

/**
 * One section of a page: its name down the start edge, what it holds beside it.
 *
 * The name stays in view while the section is read, so a long table never loses
 * the answer to "what is this".
 */
export function Chapter({ id, title, children }: { id: string; title: ReactNode; children: ReactNode }) {
  return (
    <section className="folio-chapter-grid">
      <h2 id={id} data-reveal="" className="folio-chapter-name m-0 scroll-mt-(--scroll-offset) font-heading font-semibold text-(--ink)">
        {title}
      </h2>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  )
}

/** An example and what it says. The page's first runs the full width, over the light. */
export function Figure({ isLead = false, children }: { isLead?: boolean; children: ReactNode }) {
  return <div className={isLead ? 'folio-figure-lead' : 'folio-chapter-grid'}>{children}</div>
}
