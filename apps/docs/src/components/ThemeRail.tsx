'use client'

import { Button, Separator, cn } from '@misoto22/folio'
import { RiResetLeftLine } from '@remixicon/react'
import { useMessages } from '@/i18n/useLocale'
import {
  attribute,
  DEFAULTS,
  LOOK_AXES,
  PRESETS,
  RESET_PRESET,
  useTheme,
  type ThemePreset,
} from './ThemeProvider'

const ORDER = LOOK_AXES

/**
 * EVERY axis, including the ones this preset leaves at the default.
 *
 * It used to write only the axes a preset moves, on the reasoning that the rest
 * are the White Reset. They are not: an unset axis is not "the default", it is
 * whatever the ancestor said — and this rail's ancestor is a document carrying
 * whichever theme the reader applied to the site. So every thumb showed the
 * reader's own corners, rules and face for five of its six axes, and eight
 * previews of eight different themes came out looking like eight previews of
 * the one already on screen. Named defaults are what make opting OUT possible;
 * this is the call site that needs them.
 */
function attributes(preset: ThemePreset) {
  return Object.fromEntries(
    // `attribute()` rather than `data-${axis}`: `chartPalette` is the one axis
    // whose attribute hyphenates, and `data-chartPalette` is not a typo a
    // browser reports — it is an attribute nothing selects.
    ORDER.map((axis) => [attribute(axis), preset.values[axis] ?? DEFAULTS[axis]]),
  )
}

/**
 * One theme, as a small piece of itself.
 *
 * Its own ground, its name in the face it sets headings in, and one card
 * carrying one action. Between them they show the surface, the corner, the
 * rule, the depth, the accent and the type, each drawn once, by the token it
 * belongs to, so the preview cannot disagree with the theme. The earlier
 * miniature drew a whole console here, and eight of those looked like the same
 * console eight times.
 */
function ThemeCard({ preset, isActive, onPick }: { preset: ThemePreset; isActive: boolean; onPick: () => void }) {
  const t = useMessages()
  const axes = (['surface', 'radius', 'type'] as const).map(
    (axis) => t.themes.values[preset.values[axis] ?? DEFAULTS[axis]],
  )
  return (
    <button
      type="button"
      aria-current={isActive ? 'true' : undefined}
      onClick={onPick}
      className={cn(
        'block w-full shrink-0 overflow-hidden rounded-(--radius) border text-start pressable',
        isActive
          ? 'border-(--accent) shadow-[0_0_0_1px_var(--accent)]'
          : 'border-(--rule-2) hover:border-(--control-edge)',
      )}
    >
      <span
        {...attributes(preset)}
        data-accent={preset.values.accent}
        className="flex items-center gap-3 bg-(--paper) p-3"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate font-heading text-lg leading-snug text-(--ink)">
            {t.themes.presets[preset.id]?.name ?? preset.name}
          </span>
          <span className="truncate font-sans text-caption text-(--ink-3-aa)">{axes.join(' · ')}</span>
        </span>
        <span
          aria-hidden
          className="flex h-14 w-20 shrink-0 flex-col justify-between rounded-(--radius) border border-(--card-edge) bg-(--raised) p-2 shadow-(--card-shadow)"
        >
          <span className="h-1 w-8 rounded-(--radius-pill) bg-(--ink-3)" />
          <span className="h-5 w-full rounded-(--radius-control) bg-(--action)" />
        </span>
      </span>
    </button>
  )
}

/**
 * The themes section's index, which is a picker rather than a list of links.
 *
 * Every other section indexes pages, so its sidebar is a nav. This one has ONE
 * page, and a column holding a single row is furniture — which is why it used
 * to have no sidebar at all. But the thing a reader wants on this page is not
 * navigation, it is the switch: seven looks, applied to the site they are
 * standing in. So the rail carries the switch, and the page beside it carries
 * the argument for why the switch is possible.
 *
 * The current theme is ringed in the site's accent. A preset applies to the
 * whole document, so "which one am I in" is a fact about the site rather than
 * about this list, and it has to survive the list being scrolled past.
 */
export function ThemeRail() {
  const { apply, matching, theme } = useTheme()
  const t = useMessages()

  return (
    // No `<nav>` of its own. The shell's rail IS the navigation landmark and it
    // is already named "Themes" here; a second one inside it with the same name
    // is two landmarks a reader has to tell apart by nothing.
    <div className="flex h-full flex-col gap-4 pb-6">
      <div className="flex flex-col gap-2">
        <p className="m-0 px-1 pb-1 text-meta text-(--ink-3-aa)">
          {t.themes.title}
        </p>
        {PRESETS.map((preset) => (
          <ThemeCard
            key={preset.id}
            preset={preset}
            isActive={matching?.id === preset.id}
            onPick={() => apply(preset)}
          />
        ))}
      </div>

      <div>
        <Button
          size="sm"
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => apply(RESET_PRESET)}
          disabled={matching?.id === RESET_PRESET.id}
        >
          <RiResetLeftLine size={13} aria-hidden />
          {t.appearance.reset}
        </Button>
      </div>

      <Separator />

      {/* What the site is set to right now, axis by axis. The picker above says
          which BUNDLE is on; this says what that bundle actually did, which is
          the question a reader who then opens the theme menu is asking.

          The heading is a <p> OUTSIDE the list. A `<dl>` may contain only
          dt/dd pairs and the divs that group them — a heading dropped in among
          them is a term with no definition, and axe says so. */}
      <div className="flex flex-col gap-1.5 px-1">
        <p className="m-0 pb-1 text-meta text-(--ink-3-aa)">{t.themes.axesTitle}</p>
        <dl className="m-0 flex flex-col gap-1.5">
          {ORDER.map((axis) => (
            <div key={axis} className="flex items-baseline justify-between gap-3">
              <dt className="text-meta text-(--ink-3-aa)">{t.themes.axes[axis]}</dt>
              <dd className="m-0 text-meta text-(--ink-2)">
                {t.themes.values[theme[axis]] ?? theme[axis]}
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-meta text-(--ink-3-aa)">{t.appearance.accentTitle}</dt>
            <dd className="m-0 flex items-center gap-1.5 text-meta text-(--ink-2)">
              <span
                aria-hidden
                className="size-2.5 rounded-full border border-(--rule-2) bg-(--accent)"
              />
              {theme.accent}
            </dd>
          </div>
        </dl>
      </div>

      <p className="m-0 px-1 text-caption leading-relaxed text-(--ink-3-aa)">{t.themes.railNote}</p>
    </div>
  )
}
