/**
 * The one text-control look, shared by Input, Textarea and Select.
 *
 * These three had each carried their own copy of the class string. Three copies
 * drift: the padding stayed in step, but the focus treatment and the disabled
 * opacity did not, and a form ended up with a select that dimmed differently
 * from the input beside it. One export, three consumers.
 *
 * The padding comes from the density tokens, so a subtree marked
 * `data-density="compact"` tightens its fields along with its buttons.
 * Mobile text stays at 16px so iOS does not zoom the viewport on focus, on the
 * same 20px line as the 14px text: the field is as tall as the button beside it
 * at both sizes.
 *
 * The ground and the edge are the `--field-*` tokens, which the `data-depth`
 * axis owns: a soft theme's box is the lightest thing on the page inside a fine
 * line, a flat one draws the line at 3:1. Never the page's own `--rule-2`, which a theme may dim to
 * nothing.
 *
 * The border COLOUR is deliberately not in here. It is toggled per control so
 * the invalid state reliably wins over the resting border rather than relying
 * on which utility Tailwind happened to emit last.
 */
export const CONTROL_BASE =
  'min-h-(--field-h,var(--control-h-md)) w-full rounded-(--radius-input) border-(length:--field-edge-w,1px) bg-(--field-fill) px-(--field-px) py-(--field-py) text-(length:--field-text,1rem)/(--field-lh,1.25rem) md:text-(length:--field-text,0.875rem)/(--field-lh,1.25rem) text-(--field-ink,var(--ink)) shadow-(--field-lift,0_0_#0000) outline-offset-(--field-focus-off,var(--focus-off)) transition-[color,background-color,border-color,box-shadow] duration-(--duration-fast) placeholder:text-(--ink-3-aa) hover:bg-(--field-fill-hover) focus:bg-(--field-fill-focus) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none'

/**
 * A value that can be read and copied but not changed.
 *
 * Keyed to the attribute, not to `:read-only` — that pseudo-class also matches
 * every button, file input and disabled field on the page.
 */
export const CONTROL_READONLY = '[&[readonly]]:bg-(--control-fill)'

/**
 * Resting vs invalid border, named so a call site never writes the colour.
 *
 * Invalid repeats itself for hover, focus and open because `CONTROL_BASE` sets
 * those edges too: without them the red left the field the moment a reader
 * moved in to fix it.
 */
export const CONTROL_BORDER = {
  resting: 'border-(--field-edge) hover:border-(--field-edge-hover) focus:border-(--field-edge-focus) data-[state=open]:border-(--field-edge-focus)',
  invalid:
    'border-(--danger) not-focus:outline-(length:--field-invalid-w,0px) not-focus:outline-(--danger) hover:border-(--danger) focus:border-(--danger) data-[state=open]:border-(--danger)',
} as const

/**
 * Reads the invalid state from either spelling.
 *
 * `invalid` is the ergonomic prop; `aria-invalid` is what a form library sets.
 * A control that honours only one of them silently loses the error styling for
 * whichever half of the ecosystem it did not anticipate.
 */
export function isInvalid(invalid?: boolean, ariaInvalid?: boolean | 'true' | 'false' | string): boolean {
  return invalid === true || ariaInvalid === true || ariaInvalid === 'true'
}

/**
 * The same look, for a field whose edge is drawn AROUND the control rather than
 * on it: a prefix, a clear button or a row of chips sharing one box with it.
 *
 * The inner control is marked `data-control`, and only that element lights the
 * group. Keyed to `:focus-within` instead, tabbing to a clear button would draw
 * the field as though the caret were in it. The ring is drawn here because the
 * inner control has no edge of its own for one to follow.
 *
 * The state is read in CSS, so a server-rendered field reacts before hydration
 * and a `<fieldset disabled>` dims it without telling the component.
 */
export const CONTROL_GROUP =
  'relative flex min-h-(--field-h,var(--control-h-md)) w-full items-stretch rounded-(--radius-input) border-(length:--field-edge-w,1px) bg-(--field-fill) hover:bg-(--field-fill-hover) has-[[data-control]:focus]:bg-(--field-fill-focus) text-(length:--field-text,1rem)/(--field-lh,1.25rem) md:text-(length:--field-text,0.875rem)/(--field-lh,1.25rem) text-(--field-ink,var(--ink)) shadow-(--field-lift,0_0_#0000) transition-colors duration-(--duration-fast) has-[[data-control]:focus-visible]:[outline:var(--focus-w)_solid_var(--focus)] has-[[data-control]:focus-visible]:[outline-offset:var(--field-focus-off,var(--focus-off))] has-[[data-control]:disabled]:opacity-(--disabled-opacity) has-[[data-control]:disabled]:pointer-events-none'

/** Resting vs invalid edge for `CONTROL_GROUP`. An invalid one stays `--danger` through hover and focus. */
export const CONTROL_GROUP_BORDER = {
  resting:
    'border-(--field-edge) hover:border-(--field-edge-hover) has-[[data-control]:focus]:border-(--field-edge-focus) has-[[data-control][data-state=open]]:border-(--field-edge-focus)',
  invalid: 'border-(--danger) outline-(length:--field-invalid-w,0px) outline-(--danger)',
} as const

/**
 * The control inside a `CONTROL_GROUP`: all of the padding, none of the edge.
 *
 * The autofill pair is not decoration. A browser paints its own fill on the
 * input alone, which splits one field into a tinted half and a plain half.
 */
export const CONTROL_INNER =
  'min-w-0 flex-1 bg-transparent px-(--field-px) py-(--field-py) outline-none placeholder:text-(--ink-3-aa) autofill:shadow-[inset_0_0_0_100vmax_var(--field-fill-focus)] autofill:[-webkit-text-fill-color:var(--ink)]'

/** `quiet` is a field on a ground of its own: a tint, with no edge until it is used. */
export type ControlVariant = 'default' | 'quiet'

/** The quiet look over `CONTROL_BASE`, for a field that is not invalid. */
export const CONTROL_QUIET =
  'border-transparent bg-(--field-quiet,var(--control-fill)) shadow-none hover:border-transparent hover:bg-(--field-quiet-hover,var(--control-fill-hover)) focus:bg-(--field-quiet,var(--control-fill))'

/** The same over `CONTROL_GROUP`. */
export const CONTROL_GROUP_QUIET =
  'border-transparent bg-(--field-quiet,var(--control-fill)) shadow-none hover:border-transparent hover:bg-(--field-quiet-hover,var(--control-fill-hover)) has-[[data-control]:focus]:bg-(--field-quiet,var(--control-fill))'
