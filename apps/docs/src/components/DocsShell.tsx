'use client'

import {
  Button,
  Kbd,
  Sidebar as SidebarRail,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  useSidebar,
  cn,
} from '@misoto22/folio'
import { RiCloseLine, RiGithubFill, RiMenuFoldLine, RiMenuLine, RiMenuUnfoldLine, RiSearchLine } from '@remixicon/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ThemeMenu } from './ThemeMenu'
import { BrandMark } from './BrandMark'
import { CommandPalette } from './CommandPalette'
import { DocsFooter } from './DocsFooter'
import { HomeLight } from './HomeLight'
import { LocaleMenu } from './LocaleMenu'
import { PageLight } from './PageLight'
import { PageMotion } from './PageMotion'
import { Sidebar } from './Sidebar'
import { ThemeToggle } from './ThemeToggle'
import { SECTION_ICON } from '@/content/icons'
import { sceneFor } from '@/content/scenes'
import { SECTIONS, SECTION_ROOT, isHomePath, sectionFor, type SectionId } from '@/content/sections'
import { localePath } from '@/i18n/locales'
import { useLocale, useMessages } from '@/i18n/useLocale'
import { BRAND_NAME } from '@/lib/brand'
import { useHomeLight } from '@/lib/home-light'
import { STORAGE_KEYS } from '@/lib/storage-keys'

/**
 * The frame every page sits in: one masthead across the whole width, the
 * section's rail under it on a desktop (a drawer under `lg`), and one
 * scrolling content column.
 *
 * Not `AppShell` from the package, deliberately. `AppShell` is the admin-console
 * layout — a topbar plus a content well — and this site needs a documentation
 * layout, with its own drawer behaviour and a sidebar that owns a search field.
 * Bending one into the other would have added props to `AppShell` that exist
 * only to serve this site, which is exactly what DESIGN-ARCH-001 forbids.
 * Everything INSIDE the frame is the package's own components.
 */
/**
 * `version` is handed in by the server layout rather than imported: the module
 * that knows it also holds every example's source, and this is a client file.
 */
export function DocsShell({ children, version }: { children: ReactNode; version: string }) {
  return (
    // `1024` is `lg`, the width the rest of this file switches at; the key is
    // `STORAGE_KEYS.sidebar`, and the pre-paint script copies a value saved
    // under its legacy name forward before this mounts. `shortcut={null}`
    // because this site's chord is ⌘K.
    <SidebarProvider
      collapsible="offcanvas"
      breakpoint="lg"
      persist={STORAGE_KEYS.sidebar}
      shortcut={null}
    >
      <Frame version={version}>{children}</Frame>
    </SidebarProvider>
  )
}

function Frame({ children, version }: { children: ReactNode; version: string }) {
  const { open, setOpen, mobile } = useSidebar()
  const docked = !mobile && open
  const pathname = usePathname()
  const locale = useLocale()
  const t = useMessages()
  const section = sectionFor(pathname)
  const isHome = isHomePath(pathname)
  // The landing page is nobody's tab, so no tab claims it.
  const current = isHome ? null : section
  const isLit = useHomeLight()
  const isAtTop = useIsAtTop()
  const isOnLight = (isLit || !isHome) && isAtTop
  const scene = sceneFor(pathname)
  // The rail's own name, and what it holds: the themes rail is a set of
  // switches, not an index of documents.
  const railLabel = section === 'themes' ? t.themes.title : t.nav.documentation
  const SECTION_LABEL: Record<SectionId, string> = {
    docs: t.nav.docs,
    components: t.section.components,
    templates: t.nav.templates,
    themes: t.themes.title,
  }

  // Close on navigation: a drawer left open over the page the reader just asked
  // for is the most common mobile-nav bug. Guarded on `mobile`, because at a
  // desktop width the same call means "undock the rail".
  useEffect(() => {
    if (mobile) setOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (!open || !mobile) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, mobile, setOpen])

  return (
    <div className="contents" style={isHome ? undefined : ({ '--hue': scene.hue } as CSSProperties)}>
      {isHome ? (
        <HomeLight />
      ) : (
        <>
          <div aria-hidden className="folio-ambient" />
          <PageLight scene={scene.name} />
        </>
      )}
      <CommandPalette />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-(--z-toast) focus:rounded-(--radius) focus:bg-(--ink) focus:px-4 focus:py-2 focus:text-sm focus:text-(--paper)"
      >
        {t.nav.skip}
      </a>

      {/* One bar on the page's own frame: the brand over the rail, the sections
          over the content, the tools at the far edge. The body below reads the
          same three edges, so nothing on the page starts at a place the
          masthead did not. */}
      <header
        data-top={isAtTop || undefined}
        className={cn(
          'folio-masthead sticky top-0 z-(--z-sticky)',
          isOnLight && 'folio-over-light folio-on-light',
          'pointer-coarse:[&_a]:min-h-11 pointer-coarse:[&_button]:min-h-11',
        )}
      >
        <div className="folio-frame flex h-(--bar-h) items-center gap-2 lg:gap-(--frame-gap)">
          <div className="flex shrink-0 items-center gap-2 lg:w-(--rail-w)">
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              className="-ms-2 lg:hidden"
              aria-label={t.nav.openNav}
              aria-expanded={open}
              aria-controls="docs-sidebar"
              onClick={() => setOpen(true)}
            >
              <RiMenuLine size={18} aria-hidden />
            </Button>
            <Link
              href={localePath(locale, '/')}
              className="flex items-center gap-2 text-(--ink) transition-opacity duration-(--duration-fast) hover:opacity-70"
            >
              <BrandMark size={22} className="shrink-0" />
              <span className="text-body leading-none font-semibold tracking-tight">{BRAND_NAME}</span>
            </Link>
            {/* Outside the link, so the link's name is the brand and nothing else. */}
            <span className="text-caption text-(--ink-3-aa) tabular-nums max-sm:hidden">v{version}</span>
            {/* The rail's own toggle: one control whose name says what it will do. */}
            {!isHome && (
              <Button
                iconOnly
                size="sm"
                variant="ghost"
                className="ms-auto max-lg:hidden"
                aria-label={docked ? t.nav.collapseNav : t.nav.expandNav}
                aria-expanded={docked}
                aria-controls="docs-sidebar"
                onClick={() => setOpen(!docked)}
              >
                {docked ? <RiMenuFoldLine size={16} aria-hidden /> : <RiMenuUnfoldLine size={16} aria-hidden />}
              </Button>
            )}
          </div>

          {/* The four sections, in words. Under `md` they are the first thing in
              the drawer instead: four glyphs squeezed between the brand and the
              tools told a phone reader nothing. */}
          <nav aria-label={t.nav.sections} className="-ms-3 flex min-w-0 items-center max-md:hidden">
            {SECTIONS.map((id) => (
              <Link
                key={id}
                href={localePath(locale, SECTION_ROOT[id])}
                aria-current={current === id ? 'page' : undefined}
                className="flex h-8 items-center rounded-(--radius) px-3 text-sm whitespace-nowrap text-(--ink-3-aa) transition-colors duration-(--duration-fast) hover:text-(--ink) aria-[current=page]:font-medium aria-[current=page]:text-(--ink)"
              >
                {SECTION_LABEL[id]}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-1">
            {/* A field, not a button that happens to open one: the icon at the
                start, the chord at the end. Below `lg` it is the glyph. */}
            <button
              type="button"
              onClick={() => document.dispatchEvent(new CustomEvent('folio:palette'))}
              className="me-1 flex h-8 items-center gap-2 rounded-(--radius) border border-(--quiet-edge) bg-(--quiet-fill) ps-2.5 pe-1.5 text-meta text-(--ink-3-aa) pressable hover:bg-(--quiet-fill-hover) hover:text-(--ink) max-lg:size-8 max-lg:justify-center max-lg:border-transparent max-lg:bg-transparent max-lg:p-0 lg:w-44 xl:w-56 pointer-coarse:max-lg:size-11"
            >
              <RiSearchLine size={16} aria-hidden className="shrink-0" />
              <span className="max-lg:sr-only lg:flex-1 lg:text-start">{t.search}</span>
              <Kbd className="max-lg:hidden">⌘K</Kbd>
            </button>
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              className="max-md:hidden"
              href="https://github.com/Misoto22/folio"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub"
            >
              <RiGithubFill size={16} aria-hidden />
            </Button>
            <span className="max-sm:hidden">
              <LocaleMenu />
            </span>
            {/* The theme panel stays in the masthead at every width: it is the
                site's demonstration, and a phone reader should not have to
                open the drawer to find it. */}
            <ThemeMenu />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* A flex row, not a grid with a computed track list: a collapsed rail is
          `w-0` here, so the row needs no second opinion about how wide it is. */}
      <div className={cn('folio-frame flex min-h-[calc(100svh-var(--bar-h))]', docked && !isHome && 'lg:gap-(--frame-gap)')}>
        <SidebarRail
          id="docs-sidebar"
          label={railLabel}
          scrimLabel={t.nav.closeNav}
          // `compact`: a dense index driven by a mouse, which is exactly the
          // trade `data-density` documents.
          data-density="compact"
          // `lg:` on all three, so none can win against the drawer's own
          // `fixed` below that width. A sheet of glass over the page's light, the
          // one place on the page where there is always something behind it.
          className={cn(
            '[--sidebar-w:min(20rem,88vw)] lg:[--sidebar-w:var(--rail-w)] lg:sticky lg:border-0',
            docked && 'folio-rail',
            isHome && 'lg:hidden',
          )}
        >
          {/* The drawer's own head, on a phone only: the masthead is behind
              the scrim there, so the drawer carries the brand, the language
              menu the masthead has no room for, and its own way out. */}
          <SidebarHeader className="h-(--bar-h) justify-between border-(--rule) px-4 lg:hidden">
            <Link
              href={localePath(locale, '/')}
              className="flex items-center gap-2.5 text-(--ink)"
            >
              <BrandMark size={22} className="shrink-0" />
              <span className="text-[length:var(--fs-item)] leading-none font-medium">{BRAND_NAME}</span>
            </Link>
            <div className="flex items-center gap-1">
              <span className="sm:hidden">
                <LocaleMenu />
              </span>
              <Button
                iconOnly
                size="sm"
                variant="ghost"
                aria-label={t.nav.closeNav}
                onClick={() => setOpen(false)}
              >
                <RiCloseLine size={16} aria-hidden />
              </Button>
            </div>
          </SidebarHeader>
          <SidebarContent className="gap-0 overflow-hidden p-0">
            {/* The four sections, for the widths where the masthead has no room. */}
            <nav aria-label={t.nav.sections} className="grid shrink-0 grid-cols-2 gap-1 border-b border-(--rule) p-3 md:hidden">
              {SECTIONS.map((id) => {
                const Icon = SECTION_ICON[id]
                return (
                  <Link
                    key={id}
                    href={localePath(locale, SECTION_ROOT[id])}
                    aria-current={current === id ? 'page' : undefined}
                    className="flex h-11 items-center gap-2.5 rounded-(--radius) px-3 text-sm text-(--ink-2) aria-[current=page]:bg-(--control-fill) aria-[current=page]:font-medium aria-[current=page]:text-(--ink)"
                  >
                    <Icon size={16} aria-hidden className="shrink-0" />
                    {SECTION_LABEL[id]}
                  </Link>
                )
              })}
            </nav>
            <Sidebar />
          </SidebarContent>
        </SidebarRail>

        <SidebarInset>
          <main id="content" className="min-w-0 flex-1 pt-8 pb-20 lg:pt-10">
            <PageMotion>{children}</PageMotion>
          </main>

        </SidebarInset>
      </div>
      <DocsFooter />
    </div>
  )
}

/**
 * Whether the page is still at its top, where nothing is under the masthead
 * but the light. One pixel of scroll and the masthead takes its own ground
 * back, so a headline never passes behind bare words.
 */
function useIsAtTop(): boolean {
  const [isAtTop, setIsAtTop] = useState(true)
  useEffect(() => {
    const read = () => setIsAtTop(window.scrollY < 8)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return isAtTop
}
