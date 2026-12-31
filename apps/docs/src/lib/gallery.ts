import type { GalleryEntry } from '@/components/ComponentGallery'
import type { ComponentEntry } from '@/content/registry'
import { componentCopy, componentName } from '@/i18n/content'
import { localePath, type Locale } from '@/i18n/locales'
import { componentExamples } from './docs'

/**
 * A catalogue entry as a card shows it, in the page's language.
 *
 * Resolved on the server: the examples and the Chinese copy are megabytes of
 * generated data, and a card needs five strings of it.
 */
export function galleryEntry(locale: Locale, entry: ComponentEntry): GalleryEntry {
  const example = componentExamples(entry.dir)[0]
  return {
    slug: entry.slug,
    name: componentName(locale, entry.slug, entry.name),
    exportName: entry.name,
    summary: componentCopy(locale, entry.slug).summary ?? entry.summary,
    href: localePath(locale, `/components/${entry.slug}/`),
    exampleKey: example && `${entry.dir}/${example.id}`,
  }
}
