'use client'

import { PAGE_ZH, templateCopy } from '@/i18n/content'
import { localePath, type Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'
import { Badge, Card, ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import Link from 'next/link'
import { useState } from 'react'
import { LazyTemplateThumb } from '@/components/LazyThumbs'
import { PageIntro } from '@/components/PageIntro'
import { SECTION_ICON } from '@/content/icons'
import { TEMPLATES, TEMPLATE_CATEGORIES } from '@/content/templates'

/** The strip's "no filter" value. Not a category, so it cannot collide with one. */
const ALL = '__all__'

/**
 * The template index, filtered by category.
 *
 * The strip is here because of a number: four entries are a list, twelve are a
 * wall. It is a single-value `ToggleGroup` rather than a row of checkboxes,
 * because a template belongs to exactly one category and a multi-select would
 * announce that picking one unpicks the others.
 *
 * Categories are derived from the entries, not written out again here: a group
 * with nothing in it never appears, and a new one appears the moment an entry
 * claims it. The client boundary buys the filter and nothing else — every card
 * is still in the exported HTML, so the page is whole before any script runs.
 */
export function TemplatesIndex({ locale }: { locale: Locale }) {
  const t = getMessages(locale)
  const copy = locale === 'zh' ? PAGE_ZH.templates : undefined
  const [category, setCategory] = useState<string>(ALL)

  const groups = TEMPLATE_CATEGORIES.filter((name) =>
    TEMPLATES.some((template) => template.category === name),
  )
  const shown =
    category === ALL ? TEMPLATES : TEMPLATES.filter((template) => template.category === category)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <PageIntro
        title={copy?.title ?? t.nav.templates}
        summary={
          copy?.summary ??
          'A gallery answers what a Table looks like. These answer the question after it — which components a real screen needs together, and how they space against each other once there are twelve of them rather than one.'
        }
        icon={SECTION_ICON.templates}
      />

      <div className="flex flex-col gap-4">
        <ToggleGroup
          type="single"
          value={category}
          onValueChange={(next) => setCategory(next || ALL)}
          aria-label={t.nav.sections}
          className="flex-wrap"
        >
          <ToggleGroupItem value={ALL}>
            {t.nav.allTemplates}
          </ToggleGroupItem>
          {groups.map((name) => (
            <ToggleGroupItem key={name} value={name}>
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((template) => (
            // The card is not the link: it holds a live screen, and that screen
            // holds anchors of its own.
            <Card
              key={template.slug}
              data-reveal="" data-sheen=""
              className="group relative flex h-full flex-col transition-colors duration-(--duration-fast) hover:border-(--ink)"
            >
              <div className="overflow-hidden border-b border-(--rule)">
                <div className="transition-transform duration-(--duration-slow) ease-(--ease-out-expo) group-hover:scale-[1.02] motion-reduce:transform-none">
                  <LazyTemplateThumb templateId={template.id} />
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  {/* h2: these sit directly under the page title, with no section
                      heading between. */}
                  <h2 className="m-0 text-body font-medium text-(--ink)">
                    <Link
                      href={localePath(locale, `/templates/${template.slug}/`)}
                      className="after:absolute after:inset-0 after:z-1 after:content-['']"
                    >
                      {templateCopy(locale, template.slug).name ?? template.name}
                    </Link>
                  </h2>
                  <Badge tone="outline">
                    {template.uses.length} {t.section.components.toLowerCase()}
                  </Badge>
                </div>
                <p className="m-0 text-meta text-(--ink-3-aa)">
                  {templateCopy(locale, template.slug).summary ?? template.summary}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
