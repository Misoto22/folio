'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/lib/storage-keys'
import { swapTheme } from '@/lib/mode'

/**
 * The axes a theme is made of, beyond the accent.
 *
 * Each is an attribute on `<html>` that re-points tokens the package already
 * defines, and each has an unset default — write nothing and you get Soft
 * Light. They are independent on purpose: a preset is a combination, so a
 * reader can reach "warm ground with sharp corners" without anyone having
 * shipped it as a preset.
 */
export const AXES = {
  surface: ['soft', 'paper', 'warm', 'cool', 'glass', 'linen'],
  // What the primary button is filled with; `ink` keeps the accent for links.
  action: ['accent', 'ink'],
  // How a card, a panel and a field stand off the ground.
  depth: ['soft', 'flat'],
  // `smooth` is the default ladder and writes nothing.
  radius: ['smooth', 'sharp', 'soft', 'round'],
  rules: ['quiet', 'hairline', 'firm'],
  type: ['modern', 'editorial', 'grotesk', 'bookish'],
  motion: ['still', 'calm', 'snappy'],
  // How loud display type and labels are; the type axis only picks the face.
  voice: ['clear', 'display', 'quiet'],
  density: ['comfortable', 'compact'],
  // The one axis that adds hue back, and the only sanctioned way to do it.
  // It used to be left out of the presets on the argument that a preset is a
  // page's LOOK and this only changes what a chart is painted with — which
  // held right up until someone put a chart on the page. A console with a
  // cobalt accent whose series stayed grey did not read as a themed console;
  // it read as a bug, and the axis was two clicks away on another page.
  chartPalette: ['mono', 'chroma', 'accent'],
  // The shape of a pressable control: a capsule, or the corner of the field
  // beside it.
  controls: ['pill', 'fitted'],
} as const

export type Axis = keyof typeof AXES
export type AxisValue<A extends Axis> = (typeof AXES)[A][number]

/** Every axis a preset sets, in the order the panel shows them. */
export const LOOK_AXES: Axis[] = [
  'surface',
  'depth',
  'action',
  'radius',
  'rules',
  'type',
  'motion',
  'voice',
  'density',
  'chartPalette',
  'controls',
]

/** An axis as it is written in the DOM. `chartPalette` is the only one that hyphenates. */
export const attribute = (axis: Axis) =>
  `data-${axis.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`

/** What each axis reads when nothing is chosen — the attribute is absent. */
export const DEFAULTS: Record<Axis, string> = {
  surface: 'soft',
  depth: 'soft',
  action: 'accent',
  radius: 'smooth',
  rules: 'hairline',
  type: 'modern',
  motion: 'calm',
  voice: 'clear',
  density: 'comfortable',
  chartPalette: 'mono',
  controls: 'pill',
}

export type ThemeState = Record<Axis, string> & { accent: string }

export interface ThemePreset {
  id: string
  name: string
  note: string
  values: Partial<ThemeState>
}

/**
 * Presets, each a whole look rather than a colour.
 *
 * They exist to make the point the accent picker could not: the system is not
 * one design with five tints. Every one of these is the same components and
 * the same tokens, and none of them required a component to change.
 *
 * Three carry `chroma` and the rest do not, and the split is each preset's own
 * note rather than a taste: Console, Aqua and Ledger are screens whose reader
 * is comparing categories, and a category axis is what hue is FOR. Broadsheet
 * and Salon are reading surfaces, Clinic is a form, and Atelier says outright
 * that the work is the colour — a chart that arrived in eight hues would be
 * arguing with the page it sits on. The White Reset stays neutral because that
 * is what it is, and Soft Light ladders its charts out of its one accent.
 */
/** The system as it ships, and what "Reset" restores. */
export const RESET_PRESET: ThemePreset = {
  id: 'soft',
  name: 'Soft Light',
  note: 'The system as it ships. A pale ground, white cards with large corners, a faint shadow and one accent.',
  values: { ...DEFAULTS, chartPalette: 'accent', accent: 'blue' },
}

export const PRESETS: ThemePreset[] = [
  RESET_PRESET,
  {
    id: 'reset',
    name: 'White Reset',
    note: 'Paper ground, hairline rules, serif headings, and the accent is ink. The default until 0.24.',
    values: { surface: 'paper', depth: 'flat', action: 'accent', radius: 'soft', rules: 'hairline', type: 'editorial', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'mono', controls: 'fitted', accent: 'ink' },
  },
  {
    id: 'broadsheet',
    name: 'Broadsheet',
    note: 'Warm stock, square corners, firm rules. A newspaper reads as a grid of boxes, not a stack of cards.',
    values: { surface: 'warm', depth: 'flat', action: 'accent', radius: 'sharp', rules: 'firm', type: 'editorial', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'mono', controls: 'fitted', accent: 'clay' },
  },
  {
    id: 'console',
    name: 'Console',
    note: 'Cool ground, tight rows, quick motion, one interface face. Everything a dense operational screen wants.',
    values: { surface: 'cool', depth: 'flat', action: 'accent', radius: 'sharp', rules: 'firm', type: 'grotesk', motion: 'snappy', voice: 'display', density: 'compact', chartPalette: 'chroma', controls: 'fitted', accent: 'cobalt' },
  },
  {
    id: 'salon',
    name: 'Salon',
    note: 'Round corners, quiet rules, the serif carried into the body. A reading surface rather than a working one.',
    values: { surface: 'warm', depth: 'flat', action: 'accent', radius: 'round', rules: 'quiet', type: 'bookish', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'mono', controls: 'fitted', accent: 'plum' },
  },
  {
    id: 'clinic',
    name: 'Clinic',
    note: 'Paper ground and one grotesk, with nothing warm in it. Softened corners keep it from reading as a form.',
    values: { surface: 'paper', depth: 'flat', action: 'accent', radius: 'round', rules: 'hairline', type: 'grotesk', motion: 'snappy', voice: 'display', density: 'comfortable', chartPalette: 'mono', controls: 'fitted', accent: 'forest' },
  },
  {
    id: 'atelier',
    name: 'Atelier',
    note: 'Warm stock and quiet rules, with the serif kept for headings only. A portfolio, where the work is the colour.',
    values: { surface: 'warm', depth: 'flat', action: 'accent', radius: 'soft', rules: 'quiet', type: 'editorial', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'mono', controls: 'fitted', accent: 'clay' },
  },
  {
    id: 'aqua',
    name: 'Aqua',
    note: 'Frosted panels over a cool ground. The one theme that spends a blur, and only behind surfaces that actually float.',
    values: { surface: 'glass', depth: 'soft', action: 'accent', radius: 'round', rules: 'quiet', type: 'grotesk', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'chroma', controls: 'fitted', accent: 'cobalt' },
  },
  {
    id: 'ledger',
    name: 'Ledger',
    note: 'Cool paper, square corners, comfortable rows. A reporting screen that has to be read for an hour, not scanned for a second.',
    values: { surface: 'cool', depth: 'flat', action: 'accent', radius: 'sharp', rules: 'hairline', type: 'grotesk', motion: 'calm', voice: 'display', density: 'comfortable', chartPalette: 'chroma', controls: 'fitted', accent: 'cobalt' },
  },
  {
    id: 'workbench',
    name: 'Workbench',
    note: 'Linen ground, warm ink and one grotesk, with an ember accent kept for links. A portfolio that lets photographs carry the colour.',
    values: { surface: 'linen', depth: 'flat', action: 'ink', radius: 'soft', rules: 'quiet', type: 'grotesk', motion: 'calm', voice: 'quiet', density: 'comfortable', chartPalette: 'mono', controls: 'pill', accent: 'ember' },
  },
]

/** The look a first visit gets: the package's own default. */
export const SITE_PRESET: ThemePreset = RESET_PRESET

const STORAGE_KEY = STORAGE_KEYS.theme
const ACCENT_KEY = STORAGE_KEYS.accent

interface ThemeContextValue {
  theme: ThemeState
  /** Change one axis. `accent` is an axis here too, though it lives elsewhere. */
  set: (axis: Axis | 'accent', value: string) => void
  /** Apply a whole preset at once. */
  apply: (preset: ThemePreset) => void
  /** Which preset the current state matches, if any. */
  matching: ThemePreset | undefined
}

const INITIAL: ThemeState = { ...DEFAULTS, accent: 'blue', ...SITE_PRESET.values } as ThemeState

const ThemeContext = createContext<ThemeContextValue>({
  theme: INITIAL,
  set: () => {},
  apply: () => {},
  matching: RESET_PRESET,
})

export const useTheme = () => useContext(ThemeContext)

/** Reads the axes back off the document, which the pre-paint script has set. */
function readDocument(): ThemeState {
  const data = document.documentElement.dataset
  const next = { ...INITIAL }
  for (const axis of Object.keys(AXES) as Axis[]) {
    next[axis] = data[axis] ?? DEFAULTS[axis]
  }
  next.accent = data.accent ?? 'blue'
  return next
}

/** Writes one axis onto `<html>`, removing the attribute when it is the default. */
function writeAxis(axis: string, value: string, fallback: string) {
  const root = document.documentElement
  if (value === fallback) delete root.dataset[axis]
  else root.dataset[axis] = value
}

/**
 * Holds the whole theme and mirrors it onto `<html>`.
 *
 * Attributes rather than inline styles, for the reason the mode is one: they
 * can be written by a script before first paint, and every rule that depends
 * on them lives in one stylesheet instead of being rebuilt per element.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeState>(INITIAL)

  useEffect(() => setTheme(readDocument()), [])

  const persist = useCallback((next: ThemeState) => {
    try {
      const { accent, ...axes } = next
      localStorage.setItem(STORAGE_KEY, JSON.stringify(axes))
      localStorage.setItem(ACCENT_KEY, accent)
    } catch {
      // A storage-blocked context still switches; it just does not remember.
    }
  }, [])

  const set = useCallback(
    (axis: Axis | 'accent', value: string) => {
      setTheme((previous) => {
        const next = { ...previous, [axis]: value }
        swapTheme(() => {
          if (axis === 'accent') document.documentElement.dataset.accent = value
          else writeAxis(axis, value, DEFAULTS[axis])
        })
        persist(next)
        return next
      })
    },
    [persist],
  )

  const apply = useCallback(
    (preset: ThemePreset) => {
      setTheme((previous) => {
        const next = { ...previous, ...preset.values } as ThemeState
        swapTheme(() => {
          for (const axis of Object.keys(AXES) as Axis[]) writeAxis(axis, next[axis], DEFAULTS[axis])
          document.documentElement.dataset.accent = next.accent
        })
        persist(next)
        return next
      })
    },
    [persist],
  )

  const matching = PRESETS.find((preset) =>
    Object.entries(preset.values).every(([key, value]) => theme[key as keyof ThemeState] === value),
  )

  return <ThemeContext value={{ theme, set, apply, matching }}>{children}</ThemeContext>
}

/** Kept so the accent-only consumers read the same state. */
export const useAccent = () => {
  const { theme, set } = useTheme()
  return { accent: theme.accent, setAccent: (id: string) => set('accent', id) }
}
