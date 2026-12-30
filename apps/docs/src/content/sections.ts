import { stripLocale } from '@/i18n/locales'

/**
 * The site's four top-level sections.
 *
 * Everything used to hang off one sidebar: six "start" rows, four foundations,
 * and seven collapsed component groups, in a single column, with the templates
 * and the themes sitting as two more rows among the six. That column answered
 * "what is in this site" only for someone willing to read all of it, and it
 * gave a reader arriving on a component page no way to see that templates and
 * themes existed at all.
 *
 * Four sections in the masthead answer it in one line, before anything is
 * scrolled — and the sidebar underneath then has one job rather than four.
 * Docs is the writing, Components is the catalogue, Templates is the screens,
 * Themes is the proof that the token layer does what it claims.
 */
export const SECTIONS = ['docs', 'components', 'templates', 'themes'] as const

export type SectionId = (typeof SECTIONS)[number]

/** Where the tab lands, and which paths belong to it. */
export const SECTION_ROOT: Record<SectionId, string> = {
  docs: '/foundations/getting-started/',
  components: '/components/',
  templates: '/templates/',
  themes: '/themes/',
}

/**
 * Which section a path belongs to.
 *
 * Docs is the fallback rather than a prefix match, because it owns the site
 * root, the principles, the foundations and the changelog — four unrelated
 * prefixes, and a fifth would otherwise light up nothing at all.
 */
export function sectionFor(pathname: string): SectionId {
  const path = stripLocale(pathname)
  if (path.startsWith('/components')) return 'components'
  if (path.startsWith('/templates')) return 'templates'
  if (path.startsWith('/themes')) return 'themes'
  return 'docs'
}

/**
 * Whether a path is the landing page, in either language.
 *
 * It belongs to the docs section, whose links its drawer shows on a phone, but
 * it is nobody's current tab and has no rail beside it on a desktop: the page
 * runs the full width, and the way in is the masthead. `trailingSlash` is on
 * for the export and off in a test, so both forms count.
 */
export function isHomePath(pathname: string): boolean {
  return stripLocale(pathname).replace(/\/$/, '') === ''
}
