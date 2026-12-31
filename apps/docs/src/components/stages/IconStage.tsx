'use client'

import * as Icons from '@misoto22/folio/icons'
import type { ComponentType, CSSProperties } from 'react'

/** Everything the entry exports but `folioIcon`, which makes one. */
const ALL = Object.entries(Icons).flatMap(([name, icon]) => (/^[A-Z]/.test(name) ? [icon as ComponentType<{ size?: number }>] : []))

/** The rows get larger as they come forward, and the nearest runs the fastest. */
const ROWS = [
  { size: 20, seconds: 120 },
  { size: 32, seconds: 100 },
  { size: 52, seconds: 84 },
  { size: 76, seconds: 70 },
] as const

/** Every glyph in the set, going past at four sizes. */
export function IconStage() {
  const share = Math.ceil(ALL.length / ROWS.length)
  return (
    <div aria-hidden className="folio-over-light folio-on-light folio-icons text-(--ink)">
      {ROWS.map(({ size, seconds }, row) => {
        const icons = ALL.slice(row * share, (row + 1) * share)
        return (
          <div key={size} className="folio-icons-row" data-back={row % 2 || undefined} style={{ '--run': `${seconds}s`, gap: size * 1.1 } as CSSProperties}>
            {[...icons, ...icons].map((Icon, index) => (
              <span key={index} className="folio-icons-glyph">
                <Icon size={size} />
              </span>
            ))}
          </div>
        )
      })}
    </div>
  )
}
