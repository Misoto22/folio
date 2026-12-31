import type { ButtonHTMLAttributes, Ref } from 'react'
import { X } from '../../icons'
import { cn } from '../../lib/cn'
import { warnBlankName } from '../../lib/warn'

export type CloseButtonSize = 'sm' | 'md'

export interface CloseButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /**
   * What this closes: "Close filters", "Dismiss notice". Required, and worth
   * more than the word "Close": a page with two of them open announces the same
   * thing twice, and the reader has to guess which is which.
   */
  label: string
  /**
   * How large the button is DRAWN: 28px or 36px. The target is 44px either way,
   * so choose by the density of the corner it sits in and not by the thumb.
   */
  size?: CloseButtonSize
  /**
   * `ghost` has no ground until it is pointed at, which is right in the corner
   * of a panel. `soft` keeps its ground, for an X over an image or on a busy
   * strip where a bare glyph gets lost.
   */
  variant?: 'ghost' | 'soft'
  ref?: Ref<HTMLButtonElement>
}

/**
 * The inset is what is missing between the drawn box and 44px, halved. Neither
 * box follows density: a compact panel still has to be closed on a phone.
 */
const SIZE: Record<CloseButtonSize, string> = {
  sm: 'size-7 after:-inset-2',
  md: 'size-(--close-size,2.25rem) after:inset-[calc((var(--close-size,--spacing(9))---spacing(11))/2)]',
}

const GLYPH: Record<CloseButtonSize, number> = { sm: 14, md: 16 }

const VARIANT = {
  ghost: 'bg-(--close-fill,transparent) text-(--ink-3-aa) hover:bg-(--close-fill-hover,var(--control-fill)) hover:text-(--close-ink-hover,var(--ink))',
  soft: 'bg-(--control-fill) text-(--ink) hover:bg-(--control-fill-hover)',
} as const

/**
 * The X.
 *
 * One component, because an X drawn at each call site is an X of a different
 * size with a different target, and it is usually the smallest control on the
 * screen and the one a reader most wants to hit. This one draws small and
 * answers large: an unpainted area carries the target to 44px, so leave that
 * much clear of any other control.
 *
 * It closes nothing by itself. Give it `onClick`, or slot it into the primitive
 * that owns the state: `<DialogClose asChild><CloseButton label="Close" /></DialogClose>`.
 *
 * It takes no children. A button with another glyph is a `Button iconOnly`.
 *
 * @example
 * <CloseButton label="Dismiss notice" onClick={dismiss} />
 */
export function CloseButton({
  label,
  size = 'md',
  variant = 'ghost',
  className,
  type = 'button',
  ...rest
}: CloseButtonProps) {
  warnBlankName('CloseButton', 'label', label, 'the button is announced as "button" and nothing else')
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-(--radius-pill) pressable [--press-scale:0.9] after:absolute after:content-[''] disabled:pointer-events-none disabled:opacity-(--disabled-opacity)",
        SIZE[size],
        VARIANT[variant],
        className,
      )}
    >
      <X size={GLYPH[size]} aria-hidden />
    </button>
  )
}

export default CloseButton
