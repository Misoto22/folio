'use client'

import {
  Button,
  Kbd,
  SURFACE_CARD,
  Sidebar as SidebarRail,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  useSelectionIndicator,
  useSidebar,
  cn,
} from '@misoto22/folio'
import { RiCloseLine, RiGithubFill, RiMenuFoldLine, RiMenuLine, RiMenuUnfoldLine, RiSearchLine } from '@remixicon/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { ThemeMenu } from './ThemeMenu'
import { BrandMark } from './BrandMark'
import { CommandPalette } from './CommandPalette'
import { DocsFooter } from './DocsFooter'
import { HomeLight } from './HomeLight'
import { LocaleMenu } from './LocaleMenu'
import { PageMotion } from './PageMotion'
import { Sidebar } from './Sidebar'
import { ThemeToggle } from './ThemeToggle'
import { SECTION_ICON } from '@/content/icons'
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
  const isOnLight = isHome && isLit && isAtTop
  const [strip, marker] = useSelectionIndicator<HTMLDivElement>(`${locale}/${current}`)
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
    <>
      {isHome ? <HomeLight /> : <div aria-hidden className="folio-ambient" />}
      <CommandPalette />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-(--z-toast) focus:rounded-(--radius) focus:bg-(--ink) focus:px-4 focus:py-2 focus:text-sm focus:text-(--paper)"
      >
        {t.nav.skip}
      </a>

      {/* One band across the whole width, above the rail rather than beside it.
          The brand used to live in the rail's head and move into the masthead
          when the rail was put away — one fact in two places, and the place
          changed with a toggle. It is in the masthead now, always.

          Three islands rather than a bar: the brand, the sections as one
          segmented control, and the tools, each a pane of the same glass with
          the page passing under it. Every control on a coarse pointer gets
          44px. */}
      <header
        className={cn(
          'folio-over-light',
          isOnLight && 'folio-on-light',
          // The landing page's scene runs up behind the panes; a band would cut it.
          isHome && 'folio-masthead-clear',
          'folio-masthead sticky top-0 z-(--z-sticky) grid h-(--bar-h) grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5 px-1.5 sm:gap-3 sm:px-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] pointer-coarse:[&_a]:min-h-11 pointer-coarse:[&_button]:min-h-11',
        )}
      >
        <div className="folio-island gap-1 justify-self-start ps-1 pe-2.5 sm:gap-2 sm:ps-1.5 sm:pe-4">
          <Button
            iconOnly
            size="sm"
            variant="ghost"
            className="lg:hidden"
            aria-label={t.nav.openNav}
            aria-expanded={open}
            aria-controls="docs-sidebar"
            onClick={() => setOpen(true)}
          >
            <RiMenuLine size={18} aria-hidden />
          </Button>
          {/* The rail's own toggle, beside the brand on a desktop: one control
              whose name says what it will do. */}
          {!isHome && (
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              className="max-lg:hidden"
              aria-label={docked ? t.nav.collapseNav : t.nav.expandNav}
              aria-expanded={docked}
              aria-controls="docs-sidebar"
              onClick={() => setOpen(!docked)}
            >
              {docked ? <RiMenuFoldLine size={17} aria-hidden /> : <RiMenuUnfoldLine size={17} aria-hidden />}
            </Button>
          )}
          <Link
            href={localePath(locale, '/')}
            className="flex items-center gap-2.5 text-(--ink) transition-opacity duration-(--duration-fast) hover:opacity-70"
          >
            <BrandMark size={24} className="shrink-0" />
            <span className="text-[length:var(--fs-item)] leading-none font-medium tracking-tight max-sm:sr-only">
              {BRAND_NAME}
            </span>
          </Link>
          {/* Outside the link, so the link's name is the brand and nothing else. */}
          <span className="text-meta text-(--ink-3-aa) max-md:hidden">
            v{version}
          </span>
        </div>

        {/* The four sections as one segmented control. Icon and word from
            `nav` up; the icon alone below it, named for a screen reader, so a
            phone still sees that templates and themes exist without a second
            sticky strip eating 44px under the masthead. The current tab is a
            raised capsule, one object that slides to the section just opened. Until it has been measured, the current tab
            draws the capsule itself. */}
        <nav
          aria-label={t.nav.sections}
          className="folio-island justify-self-center overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div ref={strip} className="relative flex items-center gap-0.5 rounded-(--radius-pill)">
            {marker.ready && (
              <span
                aria-hidden
                className="absolute rounded-(--radius-pill) bg-(--segment) shadow-(--thumb-shadow) transition-[transform,width] duration-(--duration-settle) ease-(--spring) motion-reduce:transition-none"
                style={{
                  // Physical, to match the measured offset.
                  left: 0,
                  top: 0,
                  width: marker.width,
                  height: marker.height,
                  transform: `translate(${marker.offset}px, ${marker.top}px)`,
                }}
              />
            )}
            {SECTIONS.map((id) => {
              const Icon = SECTION_ICON[id]
              return (
                <Link
                  key={id}
                  href={localePath(locale, SECTION_ROOT[id])}
                  aria-current={current === id ? 'page' : undefined}
                  data-indicator-active={current === id ? 'true' : undefined}
                  data-marked={marker.ready || undefined}
                  className="group/tab relative flex h-9 shrink-0 items-center gap-2 rounded-(--radius-pill) px-2.5 nav:px-3 text-sm font-medium whitespace-nowrap text-(--ink-3-aa) transition-colors duration-(--duration-fast) hover:text-(--ink) aria-[current=page]:text-(--ink) not-data-marked:aria-[current=page]:bg-(--segment)"
                >
                  <Icon size={16} aria-hidden className="folio-tab-glyph" />
                  <span className="max-nav:sr-only">{SECTION_LABEL[id]}</span>
                </Link>
              )
            })}
          </div>
        </nav>

        <div className="folio-island justify-self-end px-1 sm:gap-1.5 sm:px-1.5">
          {/* A field, not a button that happens to open one: filled, with the
              icon at the start and the chord at the end, which is the shape of
              every search box this replaces. Below `sm` it is the glyph. */}
          <button
            type="button"
            onClick={() => document.dispatchEvent(new CustomEvent('folio:palette'))}
            className="flex h-9 items-center gap-2.5 rounded-(--radius-pill) bg-(--control-fill) px-3 text-sm text-(--ink-3-aa) pressable hover:bg-(--control-fill-hover) hover:text-(--ink) max-md:size-9 max-md:justify-center max-md:px-0 md:w-44 xl:w-56"
          >
            <RiSearchLine size={16} aria-hidden />
            <span className="max-md:sr-only md:flex-1 md:text-start">{t.search}</span>
            <Kbd className="max-md:hidden">⌘K</Kbd>
          </button>
          <div className="flex items-center gap-0.5">
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              className="rounded-(--radius-pill) max-md:hidden"
              href="https://github.com/Misoto22/folio"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub"
            >
              <RiGithubFill size={17} aria-hidden />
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
      <div className="flex min-h-[calc(100svh-var(--bar-h))]">
        <SidebarRail
          id="docs-sidebar"
          label={railLabel}
          scrimLabel={t.nav.closeNav}
          // `compact`: a dense index driven by a mouse, which is exactly the
          // trade `data-density` documents.
          data-density="compact"
          // `lg:` on all three, so none can win against the drawer's own
          // `fixed` below that width.
          className={cn(
            '[--sidebar-w:18.5rem] lg:sticky lg:top-(--bar-h) lg:h-[calc(100svh-var(--bar-h)-1rem)]',
            // A card on the same ground as the page's own, so the index reads
            // as one more thing on the desk rather than as a wall beside it.
            docked && cn('lg:ms-4 lg:rounded-(--radius-lg)', SURFACE_CARD),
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
            <Sidebar />
          </SidebarContent>
        </SidebarRail>

        <SidebarInset>
          {/* `flex-1` on the MAIN and `mt-auto` on the footer, so a short page
              pushes the footer to the bottom of the viewport. */}
          <main id="content" className="min-w-0 flex-1 px-5 pb-16 pt-8 sm:px-8 lg:px-12">
            <PageMotion>{children}</PageMotion>
          </main>

          <DocsFooter />
        </SidebarInset>
      </div>
    </>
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
