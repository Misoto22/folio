'use client'

import { Select, SelectItem, SidebarItem, cn } from '@misoto22/folio'
import type { RemixiconComponentType } from '@remixicon/react'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { groupedComponents, type ComponentGroup } from '@/content/registry'
import { foundationsInGroup } from '@/content/foundations'
import { TEMPLATES } from '@/content/templates'
import { sectionFor } from '@/content/sections'
import { ThemeRail } from './ThemeRail'
import { FOUNDATION_ICON, PAGE_ICON, TEMPLATE_ICON } from '@/content/icons'
import { componentName, foundationCopy, groupName, templateCopy } from '@/i18n/content'
import { localePath } from '@/i18n/locales'
import { useLocale, useMessages } from '@/i18n/useLocale'

/**
 * The current section's index, and only the current section's.
 *
 * It used to carry every page the site has, in one column: six "start" rows, the
 * four foundations, and seven collapsed component groups. That answered "what
 * is in this site" only for a reader willing to read all of it, and it put the
 * templates and the themes among the six rows at the top where nobody looked.
 * The masthead now names the four sections; this narrows to whichever one is
 * open, so the column has one job instead of four.
 *
 * It used to carry its own search field too. That was a second search box beside
 * ⌘K answering the same question with less reach, and two of them meant neither
 * was obviously the one to use — so the field is gone and everything it could
 * match moved into the palette (see `content/haystack.ts`).
 */
export function Sidebar() {
  const pathname = usePathname()
  const locale = useLocale()
  const t = useMessages()
  const section = sectionFor(pathname)

  // One page, so there is nothing to INDEX — but plenty to do. The rail is the
  // switch itself rather than a list of links to one destination.
  if (section === 'themes') {
    return (
      <Column>
        <ThemeRail />
      </Column>
    )
  }

  if (section === 'components') return <ComponentRail pathname={pathname} />

  if (section === 'templates') {
    return (
      <Column>
        <Section title={t.nav.templates}>
          {TEMPLATES.map((template) => (
            <Row
              key={template.slug}
              href={localePath(locale, `/templates/${template.slug}/`)}
              pathname={pathname}
              icon={TEMPLATE_ICON[template.slug]}
            >
              {templateCopy(locale, template.slug).name ?? template.name}
            </Row>
          ))}
        </Section>
      </Column>
    )
  }

  // Built as data rather than written as JSX, so the group can be counted and
  // can know whether the page being read is inside it — the two things every
  // other rail's groups already do, and the whole of what made this one look
  // like a different component.
  //
  // "Getting started" and "Working with AI" live at /foundations/… like every
  // other page in this file: they are foundations entries carrying prose
  // instead of a token category. They belong in Guide rather than under
  // Foundations, because a reader looking for the install command is not
  // looking for a scale.
  const guide = [
    { href: localePath(locale, '/'), label: t.nav.overview, icon: PAGE_ICON.overview },
    ...foundationsInGroup('guide').map((page) => ({
      href: localePath(locale, `/foundations/${page.slug}/`),
      label: foundationCopy(locale, page.slug).title ?? page.title,
      icon: FOUNDATION_ICON[page.slug],
    })),
    { href: localePath(locale, '/principles/'), label: t.nav.principles, icon: PAGE_ICON.principles },
    { href: localePath(locale, '/changelog/'), label: t.nav.changelog, icon: PAGE_ICON.changelog },
  ]
  const foundations = foundationsInGroup('foundations').map((page) => ({
    href: localePath(locale, `/foundations/${page.slug}/`),
    label: foundationCopy(locale, page.slug).title ?? page.title,
    icon: FOUNDATION_ICON[page.slug],
  }))

  return (
    <Column>
      {[
        { title: t.nav.guide, rows: guide },
        { title: t.nav.foundations, rows: foundations },
      ].map((group) => (
        <Section
          key={group.title}
          title={group.title}
        >
          {group.rows.map((row) => (
            <Row key={row.href} href={row.href} pathname={pathname} icon={row.icon}>
              {row.label}
            </Row>
          ))}
        </Section>
      ))}
    </Column>
  )
}

/**
 * The rail's scroller. Its rows are pulled out by their own padding, so their
 * words stand under the brand and their highlight reaches past it.
 */
function Column({ children, className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-3 pt-4 pb-10 scroll-slim lg:scroll-fade lg:px-2 lg:pt-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * Every component, under a menu of its groups.
 *
 * The list is 133 names long, and every group stays unrolled: folded, a reader
 * opened eleven chevrons to find a name. The menu is what makes the length
 * cheap. It says which group the list is showing, and jumps to any other.
 */
function ComponentRail({ pathname }: { pathname: string }) {
  const locale = useLocale()
  const t = useMessages()
  const groups = groupedComponents()
  const open = groups.find((group) => group.entries.some((entry) => pathname.includes(`/components/${entry.slug}/`)))
  const list = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<ComponentGroup>(open?.group ?? groups[0]!.group)

  const headingOf = (group: ComponentGroup) =>
    list.current?.querySelector<HTMLElement>(`[data-rail-group="${group}"]`)

  // The open page's row, brought into view when the page is opened from
  // somewhere other than the rail.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!row || !list.current) return
    const [box, frame] = [row.getBoundingClientRect(), list.current.getBoundingClientRect()]
    if (box.top >= frame.top + 40 && box.bottom <= frame.bottom - 40) return
    // From the top of its group when the row fits below it, so the menu above
    // names the group being read.
    const start = row.closest('[data-rail-group]')?.getBoundingClientRect().top ?? box.top
    const isRowInView = box.bottom - start < frame.height - 80
    list.current.scrollTop += isRowInView ? start - frame.top - 12 : box.top - frame.top - frame.height / 3
  }, [pathname])

  const follow = () => {
    const { scrollTop, clientHeight, scrollHeight } = list.current!
    // The last groups are too short to ever reach the top.
    if (scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2) return setShown(groups.at(-1)!.group)
    const top = list.current!.getBoundingClientRect().top + 48
    const passed = groups.filter((group) => (headingOf(group.group)?.getBoundingClientRect().top ?? Infinity) <= top)
    setShown((passed.at(-1) ?? groups[0]!).group)
  }

  const jump = (group: ComponentGroup) => {
    const heading = headingOf(group)
    if (!heading || !list.current) return
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.current.scrollTo({
      top: list.current.scrollTop + heading.getBoundingClientRect().top - list.current.getBoundingClientRect().top - 12,
      behavior: isStill ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-3 pt-4 pb-3 lg:pt-3">
        <Select label={t.gallery.groups} value={shown} onValueChange={(next) => jump(next as ComponentGroup)}>
          {groups.map(({ group, entries }) => (
            <SelectItem key={group} value={group}>
              {`${groupName(locale, group)} (${entries.length})`}
            </SelectItem>
          ))}
        </Select>
      </div>
      <div
        ref={list}
        onScroll={follow}
        className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-3 pt-3 pb-10 scroll-slim lg:scroll-fade lg:px-2"
      >
        {groups.map((group) => (
          <Section key={group.group} railGroup={group.group} title={groupName(locale, group.group)}>
            {group.entries.map((entry) => {
              // The export's name leads and the Chinese name follows it, on one
              // line: set as one string, every third row wrapped.
              const local = componentName(locale, entry.slug, entry.name).slice(entry.name.length).replace(/^ - /, '')
              return (
                <Row key={entry.slug} href={localePath(locale, `/components/${entry.slug}/`)} pathname={pathname}>
                  <span className="shrink-0">{entry.name}</span>
                  {local && <span className="ms-auto shrink-0 text-micro text-(--ink-3-aa)">{local}</span>}
                </Row>
              )
            })}
          </Section>
        ))}
      </div>
    </div>
  )
}

/** A group in the rail: its name and its rows, always open. */
function Section({
  title,
  railGroup,
  children,
}: {
  title: string
  /** What the menu over the list looks the heading up by. */
  railGroup?: ComponentGroup
  children: ReactNode
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} data-rail-group={railGroup} className="flex flex-col gap-px">
      <p id={id} className="m-0 px-2.5 pb-1.5 text-meta font-semibold text-(--ink)">
        {title}
      </p>
      {children}
    </div>
  )
}

function Row({
  href,
  pathname,
  icon: Icon,
  children,
}: {
  href: string
  pathname: string
  /** Drawn where a row is a place of its own. The components stay names: 133 glyphs tell nobody apart. */
  icon?: RemixiconComponentType
  children: ReactNode
}) {
  // Exact match: `/components/` must not light up while `/components/button/`
  // is open, or two rows claim to be the current page at once.
  const active = pathname === href
  return (
    // The component's own 14px, not a bump to 15. The rail was carrying one
    // size for its rows and another for its headings, which is two type scales
    // in a 16rem column — and the argument for 15 was against `font-light` at
    // 14, which this has never used.
    <SidebarItem asChild href={href} active={active}>
      <Link href={href}>
        {Icon && <Icon size={16} aria-hidden className="shrink-0 text-(--ink-3-aa)" />}
        {children}
      </Link>
    </SidebarItem>
  )
}
