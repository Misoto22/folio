'use client'

import { useSyncExternalStore } from 'react'
import { Toaster as SonnerToaster, toast } from 'sonner'
import type { ToasterProps } from 'sonner'
import type { CSSProperties } from 'react'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from '../../icons'
import { cn } from '../../lib/cn'
import { Spinner } from '../Spinner/Spinner'

/**
 * Sonner's own custom properties, pointed at this system's tokens.
 *
 * Set as inline style on the Toaster rather than in a stylesheet: sonner
 * renders its list into a portal at the end of `<body>`, outside whatever
 * element a consumer's CSS is scoped to, and the inline style is the one place
 * guaranteed to reach it.
 *
 * These four are the ones sonner reads unconditionally. The status pairs are
 * separate, below, because sonner does not.
 *
 * Cast because this `@types/react` `CSSProperties` has no custom-property index
 * signature.
 */
const TOKEN_STYLE = {
  '--normal-bg': 'var(--raised)',
  '--normal-text': 'var(--ink)',
  '--normal-border': 'var(--rule-2)',
  '--border-radius': 'var(--radius)',
  fontFamily: 'var(--sans)',
} as CSSProperties

/**
 * The status pairs, emitted only when something will read them.
 *
 * sonner scopes `--success-*` and `--error-*` to `[data-rich-colors=true]`, so
 * at this package's default they are four declarations that do nothing while
 * sitting in the element's style attribute looking like the source of a success
 * toast's colour. Conditional rather than deleted: a consumer who turns
 * `richColors` on should still get this system's status scale rather than
 * sonner's.
 */
const RICH_STYLE = {
  '--success-bg': 'var(--raised)',
  '--success-text': 'var(--ok)',
  '--success-border': 'var(--rule-2)',
  '--error-bg': 'var(--raised)',
  '--error-text': 'var(--danger)',
  '--error-border': 'var(--rule-2)',
} as CSSProperties

/**
 * The tone's glyph, in this system's icons and status scale.
 *
 * sonner's own are filled shapes in the text colour, so success and failure
 * differed by a 16px silhouette. The glyph is the one place a toast spends
 * chroma; the ground stays the panel's.
 */
const TONE_ICONS: ToasterProps['icons'] = {
  success: <CircleCheck size={18} className="text-(--ok)" aria-hidden />,
  error: <CircleX size={18} className="text-(--danger-ink)" aria-hidden />,
  warning: <TriangleAlert size={18} className="text-(--warn)" aria-hidden />,
  info: <Info size={18} className="text-(--ink-2)" aria-hidden />,
  loading: <Spinner size="sm" label={null} />,
  close: <X size={12} aria-hidden />,
}

type ToastClassNames = NonNullable<NonNullable<ToasterProps['toastOptions']>['classNames']>

/**
 * Each part of a toast, redrawn with this system's materials.
 *
 * Important, every one of them, and only here: sonner injects an unlayered
 * stylesheet at run time and qualifies each rule with two attributes, so no
 * layered utility can win against it otherwise. What they undo is a blurred
 * shadow, a 24px action and a hard-coded grey description.
 */
const TOAST_CLASS = {
  toast:
    'gap-3! p-4! shadow-(--panel-lift)! focus-visible:outline-(length:--focus-w)! focus-visible:outline-(--focus)! focus-visible:outline-solid!',
  title: 'text-sm! leading-snug!',
  description: 'mt-0.5! text-[13px]! leading-relaxed!',
  // sonner centres this box, and an inline spinner made it a line of text tall.
  loader: 'flex!',
  icon: 'm-0! size-[18px]! justify-center! self-start!',
  actionButton:
    'h-(--control-h-sm)! rounded-(--radius-control)! bg-(--action)! px-(--control-px-sm)! text-[13px]! text-(--action-foreground)! hover:bg-(--action-hover)! focus-visible:outline-(length:--focus-w)! focus-visible:outline-(--focus)! focus-visible:outline-solid! focus-visible:outline-offset-(--focus-off)!',
  cancelButton:
    'h-(--control-h-sm)! rounded-(--radius-control)! bg-(--control-fill)! px-(--control-px-sm)! text-[13px]! text-(--ink)! hover:bg-(--control-fill-hover)! focus-visible:outline-(length:--focus-w)! focus-visible:outline-(--focus)! focus-visible:outline-solid! focus-visible:outline-offset-(--focus-off)!',
  closeButton:
    'size-6! after:absolute after:-inset-2.5 hover:border-(--control-edge)! focus-visible:outline-(length:--focus-w)! focus-visible:outline-(--focus)! focus-visible:outline-solid!',
} satisfies ToastClassNames

/** The defaults with the caller's own classes after them, part by part. */
function mergeClassNames(own: ToastClassNames | undefined, isRich: boolean): ToastClassNames {
  const merged: ToastClassNames = { ...own }
  for (const part of Object.keys(TOAST_CLASS) as (keyof typeof TOAST_CLASS)[]) {
    merged[part] = cn(
      TOAST_CLASS[part],
      // Rich colours set the whole toast in the tone, description included.
      part === 'description' && !isRich && 'text-(--ink-3-aa)!',
      own?.[part],
    )
  }
  return merged
}

/**
 * The mode the APP is in, which is not the mode the operating system is in.
 *
 * `data-mode` on `<html>` is this system's switch: a pre-paint script resolves
 * it from storage, falling back to `prefers-color-scheme`, and a reader can
 * override the OS from the page. sonner's own `theme="system"` reads
 * `prefers-color-scheme` directly, so a reader on a dark machine reading a
 * light page would get a dark toast over a white page — the same defect as the
 * one this exists to fix, pointing the other way.
 *
 * An app on HeroUI has no `data-mode` and says dark with a class or with
 * `data-theme`, which `heroui.css` answers to and so does this.
 */
type Mode = 'light' | 'dark'

function readMode(): Mode {
  if (typeof document === 'undefined') return 'light'
  const { dataset, classList } = document.documentElement
  const mode = dataset.mode ?? dataset.theme ?? (classList.contains('dark') ? 'dark' : 'light')
  return mode === 'dark' ? 'dark' : 'light'
}

/** Light on a server, which is what the pre-paint script also assumes. */
function readModeOnServer(): Mode {
  return 'light'
}

function subscribeToMode(onChange: () => void): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {}
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme', 'class'] })
  return () => observer.disconnect()
}

/**
 * Observed rather than read once: the Toaster is mounted at the app root and
 * outlives every theme switch a reader makes under it.
 */
function useMode(): Mode {
  return useSyncExternalStore(subscribeToMode, readMode, readModeOnServer)
}

/**
 * Transient confirmations, mounted once near the app root.
 *
 * A toast is for something that succeeded and needs no response. Anything the
 * reader must act on belongs in the page — a toast is dismissed by time, and
 * time is not an acknowledgement.
 *
 * `toast.success`, `.error`, `.warning` and `.info` set the glyph. For work that
 * takes a while, `toast.promise` is one toast that changes from a spinner to its
 * outcome in place, where a "Saving" toast followed by a "Saved" one is two
 * messages, and the first of them is wrong by the time it is read. An `action`
 * adds a button; give that toast a longer `duration`, because the default four
 * seconds is not long enough to read, decide and reach.
 *
 * Toasts stack with the newest in front and fan out on hover or focus, which
 * also stops their timers. Three show at once (`visibleToasts`); `expand` keeps
 * them fanned out. They can be swiped away towards the edge they came from.
 *
 * `theme` follows `data-mode`. sonner defaults to `light` and hard-codes the
 * description's colour per theme — `#3f3f3f`, overridden only under
 * `[data-sonner-theme=dark]` — so a Toaster that never passed `theme` put dark
 * grey text on this system's `--paper: #0d0d0d` and every
 * `toast(title, { description })` lost its second half. Pass `theme` yourself
 * and that wins; sonner's own `system` is the one value not to reach for, since
 * it reads the OS rather than the attribute the page is actually painted from.
 *
 * `richColors` stays off by default: sonner's rich palette is not this system's
 * status scale, and turning it on paints whole messages in colours no token
 * holds.
 *
 * @example
 * // app root
 * <Toaster />
 * // anywhere
 * toast.success('Saved')
 * toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Not saved' })
 */
export function Toaster({
  position = 'bottom-right',
  closeButton = true,
  richColors = false,
  theme,
  style,
  icons,
  toastOptions,
  ...rest
}: ToasterProps) {
  const mode = useMode()

  return (
    <SonnerToaster
      position={position}
      closeButton={closeButton}
      richColors={richColors}
      theme={theme ?? mode}
      icons={{ ...TONE_ICONS, ...icons }}
      toastOptions={{
        ...toastOptions,
        classNames: mergeClassNames(toastOptions?.classNames, richColors),
      }}
      style={{ ...TOKEN_STYLE, ...(richColors ? RICH_STYLE : null), ...style }}
      {...rest}
    />
  )
}

export { toast }
export default Toaster
