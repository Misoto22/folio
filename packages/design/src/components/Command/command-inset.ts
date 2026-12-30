/**
 * A palette inside a panel that already draws the surface: no ground, edge,
 * shadow or blur of its own. A second square one was clipped by the panel's
 * corners, and what was left over covered the panel's edge around each of them.
 */
export const COMMAND_INSET =
  'rounded-[inherit] border-0 bg-transparent shadow-none [-webkit-backdrop-filter:none] [backdrop-filter:none]'

/**
 * A palette that hangs from a field or a button. Its rows take the field's own
 * height, as the options of a Select do, rather than a palette's.
 */
export const COMMAND_DROPDOWN = `${COMMAND_INSET} [&_[cmdk-item]]:min-h-(--control-h-md) [&_[cmdk-item]]:py-1`
