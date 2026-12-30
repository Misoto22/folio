'use client'

import { PAGE_ZH, templateCopy } from '@/i18n/content'
import { localePath, type Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'
import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import Link from 'next/link'
import { useState } from 'react'
import { LazyTemplateThumb } from '@/components/LazyThumbs'
import { PageIntro } from '@/components/PageIntro'
import { TemplateWall } from '@/components/TemplateWall'
import { TEMPLATES, TEMPLATE_CATEGORIES } from '@/content/templates'

/** The strip's "no filter" value. Not a category, so it cannot collide with one. */
const ALL = '__all__'

/** One screen across the page, then two beside each other, and again. */
const LEAD_EVERY = 3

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
    <div className="w-full">
      {/* The wall is beside the light's own words, not among them: its screens
          are pages with ink of their own. */}
      <div className="relative isolate">
        <TemplateWall />
        <div className="folio-over-light folio-on-light flex flex-col pb-10">
          <PageIntro
            title={copy?.title ?? t.nav.templates}
            summary={
              copy?.summary ??
              'Whole screens, put together from the package and nothing else. Open one, change its width, take its source.'
            }
          />
          <ToggleGroup
            type="single"
            value={category}
            onValueChange={(next) => setCategory(next || ALL)}
            aria-label={t.nav.sections}
            className="folio-strip max-w-full flex-wrap self-start"
          >
            <ToggleGroupItem value={ALL}>{t.nav.allTemplates}</ToggleGroupItem>
            {groups.map((name) => (
              <ToggleGroupItem key={name} value={name}>
                {t.templateGroups[name]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <div className="folio-screens">
        {shown.map((template, index) => {
          const zh = templateCopy(locale, template.slug)
          return (
            // The card is not the link: it holds a live screen, and that screen
            // holds anchors of its own.
            <article key={template.slug} data-reveal="" data-lead={index % LEAD_EVERY === 0 || undefined} className="folio-screen group">
              <div className="folio-screen-picture">
                <LazyTemplateThumb templateId={template.id} className="bg-transparent" />
              </div>
              <div className="flex flex-col gap-2 pt-5 sm:px-2">
                <p className="m-0 flex items-center gap-3 text-meta text-(--ink-3-aa)">
                  <span>{t.templateGroups[template.category]}</span>
                  <span>
                    {template.uses.length} {t.section.components.toLowerCase()}
                  </span>
                </p>
                {/* h2: these sit directly under the page title, with no section
                    heading between. */}
                <h2 className="folio-screen-name m-0 font-heading font-semibold text-(--ink)">
                  <Link href={localePath(locale, `/templates/${template.slug}/`)} className="after:absolute after:inset-0 after:z-1 after:content-['']">
                    {zh.name ?? template.name}
                  </Link>
                </h2>
                <p className="m-0 max-w-(--w-reading) text-body text-pretty text-(--ink-2)">{zh.summary ?? template.summary}</p>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
