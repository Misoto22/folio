import { PageIntro } from '@/components/PageIntro'
import { ThemeGallery } from '@/components/ThemeGallery'
import type { Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'

export function Themes({ locale }: { locale: Locale }) {
  const t = getMessages(locale)

  return (
    <div className="flex w-full flex-col gap-10">
      <PageIntro title={t.themes.title} summary={t.themes.lead} />
      <ThemeGallery locale={locale} />
    </div>
  )
}
