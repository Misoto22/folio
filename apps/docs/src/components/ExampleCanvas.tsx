'use client'

import { Button, OverlayContainer, SURFACE_CARD, cn, useSelectionIndicator } from '@misoto22/folio'
import { RiCodeSSlashLine, RiEyeLine, RiPencilLine } from '@remixicon/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { EXAMPLES } from '@/generated/example-registry'
import { useMessages } from '@/i18n/useLocale'
import { CodeBlock } from './CodeBlock'
import { ExampleControlsSlot } from './ExampleControls'

/**
 * Lazily loaded, because react-live carries a transpiler and nobody should
 * download one to look at a button. It arrives when a reader asks to edit.
 */
const Playground = lazy(() =>
  import('./Playground').then((module) => ({ default: module.Playground })),
)

/** The panels a reader opened on purpose. */
const OPENED_PANEL = '[role=dialog], [role=alertdialog], [role=menu], [role=listbox]'

export interface ExampleCanvasProps {
  /**
   * `Directory/example-id` — the key into the generated import map.
   *
   * A key rather than the component itself: React cannot pass a function from a
   * server component into a client one, and the canvas has to be a client
   * component because it owns the preview/code toggle. Looking the component up
   * on this side of the boundary is the whole fix.
   */
  exampleKey: string
  html: string
  snippet: string
  /** Extra room the open state needs — see `previewHeight` in the registry. */
  previewHeight?: string
}

type Direction = 'ltr' | 'rtl'
type Density = 'comfortable' | 'compact'
type View = 'preview' | 'code' | 'edit'

/**
 * A live component beside the code that produced it, and the two axes that
 * change how it renders.
 *
 * The preview and the snippet come from ONE file: the example is a real `.tsx`
 * module that this canvas renders, and `generate.mjs` reads the same module's
 * text for the code block. A documentation site that keeps the two apart always
 * ends up showing code that no longer produces the picture beside it.
 *
 * The direction and density switches are not a novelty. Both are properties a
 * consumer sets on a container and every component below inherits — so the
 * only honest way to document them is to let a reader flip them and watch. A
 * screenshot of a compact button proves nothing about whether the input beside
 * it also shrank.
 */
export function ExampleCanvas({ exampleKey, html, snippet, previewHeight }: ExampleCanvasProps) {
  const [view, setView] = useState<View>('preview')
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  const [controls, setControls] = useState<HTMLElement | null>(null)
  const [direction, setDirection] = useState<Direction>('ltr')
  const [density, setDensity] = useState<Density>('comfortable')
  const t = useMessages()
  const Example = EXAMPLES[exampleKey]

  // An example's overlays open inside its frame, so one started from a card half
  // below the fold opened below it: a dialog out of sight, a menu squeezed to
  // the strip that showed. Bringing the frame in answers both, and the panel
  // follows it. A tooltip is only a hover, and a hover does not move the page.
  useEffect(() => {
    if (!frame) return
    const observer = new MutationObserver((records) => {
      const isOpening = records.some((record) =>
        [...record.addedNodes].some(
          (node) =>
            node instanceof Element &&
            (node.matches(OPENED_PANEL) || node.querySelector(OPENED_PANEL)),
        ),
      )
      if (!isOpening) return
      const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      frame.scrollIntoView({ block: 'nearest', behavior: isStill ? 'auto' : 'smooth' })
    })
    observer.observe(frame, { childList: true })
    return () => observer.disconnect()
  }, [frame])

  if (!Example) {
    // Generated data and registry disagreeing is a build-time mistake, not a
    // runtime state; say so where it is visible rather than rendering a gap.
    return (
      <p className="m-0 rounded-(--radius) border border-(--danger) p-4 text-sm text-(--danger)">
        No example is registered for <code className="font-mono text-xs">{exampleKey}</code>.
      </p>
    )
  }

  return (
    // The key, on the element. A component page now carries several examples of
    // the same component plus the Properties panel's own preview, so "the tab
    // strip" or "the Layout group" on `/components/tabs/` names three or four
    // different controls — and a test that reaches for one of them positionally
    // is a test that no longer knows what it is driving. This is the handle that
    // says WHICH example, and it is the same string the import map is keyed by.
    <div
      data-example={exampleKey}
      // A preview renders REAL components, and some of them are headings: the
      // Heading and Article examples put an <h2> on the page. Without this the
      // contents rail lists the page's own outline interleaved with the
      // outlines of the things it is demonstrating.
      data-toc-skip=""
      data-reveal=""
      className={cn('overflow-hidden rounded-(--radius-lg)', SURFACE_CARD)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          <Toggle
            label={t.canvas.direction}
            options={[
              { value: 'ltr', label: 'LTR' },
              { value: 'rtl', label: 'RTL' },
            ]}
            value={direction}
            onChange={setDirection}
          />
          <Toggle
            label={t.canvas.density}
            options={[
              { value: 'comfortable', label: t.canvas.comfortable },
              { value: 'compact', label: t.canvas.compact },
            ]}
            value={density}
            onChange={setDensity}
          />
          {/* The example's own knobs land here — see `ExampleControls`. Sized
              like the two toggles beside it rather than like the specimen
              below, because that is what it is: a control on the preview, not
              part of the thing being previewed. One line that slides, however
              many options it holds: a capsule folded onto two is a blob. */}
          <div
            ref={setControls}
            className="flex max-w-full min-w-0 items-center gap-1 overflow-x-auto rounded-(--radius-pill) [scrollbar-width:none] empty:hidden [&_[role=radiogroup]]:flex-nowrap [&_[role=radiogroup]]:p-0.5 [&_[role=toolbar]]:flex-nowrap [&_[role=toolbar]]:p-0.5 [&_[role=group]]:flex-nowrap [&_[role=group]]:p-0.5 [&_button]:mono-meta [&_button]:min-h-[26px] [&_button]:shrink-0 [&_button]:px-2.5 [&_button]:py-1"
          />
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setView(view === 'code' ? 'preview' : 'code')}
            aria-pressed={view === 'code'}
            className="gap-2"
          >
            {view === 'code' ? (
              <RiEyeLine size={14} aria-hidden />
            ) : (
              <RiCodeSSlashLine size={14} aria-hidden />
            )}
            {view === 'code' ? t.canvas.preview : t.canvas.code}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setView(view === 'edit' ? 'preview' : 'edit')}
            aria-pressed={view === 'edit'}
            className="gap-2"
          >
            <RiPencilLine size={14} aria-hidden />
            {view === 'edit' ? t.canvas.done : t.canvas.edit}
          </Button>
        </div>
      </div>

      {view === 'preview' && (
        <div
          ref={setFrame}
          dir={direction}
          data-density={density}
          // The hook the browser suite scopes to. `[data-density]` used to serve
          // as one, until the docs rail became a component that sets its own
          // density — at which point `[data-density]` first matched a <nav> in
          // the shell, and every test that meant "the example" measured the
          // sidebar instead. An axis attribute describes a subtree; it does not
          // name one.
          data-canvas="preview"
          className={cn(
            'folio-stage relative flex justify-center px-5 py-12 sm:px-10',
            // Centred, unless the page asked for a tall frame: that room is for
            // a panel to open into, and it opens downwards.
            previewHeight ? cn('items-start', previewHeight) : 'min-h-56 items-center',
          )}
        >
          {/* An overlay portalled to the body is positioned against the viewport,
              so it flipped above this card whenever the card sat low on the
              screen — and it never saw the direction and density set here. */}
          <OverlayContainer container={frame}>
            {/* `contain-layout` makes the example's own box the containing block
                for FIXED descendants. Without it a component that pins itself
                to the window — `SiteNavigation`'s opaque header — left the card,
                took the top of the viewport at the masthead's own z-index, and
                painted over the site's navigation. On this wrapper, not on the
                frame: the frame is the popovers' collision boundary, and with
                it also their containing block floating-ui shifted open panels
                hundreds of pixels out of the card. */}
            <div className="flex w-full max-w-full justify-center contain-layout [&>*]:min-w-0">
              <ExampleControlsSlot value={controls}>
                <Example />
              </ExampleControlsSlot>
            </div>
          </OverlayContainer>
        </div>
      )}

      {view === 'code' && (
        // No language strip here: the canvas already has a toolbar directly
        // above, and two bars stacked read as a header for a header.
        <CodeBlock
          html={html}
          source={snippet}
          label={exampleKey}
          className="rounded-none border-0 motion-safe:animate-[folio-panel-in_var(--duration-base)_var(--ease)]"
        />
      )}

      {view === 'edit' && (
        <div dir={direction} data-density={density} data-canvas="edit">
          <Suspense
            fallback={
              <div className="grid min-h-32 place-items-center text-sm text-(--ink-3-aa)">
                {t.canvas.loadingEditor}
              </div>
            }
          >
            <Playground code={snippet} />
          </Suspense>
        </div>
      )}
    </div>
  )
}

/**
 * A two-state switch, as a radiogroup rather than a pair of buttons.
 *
 * Quiet on purpose. It was filled with the accent, which put two ink capsules
 * on the bar over every example, and on a page about Button the loudest thing
 * in view was the frame.
 *
 * The two options are mutually exclusive views of one setting, which is what a
 * radiogroup means. Two independent buttons would be two tab stops and would
 * announce no relationship between them.
 */
function Toggle<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (next: T) => void
}) {
  const [strip, marker] = useSelectionIndicator<HTMLDivElement>(value)
  return (
    <div
      ref={strip}
      role="radiogroup"
      aria-label={label}
      className="relative inline-flex items-center rounded-(--radius-pill) bg-(--control-fill) p-0.5"
    >
      {marker.ready && (
        <span
          aria-hidden
          className="absolute rounded-(--radius-pill) bg-(--segment) shadow-(--thumb-shadow) transition-[transform,width] duration-(--duration-settle) ease-(--spring) motion-reduce:transition-none"
          // Physical, to match the measured offset.
            style={{ left: 0, top: 0, width: marker.width, height: marker.height, transform: `translate(${marker.offset}px, ${marker.top}px)` }}
        />
      )}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          data-indicator-active={value === option.value ? 'true' : undefined}
          onClick={() => onChange(option.value)}
          className={cn(
            'relative rounded-(--radius-pill) px-2.5 py-1 mono-meta transition-colors duration-(--duration-fast)',
            value === option.value
              ? cn('text-(--ink)', !marker.ready && 'bg-(--segment) shadow-(--thumb-shadow)')
              : 'text-(--ink-3-aa) hover:text-(--ink)',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
