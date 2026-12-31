'use client'

import { Button, SURFACE_CARD, cn } from '@misoto22/folio'
import { RiArrowLeftLine, RiArrowRightLine, RiCheckLine, RiFileCopyLine } from '@remixicon/react'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'
import { IconSwap } from './IconSwap'
import { SectionHeading } from './PageIntro'
import { attribute, AXES, LOOK_AXES, PRESETS, useTheme } from './ThemeProvider'
import { ThemeShowcase } from './ThemeShowcase'

/**
 * The themes page: the look that is on, named, drawn at full size, and then
 * the lines that produce it.
 *
 * The rail compares ten looks at the only size ten can be compared at; the
 * page judges ONE, on the furniture a real product has.
 */
export function ThemeGallery({ locale }: { locale: Locale }) {
  const t = getMessages(locale)
  const { theme, matching, apply } = useTheme()
  const at = PRESETS.findIndex((preset) => preset.id === matching?.id)
  // A combination of one's own has no neighbours, so it steps on to the first.
  const step = (by: number) => apply(PRESETS[at < 0 ? 0 : (at + by + PRESETS.length) % PRESETS.length]!)
  const copy = matching ? t.themes.presets[matching.id] : undefined

  return (
    <div className="flex flex-col gap-24 sm:gap-32">
      <section>
        <header className="folio-over-light folio-on-light folio-intro">
          <h1 className="m-0 text-body font-medium text-(--ink-2)">{t.themes.title}</h1>
          <div className="flex w-full flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div aria-live="polite" className="flex min-w-0 flex-col gap-4">
              {/* Keyed, so each look's name arrives in its own face. */}
              <h2 key={matching?.id ?? 'custom'} className="folio-look-name m-0 font-heading font-(--heading-weight) text-(--ink)">
                {copy?.name ?? matching?.name ?? t.themes.custom}
              </h2>
              <p className="m-0 min-h-14 max-w-xl text-lede text-pretty text-(--ink-2)">{copy?.note ?? matching?.note ?? t.themes.customNote}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button iconOnly variant="secondary" aria-label={t.themes.previous} onClick={() => step(-1)}>
                <RiArrowLeftLine size={18} className="rtl:-scale-x-100" />
              </Button>
              <Button iconOnly variant="secondary" aria-label={t.themes.next} onClick={() => step(1)}>
                <RiArrowRightLine size={18} className="rtl:-scale-x-100" />
              </Button>
              <span className="ps-2 text-meta text-(--ink-2) tabular-nums">
                {at + 1 || '–'} / {PRESETS.length}
              </span>
            </div>
          </div>
        </header>
        <ThemeShowcase />
      </section>

      <div className="grid gap-x-(--frame-gap) gap-y-16 lg:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-2">
            <SectionHeading id="take-it">{t.themes.takeTitle}</SectionHeading>
            <p className="m-0 text-body text-pretty text-(--ink-2)">{t.themes.takeLead}</p>
          </div>
          {/* Every attribute, not only the ones that moved: an unset one is not
              the default, it is whatever its ancestor said. */}
          <RootElement
            attributes={[...LOOK_AXES.map((axis) => [attribute(axis), theme[axis]] as const), ['data-accent', theme.accent] as const]}
            copyLabel={t.themes.copy}
            copiedLabel={t.themes.copied}
          />
        </section>

        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-2">
            <SectionHeading id="chart-palette">{t.themes.axes.chartPalette}</SectionHeading>
            <p className="m-0 text-body text-pretty text-(--ink-2)">{t.themes.paletteLead}</p>
          </div>
          <Palettes locale={locale} />
        </section>
      </div>
    </div>
  )
}

/** The whole of what a theme IS, one attribute to a line, ready to paste. */
function RootElement({
  attributes,
  copyLabel,
  copiedLabel,
}: {
  attributes: (readonly [string, string])[]
  copyLabel: string
  copiedLabel: string
}) {
  const [isCopied, setIsCopied] = useState(false)
  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [isCopied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`<html\n${attributes.map(([name, value]) => `  ${name}="${value}"`).join('\n')}\n>`)
      setIsCopied(true)
    } catch {
      // Denied in some embedded contexts. The text can still be selected.
    }
  }

  return (
    <div className={cn('flex-1 overflow-hidden rounded-(--radius-lg)', SURFACE_CARD)}>
      <div className="flex items-center justify-between border-b border-(--rule) py-1.5 ps-5 pe-1.5">
        <span className="text-meta text-(--ink-3-aa)">HTML</span>
        <Button size="sm" variant="ghost" onClick={copy} className="gap-1.5">
          <IconSwap name={isCopied ? 'done' : 'copy'}>{isCopied ? <RiCheckLine size={14} /> : <RiFileCopyLine size={14} />}</IconSwap>
          {isCopied ? copiedLabel : copyLabel}
        </Button>
      </div>
      <pre className="m-0 overflow-x-auto px-5 py-4 font-mono text-meta leading-relaxed text-(--ink-3-aa) scroll-slim">
        {'<html\n'}
        {attributes.map(([name, value]) => (
          <span key={name}>
            {`  ${name}=`}
            <span className="text-(--accent-on-muted)">{`"${value}"`}</span>
            {'\n'}
          </span>
        ))}
        {'>'}
      </pre>
    </div>
  )
}

const SERIES = [60, 85, 45, 100, 70, 55, 90, 75]

/** The three palettes a chart can wear, each a choice that sets it. */
function Palettes({ locale }: { locale: Locale }) {
  const t = getMessages(locale)
  const { theme, set } = useTheme()

  return (
    <div role="group" aria-label={t.themes.axes.chartPalette} className="flex flex-1 flex-col gap-4">
      {AXES.chartPalette.map((value) => (
        <button
          key={value}
          type="button"
          data-chart-palette={value}
          aria-pressed={theme.chartPalette === value}
          onClick={() => set('chartPalette', value)}
          className={cn(
            'flex min-h-24 flex-1 cursor-pointer items-stretch justify-between gap-6 rounded-(--radius-lg) p-5 text-start outline-2 -outline-offset-1 outline-transparent pressable aria-pressed:outline-(--accent)',
            SURFACE_CARD,
          )}
        >
          <span className="flex flex-col justify-center gap-0.5">
            <span className="text-body font-medium text-(--ink)">{t.themes.values[value] ?? value}</span>
            <span className="text-meta text-(--ink-3-aa)">{t.themes.palettes[value]}</span>
          </span>
          <span aria-hidden className="flex w-40 shrink-0 items-end gap-1.5 max-sm:w-28">
            {SERIES.map((height, index) => (
              <span
                key={index}
                style={{ height: `${height}%`, background: `var(--series-${index + 1})` }}
                className="min-w-0 flex-1 rounded-(--radius-sm)"
              />
            ))}
          </span>
        </button>
      ))}
    </div>
  )
}
