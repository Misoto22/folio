'use client'

import { Button, SURFACE_CARD, cn } from '@misoto22/folio'
import { RiCheckLine, RiFileCopyLine } from '@remixicon/react'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'
import { IconSwap } from './IconSwap'
import { SectionHeading } from './PageIntro'
import { attribute, AXES, LOOK_AXES, useTheme } from './ThemeProvider'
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
  const { theme, matching } = useTheme()
  const copy = matching ? t.themes.presets[matching.id] : undefined

  return (
    <div className="flex flex-col gap-16">
      <section aria-live="polite" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 font-heading text-section font-(--heading-weight) tracking-tight text-(--ink)">
            {copy?.name ?? matching?.name ?? t.themes.custom}
          </h2>
          <p className="m-0 max-w-(--w-reading) text-body text-pretty text-(--ink-2)">
            {copy?.note ?? matching?.note ?? t.themes.customNote}
          </p>
        </div>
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
