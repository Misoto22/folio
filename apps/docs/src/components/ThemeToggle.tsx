'use client'

import { Button } from '@misoto22/folio'
import { RiMoonLine, RiSunLine } from '@remixicon/react'
import { useMessages } from '@/i18n/useLocale'
import { IconSwap } from './IconSwap'
import { toggleMode, useMode } from '@/lib/mode'

/**
 * Flips `data-mode` on `<html>` and remembers the choice.
 *
 * Starts as `null` rather than guessing a mode: the real value lives in
 * `localStorage`, which the server cannot see, and rendering a sun icon that
 * becomes a moon on hydration is a visible flicker on every page load. The
 * button reserves its space and fills in the icon after mount.
 */
export function ThemeToggle() {
  const mode = useMode()
  const t = useMessages()

  return (
    <Button
      iconOnly
      size="sm"
      variant="ghost"
      onClick={(event) => toggleMode(event.currentTarget)}
      aria-label={mode === 'dark' ? t.appearance.toLight : t.appearance.toDark}
    >
      {mode === null ? (
        <span className="size-4" aria-hidden />
      ) : (
        <IconSwap name={mode}>{mode === 'dark' ? <RiSunLine size={16} /> : <RiMoonLine size={16} />}</IconSwap>
      )}
    </Button>
  )
}
