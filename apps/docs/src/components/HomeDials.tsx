'use client'

import { Card, CardBody, ToggleGroup, ToggleGroupItem, cn } from '@misoto22/folio'
import { useMessages } from '@/i18n/useLocale'
import { ACCENTS, SWATCH } from './AccentProvider'
import { AXES, useTheme } from './ThemeProvider'

/** From square to roundest, which is not the order the axis lists them in. */
const CORNERS = ['sharp', 'soft', 'smooth', 'round'] as const satisfies readonly (typeof AXES.radius)[number][]

/** The accent and the corners, set for the whole site from the middle of a page. */
export function HomeDials({ accent, corners }: { accent: string; corners: string }) {
  const { theme, set } = useTheme()
  const t = useMessages()
  return (
    <Card>
      <CardBody className="flex flex-col gap-6 p-6">
        <div role="group" aria-label={accent} className="flex flex-col gap-3">
          <span className="text-sm font-medium text-(--ink)">{accent}</span>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((option) => (
              <button
                key={option.id}
                type="button"
                data-accent={option.id}
                aria-label={option.name}
                aria-pressed={theme.accent === option.id}
                onClick={() => set('accent', option.id)}
                className="group/swatch grid size-10 cursor-pointer place-items-center rounded-(--radius-pill) pointer-coarse:size-11"
              >
                <span
                  className={cn(
                    'size-7 rounded-(--radius-pill) outline-2 outline-offset-2 outline-transparent transition-[scale,outline-color] duration-(--duration-settle) ease-(--spring-lively) motion-reduce:transition-none',
                    'group-hover/swatch:scale-110 group-active/swatch:scale-95 group-aria-pressed/swatch:outline-(--accent)',
                  )}
                  style={{ background: SWATCH }}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-(--ink)">{corners}</span>
          <ToggleGroup
            type="single"
            fullWidth
            aria-label={corners}
            value={theme.radius}
            onValueChange={(next) => {
              if (!next) return
              set('radius', next)
              // Square buttons with square cards: a capsule beside a square
              // corner reads as a setting that only half worked.
              set('controls', next === 'sharp' || next === 'soft' ? 'fitted' : 'pill')
            }}
          >
            {CORNERS.map((value) => (
              <ToggleGroupItem key={value} value={value}>
                {t.themes.values[value] ?? value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </CardBody>
    </Card>
  )
}
