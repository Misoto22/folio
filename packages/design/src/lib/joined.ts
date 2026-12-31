/**
 * How several controls become one shape.
 *
 * Shared by `ButtonGroup` and the multiple-value `ToggleGroup`, which are the
 * same drawing around two different behaviours. The corners are taken OFF the
 * inner sides rather than put on the outer ones, so a row ends in whatever
 * corner a theme gave the control, capsule included. A column does not follow
 * it: a capsule corner on something wide and stacked is a dome, so it takes the
 * plain control corner on every theme.
 *
 * Every rule is written on the parent (`*:`), because a child may arrive
 * wrapped in a menu trigger or a tooltip and only the DOM knows who is first.
 */
export type JoinedOrientation = 'horizontal' | 'vertical'

/**
 * A focused member rises, or its neighbour paints over half its focus ring. A
 * pressed member does not shrink: it is a piece of a larger shape, and a gap
 * opening on one side of it reads as the group coming apart.
 */
export const JOINED_BASE = '*:relative *:focus-visible:z-1 *:active:scale-100!'

export const JOINED_SHAPE: Record<JoinedOrientation, string> = {
  horizontal: '*:not-first:rounded-s-none *:not-last:rounded-e-none',
  vertical: 'flex-col *:first:rounded-t-(--radius) *:last:rounded-b-(--radius) *:not-first:rounded-t-none *:not-last:rounded-b-none',
}

/**
 * A short rule between two soft fills, which would otherwise read as one long
 * button. Drawn in the hover fill and not in the control edge: it sits inside a
 * control, so it must stay quieter than the separators around it.
 */
export const JOINED_DIVIDER: Record<JoinedOrientation, string> = {
  horizontal:
    "*:not-first:before:absolute *:not-first:before:inset-y-1/4 *:not-first:before:start-0 *:not-first:before:w-px *:not-first:before:bg-(--joined-rule,var(--control-fill-hover)) *:not-first:before:content-['']",
  vertical:
    "*:not-first:before:absolute *:not-first:before:inset-x-1/4 *:not-first:before:top-0 *:not-first:before:h-px *:not-first:before:bg-(--joined-rule,var(--control-fill-hover)) *:not-first:before:content-['']",
}
