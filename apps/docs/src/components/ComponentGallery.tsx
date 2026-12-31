'use client'

import { Card, EmptyState, SearchField, Button } from '@misoto22/folio'
import Link from 'next/link'
import { useDeferredValue, useState, type CSSProperties, type ReactNode } from 'react'
import { GROUP_ICON } from '@/content/icons'
import { GROUP_LINE, GROUP_SCENE } from '@/content/scenes'
import { hasSpecimen } from '@/content/specimens'
import type { ComponentGroup } from '@/content/registry'
import { fill } from '@/i18n/messages'
import { useLocale, useMessages } from '@/i18n/useLocale'
import { LazyComponentThumb, LazySpecimen } from './LazyThumbs'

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
 * How a group's tiles are laid out: rows of three and rows of two, never a hole.
 *
 * Returned as each tile's share of six columns. A row of two gives its first
 * tile two thirds, then the next one its second, so the wide pictures walk from
 * side to side down the page.
 */
export function spansFor(count: number): number[] {
  if (count === 1) return [6]
  // Two-tile rows first in number, so that the rest divides by three.
  let pairs = [0, 2, 1][count % 3]!
  if (count - 2 * pairs < 0) pairs = count / 2
  while ((count - 2 * (pairs + 3)) / 3 >= pairs) pairs += 3
  let triples = (count - 2 * pairs) / 3
  const spans: number[] = []
  for (let row = 0; pairs + triples > 0; row += 1) {
    if (pairs > 0 && (row % 2 === 0 || triples === 0)) {
      spans.push(...(spans.filter((span) => span === 4).length % 2 ? [2, 4] : [4, 2]))
      pairs -= 1
    } else {
      spans.push(2, 2, 2)
      triples -= 1
    }
  }
  return spans
}

/**
 * The catalogue: a filter and the groups in the masthead, then a chapter to a
 * group, opening on its own corner of the table with its components standing
 * along the edge of the picture.
 *
 * Every tile is in the exported HTML, so the page is a complete index before
 * any script runs and the filter only ever takes away.
 */
export function ComponentGallery({ intro, sections }: { intro: ReactNode; sections: GallerySection[] }) {
  const t = useMessages()
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const needle = useDeferredValue(query.trim().toLowerCase())
  const shown = sections
    .map((section) => ({ ...section, entries: section.entries.filter((entry) => matches(entry, needle)) }))
    .filter((section) => section.entries.length > 0)
  const count = shown.reduce((sum, section) => sum + section.entries.length, 0)

  return (
    <div className="flex flex-col gap-24 sm:gap-32">
      <div className="folio-over-light folio-on-light flex flex-col gap-8 pb-4 sm:pb-12">
        {intro}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SearchField
            aria-label={t.gallery.filter}
            placeholder={t.gallery.filter}
            value={query}
            onValueChange={setQuery}
            clearLabel={t.gallery.clear}
            className="w-full sm:max-w-sm"
          />
          <p aria-live="polite" className="m-0 text-meta text-(--ink-2)">
            {fill(t.gallery.shown, { count })}
          </p>
        </div>
        {/* The catalogue's map: a reader after "the thing that shows a date"
            scans eleven glyphs, not 133 tiles. */}
        <nav data-scroll-x aria-label={t.gallery.groups} className="flex gap-2 max-sm:-mx-(--frame-pad) max-sm:overflow-x-auto max-sm:px-(--frame-pad) max-sm:[scrollbar-width:none] sm:max-w-3xl sm:flex-wrap">
          {shown.map((section) => {
            const Icon = GROUP_ICON[section.group]
            return (
              <a
                key={section.group}
                href={`#${section.group.toLowerCase()}`}
                className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-(--radius-pill) border border-(--quiet-edge) bg-(--quiet-fill) px-3.5 text-sm text-(--ink) no-underline pressable hover:bg-(--quiet-fill-hover) pointer-coarse:min-h-11"
              >
                <Icon size={15} aria-hidden />
                {section.label}
                <span className="text-(--ink-2) tabular-nums">{section.entries.length}</span>
              </a>
            )
          })}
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

      {shown.map((section) => {
        const scene = GROUP_SCENE[section.group]
        const spans = spansFor(section.entries.length)
        return (
          <section key={section.group} className="folio-lazy" style={{ '--hue': scene.hue } as CSSProperties}>
            <header className="folio-chapter">
              <img src={`/scenes/${scene.name}.webp`} alt="" width={2000} height={1000} loading="lazy" className="folio-chapter-scene" />
              <div className="folio-over-light folio-on-light relative flex flex-col gap-2">
                <h2
                  id={section.group.toLowerCase()}
                  className="folio-loud m-0 scroll-mt-(--scroll-offset) font-heading font-semibold text-(--ink)"
                >
                  {section.label}
                </h2>
                <p className="m-0 text-lede text-(--ink-2)">{GROUP_LINE[locale][section.group]}</p>
              </div>
            </header>
            <div className="folio-tiles">
              {section.entries.map((entry, index) => (
                <ComponentCard key={entry.slug} entry={entry} span={spans[index]} />
              ))}
            </div>
          </section>
        )
      })}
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
export function ComponentCard({ entry, span = 2 }: { entry: GalleryEntry; span?: number }) {
  const [name, local] = entry.name.split(' - ')
  return (
    <Card data-reveal="" data-sheen="" data-span={span} interactive className="folio-tile group">
      {/* The picture leans in a hair while the card is pointed at. The band
          clips, so nothing around it moves. */}
      <div className="folio-tile-picture">
        <div className="h-full transition-transform duration-(--duration-settle) ease-(--spring) group-hover:scale-[1.03] motion-reduce:transform-none">
          {hasSpecimen(entry.slug) ? (
            <LazySpecimen slug={entry.slug} width={600} className="h-full bg-transparent" />
          ) : (
            entry.exampleKey && <LazyComponentThumb exampleKey={entry.exampleKey} />
          )}
        </div>
      </div>
      <div className="flex flex-col gap-0.5 p-3 sm:px-5 sm:py-4">
        <h3 className="m-0 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold break-words text-(--ink) sm:text-body">
          <Link href={entry.href} className="after:absolute after:inset-0 after:z-1 after:content-['']">
            {name}
            {local && <span className="sr-only"> - {local}</span>}
          </Link>
          {local && <span aria-hidden className="text-meta font-normal text-(--ink-3-aa)">{local}</span>}
        </h3>
        <p className="m-0 line-clamp-1 text-meta text-(--ink-3-aa) max-sm:hidden">{entry.summary}</p>
      </div>
    </Card>
  )
}
