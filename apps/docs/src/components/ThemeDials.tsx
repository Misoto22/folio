'use client'

import { ToggleGroup, ToggleGroupItem, cn } from '@misoto22/folio'
import { useState, type ReactNode } from 'react'
import { useMessages } from '@/i18n/useLocale'
import { attribute, AXES, DEFAULTS, LOOK_AXES, useTheme, type Axis } from './ThemeProvider'

const BARS = [45, 100, 70]

/** A card's top corner running off the tile, for the axes that are about surfaces. */
function CardCorner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'absolute start-1/4 top-1/3 -end-px -bottom-px rounded-ss-(--radius) border border-(--card-edge) bg-(--card-fill,var(--raised)) shadow-(--card-shadow)',
        className,
      )}
    />
  )
}

/** One line of text, drawn. */
const Line = ({ className }: { className?: string }) => (
  <span className={cn('block h-0.5 rounded-(--radius-pill) bg-(--ink-3)', className)} />
)

/**
 * What each dial changes, drawn with the token it turns.
 *
 * The tile around a picture wears the option's own attribute, so the picture is
 * the option rather than a drawing of it, and cannot go stale when a token moves.
 */
const PICTURES: Record<Axis, (value: string) => ReactNode> = {
  surface: () => <CardCorner />,
  depth: () => <CardCorner className="start-1/3 end-1/3 bottom-1/3 rounded-(--radius-sm)" />,
  action: () => <span className="h-4 w-1/2 rounded-(--radius-control) bg-(--action)" />,
  radius: () => (
    <span className="absolute start-1/3 top-1/3 -end-px -bottom-px rounded-ss-(--radius-lg) border-s-2 border-t-2 border-(--ink-2)" />
  ),
  rules: () => (
    <span className="flex w-3/5 flex-col gap-2">
      {BARS.map((width) => (
        <span key={width} className="block border-t border-(--rule-2)" />
      ))}
    </span>
  ),
  type: () => <span className="font-heading text-lg leading-none font-(--heading-weight) text-(--ink)">Aa</span>,
  motion: (value) => (
    <span className="relative block h-2 w-3/5">
      <span className="absolute inset-x-0 top-1/2 block border-t border-(--rule-2)" />
      <span
        className={cn(
          'absolute top-0 size-2 rounded-(--radius-pill) bg-(--ink-2)',
          value === 'still'
            ? 'start-1/2 -translate-x-1/2'
            : 'start-0 transition-[inset-inline-start] duration-(--duration-settle) ease-(--spring) group-hover/dial:start-[calc(100%-0.5rem)] group-data-[state=on]/dial:start-[calc(100%-0.5rem)]',
        )}
      />
    </span>
  ),
  voice: (value) => (
    <span
      className={cn(
        'font-heading leading-none font-(--heading-weight) text-(--ink)',
        value === 'display' ? 'text-2xl' : value === 'quiet' ? 'text-sm' : 'text-lg',
      )}
    >
      A
    </span>
  ),
  density: (value) => (
    <span className={cn('flex w-1/2 flex-col', value === 'compact' ? 'gap-0.5' : 'gap-1.5')}>
      <Line />
      <Line />
      <Line />
      {value === 'compact' && <Line />}
      {value === 'compact' && <Line />}
    </span>
  ),
  chartPalette: () => (
    <span className="flex h-1/2 items-end gap-0.5">
      {BARS.map((height, index) => (
        <span
          key={height}
          className="w-1.5 rounded-t-(--radius-xs)"
          style={{ height: `${height}%`, background: `var(--series-${index + 1})` }}
        />
      ))}
    </span>
  ),
  controls: () => <span className="h-4 w-1/2 rounded-(--radius-control) border-2 border-(--ink-2)" />,
}

/** One axis: its name, the chosen option's name, and every option as a picture. */
function Dial({ axis }: { axis: Axis }) {
  const { theme, set } = useTheme()
  const t = useMessages()
  const [preview, setPreview] = useState<string | null>(null)
  const nameOf = (value: string) => t.themes.values[value] ?? value

  return (
    <div className="flex flex-col gap-1.5">
      <p aria-hidden className="m-0 flex items-baseline justify-between gap-3 text-meta">
        <span className="text-(--ink-2)">{t.themes.axes[axis]}</span>
        <span className="text-(--ink-3-aa)">{nameOf(preview ?? theme[axis])}</span>
      </p>
      <ToggleGroup
        type="single"
        value={theme[axis]}
        aria-label={t.themes.axes[axis]}
        // A dial cannot be emptied: unpicking the ground leaves the page with
        // no ground, so an empty value falls back.
        onValueChange={(next: string) => set(axis, next || DEFAULTS[axis])}
        onPointerLeave={() => setPreview(null)}
        className="grid w-full auto-cols-fr grid-flow-col gap-1.5 bg-transparent p-0 *:data-folio-animated:hidden"
      >
        {AXES[axis].map((value) => (
          <ToggleGroupItem
            key={value}
            value={value}
            aria-label={nameOf(value)}
            onPointerEnter={() => setPreview(value)}
            className="group/dial h-12 min-w-0 rounded-(--radius) p-0 outline-2 outline-offset-2 outline-transparent hover:outline-(--rule-2) focus-visible:outline-(--focus-ring,var(--accent)) data-[state=on]:outline-(--accent)"
          >
            <span
              aria-hidden
              {...Object.fromEntries(
                LOOK_AXES.map((name) => [attribute(name), name === axis ? value : (theme[name] ?? DEFAULTS[name])]),
              )}
              data-accent={theme.accent}
              className={cn(
                'relative grid size-full place-items-center overflow-hidden rounded-[inherit] border border-(--rule) bg-(--paper)',
                axis === 'surface' && value === 'glass' && 'folio-glass-light',
              )}
            >
              {PICTURES[axis](value)}
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/**
 * Every dial a look is made of. The rail and the theme panel show this same
 * list, so neither can offer an option the other lacks.
 */
export function ThemeDials() {
  return (
    <div className="flex flex-col gap-4">
      {LOOK_AXES.map((axis) => (
        <Dial key={axis} axis={axis} />
      ))}
    </div>
  )
}
