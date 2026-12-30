import { ComponentGallery } from '@/components/ComponentGallery'
import { PageIntro } from '@/components/PageIntro'
import { COMPONENTS, groupedComponents } from '@/content/registry'
import { groupName, PAGE_ZH } from '@/i18n/content'
import type { Locale } from '@/i18n/locales'
import { fill } from '@/i18n/messages'
import { galleryEntry } from '@/lib/gallery'

export function ComponentsIndex({ locale }: { locale: Locale }) {
  const copy = locale === 'zh' ? PAGE_ZH.components : undefined
  const title = copy?.title ?? 'Components'

  return (
    <div className="w-full">
      <ComponentGallery
        intro={
          <PageIntro
            title={title}
            summary={fill(copy?.summary ?? '{count} React components, grouped by what they do. Press anything: every picture here is running.', { count: COMPONENTS.length })}
          />
        }
        sections={groupedComponents().map((section) => ({
          group: section.group,
          label: groupName(locale, section.group),
          entries: section.entries.map((entry) => galleryEntry(locale, entry)),
        }))}
      />
    </div>
  )
}
