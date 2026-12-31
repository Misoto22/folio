import { PAGE_ZH, templateCopy } from '@/i18n/content'
import { localePath, type Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'
import { notFound } from 'next/navigation'
import { CodeBlock } from '@/components/CodeBlock'
import { ComponentCard } from '@/components/ComponentGallery'
import { Chapter, PageIntro } from '@/components/PageIntro'
import { TemplateFrame } from '@/components/TemplateFrame'
import { COMPONENTS } from '@/content/registry'
import { TEMPLATE_BY_SLUG } from '@/content/templates'
import { templateSource } from '@/lib/docs'
import { galleryEntry } from '@/lib/gallery'

export async function TemplatePage({ locale, slug }: { locale: Locale; slug: string }) {
  const template = TEMPLATE_BY_SLUG.get(slug)
  if (!template) notFound()

  const t = getMessages(locale)
  const zh = templateCopy(locale, template.slug)
  const source = templateSource(template.id, locale)
  const parts = COMPONENTS.filter((entry) => template.uses.includes(entry.name))

  return (
    <div className="flex w-full flex-col gap-24 sm:gap-32">
      <div>
        <PageIntro
          title={zh.name ?? template.name}
          summary={zh.summary ?? template.summary}
          crumbs={[
            { label: t.nav.templates, href: localePath(locale, '/templates/') },
            { label: zh.name ?? template.name },
          ]}
        />
        <TemplateFrame templateId={template.id} name={zh.name ?? template.name} />
        <p className="folio-opening pt-16">{zh.tests ?? template.tests}</p>
      </div>

      <Chapter id="uses" title={t.section.builtFrom}>
        <p className="m-0 max-w-(--w-reading) text-body text-(--ink-2)">
          {locale === 'zh'
            ? PAGE_ZH.templates.builtNote
            : 'Nothing here was styled specially for the template. That is the only arrangement where it stays honest as the system changes — a template with its own CSS stops being a test of the components and becomes a screenshot.'}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {parts.map((entry) => (
            <ComponentCard key={entry.slug} entry={galleryEntry(locale, entry)} />
          ))}
        </div>
      </Chapter>

      {source && (
        <Chapter id="source" title={t.section.source}>
          <CodeBlock {...source} label={`${template.name} source`} />
        </Chapter>
      )}
    </div>
  )
}
