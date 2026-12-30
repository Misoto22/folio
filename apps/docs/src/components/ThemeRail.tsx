'use client'

import { Button, Select, SelectItem, cn } from '@misoto22/folio'
import { RiResetLeftLine } from '@remixicon/react'
import type { CSSProperties } from 'react'
import { useMessages } from '@/i18n/useLocale'
import { ACCENTS, SWATCH } from './AccentProvider'
import {
  attribute,
  AXES,
  DEFAULTS,
  LOOK_AXES,
  PRESETS,
  RESET_PRESET,
  useTheme,
  type ThemePreset,
} from './ThemeProvider'

/**
 * EVERY axis, including the ones this preset leaves at the default.
 *
 * An unset axis is not "the default", it is whatever the ancestor said, and
 * this rail's ancestor is a document wearing whichever theme the reader picked.
 * Naming the defaults is what makes opting OUT possible.
 */
function attributes(preset: ThemePreset) {
  return {
    ...Object.fromEntries(LOOK_AXES.map((axis) => [attribute(axis), preset.values[axis] ?? DEFAULTS[axis]])),
    'data-accent': preset.values.accent,
  }
}

/** How tall each bar of the drawn chart stands. */
const BARS = [45, 75, 100]

/**
 * One theme, as a corner of itself.
 *
 * Its ground, two letters in the face it sets headings in, and a card running
 * off the edge with a chart and a button on it. Every part is drawn by the
 * token it stands for, so the picture cannot disagree with the theme.
 */
function ThemeCard({ preset, isActive, onPick }: { preset: ThemePreset; isActive: boolean; onPick: () => void }) {
  const t = useMessages()
  const name = t.themes.presets[preset.id]?.name ?? preset.name
  return (
    <button type="button" aria-pressed={isActive} onClick={onPick} className="group flex cursor-pointer flex-col gap-1.5 text-start pressable">
      <span
        aria-hidden
        className="block rounded-(--radius) outline-2 outline-offset-2 outline-transparent transition-[outline-color] duration-(--duration-fast) group-hover:outline-(--rule-2) group-aria-pressed:outline-(--accent)"
      >
        <span
          {...attributes(preset)}
          className={cn(
            'relative block h-18 overflow-hidden rounded-[inherit] border border-(--rule-2) bg-(--paper)',
            preset.values.surface === 'glass' && 'folio-glass-light',
          )}
        >
          <span className="absolute start-2.5 top-2 font-heading text-lg leading-none font-(--heading-weight) text-(--ink)">Aa</span>
          <span className="absolute start-11 top-3 -end-px -bottom-px flex flex-col justify-end gap-2 rounded-ss-(--radius-lg) border border-(--card-edge) bg-(--card-fill,var(--raised)) p-2.5 shadow-(--card-shadow)">
            <span className="flex min-h-0 flex-1 items-end gap-1">
              {BARS.map((height, index) => (
                <span
                  key={height}
                  className="w-2 rounded-t-(--radius-sm) bg-(--bar)"
                  style={{ height: `${height}%`, '--bar': `var(--series-${index + 1})` } as CSSProperties}
                />
              ))}
            </span>
            <span className="block h-3 w-full shrink-0 rounded-(--radius-control) bg-(--action)" />
          </span>
        </span>
      </span>
      <span className="text-meta text-(--ink-2) group-hover:text-(--ink) group-aria-pressed:font-medium group-aria-pressed:text-(--ink)">{name}</span>
    </button>
  )
}

/**
 * The themes section's rail: the looks, then the dials a look is made of.
 *
 * All ten looks are in view at once, small, which is the only size ten things
 * can be compared at. Under them every dial is a control, so a look nobody
 * shipped is one choice away.
 */
export function ThemeRail() {
  const { apply, matching, theme, set } = useTheme()
  const t = useMessages()

  return (
    // No `<nav>` of its own: the shell's rail is the landmark, already named.
    <>
      <div className="flex flex-col gap-3 px-2.5">
        <p className="m-0 text-meta font-semibold text-(--ink)">{t.themes.looksTitle}</p>
        <div role="group" aria-label={t.themes.looksTitle} className="grid grid-cols-2 gap-x-3 gap-y-4">
          {PRESETS.map((preset) => (
            <ThemeCard key={preset.id} preset={preset} isActive={matching?.id === preset.id} onPick={() => apply(preset)} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 px-2.5 pt-4">
        <div className="flex min-h-7 items-center justify-between">
          <p className="m-0 text-meta font-semibold text-(--ink)">{t.themes.axesTitle}</p>
          <Button
            size="sm"
            variant="ghost"
            className="-me-2"
            startIcon={<RiResetLeftLine />}
            onClick={() => apply(RESET_PRESET)}
            disabled={matching?.id === RESET_PRESET.id}
          >
            {t.appearance.reset}
          </Button>
        </div>
        <div role="group" aria-label={t.appearance.accentTitle} className="-mx-1 flex flex-wrap justify-between">
          {ACCENTS.map((option) => (
            <button
              key={option.id}
              type="button"
              data-accent={option.id}
              aria-label={option.name}
              aria-pressed={theme.accent === option.id}
              onClick={() => set('accent', option.id)}
              className="group/swatch grid size-6 cursor-pointer place-items-center rounded-(--radius-pill) pointer-coarse:size-11"
            >
              <span
                style={{ background: SWATCH }}
                className="size-4 rounded-(--radius-pill) outline-2 outline-offset-2 outline-transparent group-aria-pressed/swatch:outline-(--accent)"
              />
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          {LOOK_AXES.map((axis) => (
            <div key={axis} className="flex items-center justify-between gap-3">
              <span aria-hidden className="min-w-0 truncate text-meta text-(--ink-3-aa)">{t.themes.axes[axis]}</span>
              <Select size="sm" label={t.themes.axes[axis]} value={theme[axis]} onValueChange={(next) => set(axis, next)} className="w-28 shrink-0">
                {AXES[axis].map((value) => (
                  <SelectItem key={value} value={value}>
                    {t.themes.values[value] ?? value}
                  </SelectItem>
                ))}
              </Select>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
