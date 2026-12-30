import { Slot } from '@radix-ui/react-slot'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '../../lib/cn'
import { DEV, warn } from '../../lib/warn'
import { Spinner } from '../Spinner/Spinner'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'danger-soft'
export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * The base every variant shares.
 *
 * It reads `--radius-control`, which defaults to `--radius`, the same corner an
 * `Input`, a `Select` trigger and a `Textarea` draw. It used to be a hard-coded
 * pill, and a pill beside an 8px field that nobody chose is two different ideas
 * of what a control is. The shape is now a theme decision: the `data-controls`
 * axis sets it for every button at once (the Workbench preset makes them
 * capsules), so a host never re-rounds a single button by hand.
 *
 * Pressed, it gives a hair — 98% for the length of the press — so the hand
 * feels the click land before anything else answers; a menu trigger is left
 * alone because its menu is the answer. Reduced motion keeps it still.
 *
 * It does not move on hover. An earlier base lifted a pixel and asked for a
 * shadow the White Reset does not have — `--shadow` resolves to `none`, so that
 * hover state was invisible on every button in the system while still costing a
 * transition. Opacity carries the filled hover; the fill or the border carries
 * the others.
 *
 * The transition names its properties rather than using `all`, so a layout
 * change (a width that grows when the label becomes "Saving…") is instant
 * instead of sliding.
 *
 * An icon never shrinks. In a narrow container the label is the part that can
 * wrap, and a flex row left to itself squeezes the glyph first.
 */
const BASE =
  'inline-flex items-center justify-center gap-(--control-gap) rounded-(--radius-control) font-sans font-medium transition-[opacity,color,border-color,background-color,scale] duration-(--duration-fast) ease-(--ease-out-expo) active:not-aria-[haspopup]:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-(--disabled-opacity) disabled:pointer-events-none aria-disabled:opacity-(--disabled-opacity) aria-disabled:pointer-events-none [&_svg]:shrink-0'

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-(--action) text-(--action-foreground) border border-(--action) hover:opacity-85',
  /* A fill, not an outline. An outlined button beside an outlined field is two
     boxes of the same weight, and over an alert's wash its hairline vanished
     and left a floating word. Translucent, so it holds on any ground. */
  secondary:
    'border border-transparent text-(--ink) bg-(--control-fill) hover:bg-(--control-fill-hover)',
  outline:
    'border border-(--control-edge) text-(--ink) bg-transparent hover:border-(--ink) hover:bg-(--control-fill)',
  ghost: 'border border-transparent text-(--ink-2) hover:text-(--ink) hover:bg-(--control-fill)',
  /* The one place chroma is allowed on a control, and only because the action
     is destructive — that is a state, not a brand colour. */
  danger: 'bg-(--danger) text-(--paper) border border-(--danger) hover:opacity-85',
  /* The way IN to a destructive action, where the solid one would outshout the
     screen it sits on. */
  'danger-soft': 'bg-(--danger-soft) text-(--danger) border border-transparent hover:border-(--danger)',
}

/**
 * The 44px touch target around a control drawn smaller than one. The extra
 * pixel is the border: an inset is measured from inside it.
 */
const TOUCH =
  "relative pointer-coarse:after:absolute pointer-coarse:after:inset-[calc((var(--control-h-sm)-2.75rem)/2-1px)] pointer-coarse:after:content-['']"

/**
 * `min-h` rather than `h`, so a button that wraps to two lines grows instead of
 * clipping.
 *
 * The heights come from the density tokens rather than from a literal, so a
 * subtree marked `data-density="compact"` shrinks its controls without a single
 * call site being told. At the default density `md` is 44px — the pointer
 * target WCAG 2.5.5 asks for.
 *
 * `--control-lh` is what makes those numbers true rather than aspirational. A
 * floor only binds while the box is under it, and the box is the line plus the
 * padding plus the border — so a label inheriting the body's 1.6 leading put
 * `sm` at 39px against its own 36px token, `md` at 46 against 44 and `lg` at 50
 * against 48. Every size was two to three pixels taller than the number
 * documenting it, which is also how a masthead sized from `--control-h-sm`
 * ended up with a search field standing proud of every icon beside it.
 *
 * `sm` is drawn at 36px and pressed at 44: on a touch screen an unpainted
 * `::after` carries the target out to the floor. The layout never moves, so a
 * dense row stays dense and a thumb still lands (see {@link TOUCH}).
 */
const SIZE: Record<ButtonSize, string> = {
  sm: 'min-h-(--control-h-sm) px-(--control-px-sm) py-(--control-py-sm) text-[13px] leading-(--control-lh)',
  md: 'min-h-(--control-h-md) px-(--control-px-md) py-(--control-py-md) text-sm leading-(--control-lh)',
  lg: 'min-h-(--control-h-lg) px-(--control-px-lg) py-(--control-py-lg) text-[15px] leading-(--control-lh)',
}

/** Square, because an icon has no label to give the box its width. */
const ICON_SIZE: Record<ButtonSize, string> = {
  sm: 'size-(--control-h-sm) p-0',
  md: 'size-(--control-h-md) p-0',
  lg: 'size-(--control-h-lg) p-0',
}

/** One box for the glyph and for the spinner that stands in for it, so the swap moves nothing. */
const SLOT_ICON: Record<ButtonSize, string> = {
  sm: 'inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
  md: 'inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
  lg: 'inline-flex size-[18px] shrink-0 items-center justify-center [&>svg]:size-[18px]',
}

const SPINNER_SIZE: Record<ButtonSize, 'sm' | 'md'> = { sm: 'sm', md: 'sm', lg: 'md' }

interface CommonProps {
  children?: ReactNode
  /**
   * Which action this is. `primary` is the one thing the screen wants you to
   * do, so there is at most one per view. `secondary` is a quiet fill and the
   * usual partner to it; `outline` is the same rank on a ground that is already
   * filled, or over an image; `ghost` has no box until it is pointed at.
   * `danger` confirms a destructive action and `danger-soft` leads to one —
   * the only two places chroma is allowed on a control.
   */
  variant?: ButtonVariant
  /**
   * 36 / 44 / 48px tall. `md` meets the pointer-target floor on its own; `sm`
   * is drawn smaller and keeps a 44px target on a touch screen.
   */
  size?: ButtonSize
  /**
   * A glyph before the label, sized and hidden from assistive tech for you. It
   * is a slot rather than a child so that `loading` can put the spinner exactly
   * where it stood, which is what keeps the button from changing width.
   */
  startIcon?: ReactNode
  /** A glyph after the label: an arrow, a chevron on a button that opens something. */
  endIcon?: ReactNode
  /**
   * Fills the inline size of its container. For the one action of a narrow
   * card, a sheet or a phone form, where a hugging button leaves the target
   * smaller than the space already given to it.
   */
  fullWidth?: boolean
  /** Optional mono keycap glyph rendered after the label (e.g. "P"). */
  keycap?: string
  /**
   * Swaps the leading content for a spinner and blocks interaction. The label
   * stays put — a button that empties out while it works loses its width, and
   * the page reflows under the pointer that just clicked it. The spinner takes
   * the place of `startIcon`, or of the glyph itself when `iconOnly`.
   */
  loading?: boolean
  /**
   * Square control with no label. REQUIRES `aria-label`: an icon-only button
   * with no accessible name is invisible to a screen reader, and this is the
   * single most common way a design system ships an unusable control.
   */
  iconOnly?: boolean
  /**
   * Render the child element instead of a `<button>`, keeping these styles.
   * Use it to hand the styling to a router's `Link` — `asChild` is what keeps
   * this package free of any one router.
   *
   * The decoration slots (`startIcon`, `endIcon`, `keycap`, `loading`) are not injected into a slotted
   * child; compose them inside it yourself.
   *
   * @example
   * <Button asChild><Link href="/work">Work</Link></Button>
   */
  asChild?: boolean
  className?: string
}

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string; ref?: Ref<HTMLAnchorElement> }

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    href?: undefined
    ref?: Ref<HTMLButtonElement>
  }

export type ButtonProps = ButtonAsLink | ButtonAsButton

function Keycap({ glyph }: { glyph: string }) {
  return (
    <span className="rounded-(--radius-sm) border border-current px-2 py-0.5 font-mono text-[11px] font-normal">
      {glyph}
    </span>
  )
}

/**
 * The system's action.
 *
 * Renders a `<button>`, or an `<a>` when given `href`, or whatever you hand it
 * via `asChild`. No router is imported, so the package stays framework-agnostic
 * and a Next or React Router app wires its own `Link` at the call site.
 *
 * Server-component friendly: there is no client boundary here, so it renders in
 * a static page as well as an interactive one.
 *
 * @example
 * <Button variant="secondary" keycap="P">View projects</Button>
 * @example
 * <Button startIcon={<Save />} loading={isSaving}>Save</Button>
 * @example
 * <Button iconOnly aria-label="Close"><X size={16} /></Button>
 */
export function Button(props: ButtonProps) {
  const {
    children,
    variant = 'primary',
    size = 'md',
    startIcon,
    endIcon,
    fullWidth = false,
    keycap,
    loading = false,
    iconOnly = false,
    asChild = false,
    className,
  } = props

  const cls = cn(BASE, VARIANT[variant], iconOnly ? ICON_SIZE[size] : SIZE[size], size === 'sm' && TOUCH, fullWidth && 'w-full', className)

  if (DEV && iconOnly) {
    // The control renders correctly and is announced as "button" and nothing
    // else. Nothing about the rendered page says so, which is why this is the
    // single most common way a design system ships an unusable control.
    const named =
      typeof props['aria-label'] === 'string' && props['aria-label'].trim() !== ''
    const described = typeof props['aria-labelledby'] === 'string'
    if (!named && !described) {
      warn({
        code: 'BUTTON_ICON_ONLY_UNNAMED',
        problem:
          'An iconOnly Button has no text, so without an accessible name a screen reader announces it as "button" and nothing else.',
        field: 'aria-label',
        fix: 'Add aria-label with the action the button performs, e.g. aria-label="Delete invoice".',
        component: 'Button',
      })
    }
  }

  // A filled ground needs a spinner in the inherited colour; an outlined one
  // reads better against the page's own rule scale.
  const spinnerTone = variant === 'primary' || variant === 'danger' ? 'current' : 'default'
  const spinner = <Spinner size={SPINNER_SIZE[size]} tone={spinnerTone} label={null} />
  // An icon button has room for one glyph. The spinner used to be drawn beside
  // the icon, and the pair overflowed the square.
  const decoration = iconOnly ? (
    loading ? spinner : children
  ) : (
    <>
      {startIcon != null ? (
        <span aria-hidden className={SLOT_ICON[size]}>
          {loading ? spinner : startIcon}
        </span>
      ) : (
        loading && spinner
      )}
      {children}
      {endIcon != null && (
        <span aria-hidden className={SLOT_ICON[size]}>
          {endIcon}
        </span>
      )}
      {keycap && <Keycap glyph={keycap} />}
    </>
  )

  if (asChild) {
    const { children: _c, variant: _v, size: _s, startIcon: _si, endIcon: _ei, fullWidth: _f, keycap: _k, loading: _l, iconOnly: _i, asChild: _a, className: _cn, ...rest } = props
    return (
      <Slot className={cls} {...rest}>
        {children}
      </Slot>
    )
  }

  if (props.href !== undefined) {
    const isOff = loading || props['aria-disabled'] === true || props['aria-disabled'] === 'true'
    const { children: _c, variant: _v, size: _s, startIcon: _si, endIcon: _ei, fullWidth: _f, keycap: _k, loading: _l, iconOnly: _i, asChild: _a, className: _cn, href, ...rest } = props
    return (
      <a
        {...rest}
        // A link cannot be `disabled`. Dropping `href` is what stops Enter from
        // following it — `aria-disabled` only says so, and pointer-events only
        // stops a mouse — and the role is restated because an anchor without an
        // `href` has none.
        {...(isOff ? { role: 'link', 'aria-disabled': true } : { href })}
        aria-busy={loading || rest['aria-busy']}
        className={cls}
      >
        {decoration}
      </a>
    )
  }

  const { children: _c, variant: _v, size: _s, startIcon: _si, endIcon: _ei, fullWidth: _f, keycap: _k, loading: _l, iconOnly: _i, asChild: _a, className: _cn, ...rest } = props
  return (
    <button
      {...rest}
      // After the spread: `disabled={!isValid}` passed alongside `loading` would
      // otherwise put `false` back and let a second submit through.
      type={rest.type ?? 'button'}
      aria-busy={loading || rest['aria-busy']}
      disabled={rest.disabled || loading}
      className={cls}
    >
      {decoration}
    </button>
  )
}

export default Button
