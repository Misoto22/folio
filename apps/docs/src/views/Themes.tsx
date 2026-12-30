import { ThemeGallery } from '@/components/ThemeGallery'
import type { Locale } from '@/i18n/locales'

export function Themes({ locale }: { locale: Locale }) {
  return (
    <div className="w-full">
      <ThemeGallery locale={locale} />
    </div>
  )
}
