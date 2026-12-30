'use client'

import { Button, Card, ToggleGroup, ToggleGroupItem, cn } from '@misoto22/folio'
import { RiHeartLine, RiShoppingBagLine } from '@remixicon/react'
import { PRODUCTS, themeShopCopy } from '@/content/theme-shop'
import { useLocale, useMessages } from '@/i18n/useLocale'
import { ACCENTS, SWATCH } from './AccentProvider'
import { ProductImage } from './ProductImage'
import { AXES, useTheme } from './ThemeProvider'

/** From square to roundest, which is not the order the axis lists them in. */
const CORNERS = ['sharp', 'soft', 'smooth', 'round'] as const satisfies readonly (typeof AXES.radius)[number][]

/**
 * The accent and the corners, set for the whole site from the middle of a page,
 * beside a card that answers at once.
 */
export function HomeDials({ accent, corners }: { accent: string; corners: string }) {
  const { theme, set } = useTheme()
  const t = useMessages()
  const shop = themeShopCopy(useLocale()).product
  const [lamp] = PRODUCTS
  return (
    <Card className="grid lg:grid-cols-2">
      <div className="flex flex-col justify-center gap-8 p-6 sm:p-10">
        <div role="group" aria-label={accent} className="flex flex-col gap-3">
          <span className="text-body font-medium text-(--ink)">{accent}</span>
          <div className="-ms-1.5 flex flex-wrap gap-1">
            {ACCENTS.map((option) => (
              <button
                key={option.id}
                type="button"
                data-accent={option.id}
                aria-label={option.name}
                aria-pressed={theme.accent === option.id}
                onClick={() => set('accent', option.id)}
                className="group/swatch grid size-11 cursor-pointer place-items-center rounded-(--radius-pill)"
              >
                <span
                  className={cn(
                    'size-8 rounded-(--radius-pill) outline-2 outline-offset-2 outline-transparent transition-[scale,outline-color] duration-(--duration-settle) ease-(--spring-lively) motion-reduce:transition-none',
                    'group-hover/swatch:scale-110 group-active/swatch:scale-95 group-aria-pressed/swatch:outline-(--accent)',
                  )}
                  style={{ background: SWATCH }}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-body font-medium text-(--ink)">{corners}</span>
          <ToggleGroup type="single" fullWidth aria-label={corners} value={theme.radius} onValueChange={(next) => next && set('radius', next)}>
            {CORNERS.map((value) => (
              <ToggleGroupItem key={value} value={value}>
                {t.themes.values[value] ?? value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="grid place-items-center border-(--rule) bg-(--control-fill) p-6 max-lg:border-t sm:p-10 lg:border-s">
        <Card className="flex w-full max-w-sm flex-col">
          <ProductImage id={lamp.id} className="mx-auto h-56 w-full" />
          <div className="flex flex-col gap-4 p-5 pt-3">
            <div className="flex flex-col gap-1">
              <p className="m-0 flex items-baseline justify-between gap-3 font-heading text-lg font-semibold text-(--ink)">
                {shop.names[lamp.id]}
                <span className="font-medium">${lamp.price}</span>
              </p>
              <p className="m-0 text-sm text-(--ink-3-aa)">{shop.pitches[lamp.id]}</p>
            </div>
            <div className="flex gap-3">
              <Button className="flex-1" startIcon={<RiShoppingBagLine />}>{shop.add}</Button>
              <Button variant="secondary" iconOnly aria-label={shop.save}><RiHeartLine size={16} /></Button>
            </div>
          </div>
        </Card>
      </div>
    </Card>
  )
}
