import { ComponentGallery } from '@/components/ComponentGallery'
import { PageIntro } from '@/components/PageIntro'
import { SECTION_ICON } from '@/content/icons'
import { COMPONENTS, groupedComponents } from '@/content/registry'
import { groupName, PAGE_ZH } from '@/i18n/content'
import type { Locale } from '@/i18n/locales'
import { fill } from '@/i18n/messages'
import { galleryEntry } from '@/lib/gallery'

export function ComponentsIndex({ locale }: { locale: Locale }) {
  const copy = locale === 'zh' ? PAGE_ZH.components : undefined
  const title = copy?.title ?? 'Components'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <PageIntro
        title={title}
        summary={
          copy
            ? fill(copy.summary, { count: COMPONENTS.length })
            : `${COMPONENTS.length} primitives, grouped by what they do rather than by what they are made of. Every one is styled against the token layer, so none of them carries a colour of its own.`
        }
        icon={SECTION_ICON.components}
      />
      <ComponentGallery
        sections={groupedComponents().map((section) => ({
          group: section.group,
          label: groupName(locale, section.group),
          entries: section.entries.map((entry) => galleryEntry(locale, entry)),
        }))}
      />
    </div>
  )
}
