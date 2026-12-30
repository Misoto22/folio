'use client'

import { Badge, Card, EmptyState, SearchField, Button } from '@misoto22/folio'
import Link from 'next/link'
import { useDeferredValue, useState } from 'react'
import { GROUP_ICON } from '@/content/icons'
import type { ComponentGroup } from '@/content/registry'
import { fill } from '@/i18n/messages'
import { useMessages } from '@/i18n/useLocale'
import { IconTile } from './IconTile'
import { LazyComponentThumb } from './LazyThumbs'
import { SectionHeading } from './PageIntro'

export interface GalleryEntry {
  slug: string
  /** The name on the card, in the page's language. */
  name: string
  /** The export's own name, so `dialog` finds it on a Chinese page too. */
  exportName: string
  summary: string
  href: string
  exampleKey?: string
}

export interface GallerySection {
  group: ComponentGroup
  label: string
  entries: GalleryEntry[]
}

const matches = (entry: GalleryEntry, query: string) =>
  `${entry.name} ${entry.exportName} ${entry.summary}`.toLowerCase().includes(query)

/**
 * The catalogue: a filter and a row of groups that stay in reach, over every
 * component drawn live.
 *
 * Every card is in the exported HTML, so the page is a complete index before
 * any script runs and the filter only ever takes away.
 */
export function ComponentGallery({ sections }: { sections: GallerySection[] }) {
  const t = useMessages()
  const [query, setQuery] = useState('')
  const needle = useDeferredValue(query.trim().toLowerCase())
  const shown = sections
    .map((section) => ({ ...section, entries: section.entries.filter((entry) => matches(entry, needle)) }))
    .filter((section) => section.entries.length > 0)
  const count = shown.reduce((sum, section) => sum + section.entries.length, 0)

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SearchField
            aria-label={t.gallery.filter}
            placeholder={t.gallery.filter}
            value={query}
            onValueChange={setQuery}
            clearLabel={t.gallery.clear}
            className="w-full sm:max-w-sm"
          />
          <p aria-live="polite" className="m-0 text-meta text-(--ink-3-aa) tabular-nums">
            {fill(t.gallery.shown, { count })}
          </p>
        </div>
        {/* The catalogue's map: a reader after "the thing that shows a date"
            scans eleven glyphs, not 133 cards. */}
        <nav aria-label={t.gallery.groups} className="flex flex-wrap gap-2">
          {shown.map((section) => (
            <a
              key={section.group}
              href={`#${section.group.toLowerCase()}`}
              className="inline-flex min-h-9 items-center gap-2 rounded-(--radius-pill) border border-(--rule-2) py-1 ps-1.5 pe-3 text-meta text-(--ink) no-underline transition-colors duration-(--duration-fast) hover:border-(--ink) hover:bg-(--paper-2) pointer-coarse:min-h-11"
            >
              <IconTile icon={GROUP_ICON[section.group]} size="sm" className="rounded-(--radius-pill)" />
              {section.label}
              <span className="text-(--ink-3-aa) tabular-nums">{section.entries.length}</span>
            </a>
          ))}
        </nav>
      </div>

      {shown.length === 0 && (
        <EmptyState
          title={fill(t.gallery.empty, { query })}
          action={
            <Button variant="secondary" onClick={() => setQuery('')}>
              {t.gallery.clear}
            </Button>
          }
        />
      )}

      {shown.map((section) => (
        <section key={section.group} className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <IconTile icon={GROUP_ICON[section.group]} />
            <SectionHeading id={section.group.toLowerCase()}>{section.label}</SectionHeading>
            <Badge tone="outline">{section.entries.length}</Badge>
            <span aria-hidden className="h-px flex-1 bg-(--rule-2)" />
          </div>
          {/* Two to a row on a phone, picture and name only. One full card per
              row made the catalogue fifty-seven screens long there. */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {section.entries.map((entry) => (
              <ComponentCard key={entry.slug} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/**
 * One component: drawn, named, and one click target.
 *
 * The card is NOT the link. It holds a live example, and an example is allowed
 * to contain an anchor, which inside a wrapping `<a>` is invalid HTML and a
 * hydration error. The name carries the link and stretches over the card.
 */
export function ComponentCard({ entry }: { entry: GalleryEntry }) {
  return (
    <Card
      data-reveal=""
      className="group relative flex h-full flex-col transition-colors duration-(--duration-fast) hover:border-(--ink)"
    >
      {entry.exampleKey && (
        // The picture leans in a hair while the card is pointed at. The band
        // clips, so nothing around it moves.
        <div className="overflow-hidden border-b border-(--rule) max-sm:[--thumb-h:--spacing(32)]">
          <div className="transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.03] motion-reduce:transform-none">
            <LazyComponentThumb exampleKey={entry.exampleKey} />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3 sm:px-5 sm:py-4">
        <h3 className="m-0 text-sm font-medium break-words text-(--ink) sm:text-body">
          <Link href={entry.href} className="after:absolute after:inset-0 after:z-1 after:content-['']">
            {entry.name}
          </Link>
        </h3>
        <p className="m-0 line-clamp-2 text-meta text-(--ink-3-aa) max-sm:hidden">{entry.summary}</p>
      </div>
    </Card>
  )
}
