'use client'

import { useEffect, useRef, useState } from 'react'
import { RiCheckLine } from '@remixicon/react'
import { ACCENTS } from '@/components/AccentProvider'
import { useTheme } from '@/components/ThemeProvider'
import type { StageCopy } from '@/content/stage-copy'

/** A role, and the role its name can be read in over it. */
const ROLES = [
  { token: '--paper', on: '--ink' },
  { token: '--stone', on: '--ink' },
  { token: '--ink-3-aa', on: '--paper' },
  { token: '--ink-2', on: '--paper' },
  { token: '--ink', on: '--paper' },
  { token: '--accent', on: '--accent-foreground' },
  { token: '--ok', on: '--paper' },
  { token: '--warn', on: '--paper' },
  { token: '--danger', on: '--paper' },
] as const

/**
 * The palette as walls of colour, each painted by its own token, with its value
 * read back off the page. Under them the accents: press one and the site,
 * this page's light included, takes it.
 */
export function ColourStage({ copy }: { copy: StageCopy['colour'] }) {
  const { theme, set } = useTheme()
  const wall = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<string[]>([])

  useEffect(() => {
    const read = () => {
      if (!wall.current) return
      const style = getComputedStyle(wall.current)
      setValues(ROLES.map(({ token }) => style.getPropertyValue(token).trim()))
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex h-full flex-col">
      <div ref={wall} role="list" aria-label={copy.bands} className="folio-bands">
        {ROLES.map(({ token, on }, index) => (
          <div key={token} role="listitem" className="folio-band" style={{ background: `var(${token})`, color: `var(${on})` }}>
            <code className="folio-band-name font-mono text-caption">{token}</code>
            <code className="folio-band-value font-mono text-caption">{values[index]}</code>
          </div>
        ))}
      </div>
      <div role="group" aria-label={copy.repaint} className="folio-paints">
        {ACCENTS.map((accent) => (
          <button
            key={accent.id}
            type="button"
            data-accent={accent.id}
            aria-pressed={theme.accent === accent.id}
            onClick={() => set('accent', accent.id)}
            className="folio-paint bg-(--accent) text-(--accent-foreground)"
          >
            <span className="flex items-center gap-1.5 text-meta font-medium">
              {theme.accent === accent.id && <RiCheckLine size={14} aria-hidden />}
              {copy.accents[accent.id] ?? accent.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
