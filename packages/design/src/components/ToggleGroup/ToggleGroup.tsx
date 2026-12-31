'use client'

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import { createContext, useContext, useState, type ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { JOINED_BASE, JOINED_DIVIDER, JOINED_SHAPE } from '../../lib/joined'
import { DEV, warn } from '../../lib/warn'
import { useFieldControl } from '../Field/field-control'
import { useSelectionIndicator } from '../../lib/useSelectionIndicator'

export type ToggleGroupSize = 'sm' | 'md' | 'lg'

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  /**
   * 36 / 44 / 48px for the whole strip, the heights `Button` and `Input` use, so
   * a strip in a row of controls lines up with them at the same step.
   */
  size?: ToggleGroupSize
  /**
   * `vertical` stacks the segments and moves the arrow keys onto the up and down
   * axis with them. For a rail beside a canvas, or labels too long for a row.
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * `track` is a strip with one pill that travels, for a single choice.
   * `joined` is a row of buttons that share their sides. Several values are
   * always joined, since nothing travels. A single choice may ask for it, where
   * the strip stands on a ground of its own; one of its options then always
   * stays chosen.
   */
  variant?: 'track' | 'joined'
  /** Fills the container and gives every segment an equal share. */
  fullWidth?: boolean
}

interface ToggleGroupContextValue {
  /** The chosen value of a single-value group, or null when it holds several. */
  value: string | null
  isJoined: boolean
  isPillReady: boolean
  size: ToggleGroupSize
  isVertical: boolean
  isFullWidth: boolean
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  value: null,
  isJoined: false,
  isPillReady: false,
  size: 'md',
  isVertical: false,
  isFullWidth: false,
})

/**
 * A segment on the track gives up the 4px of air above and below it, so the
 * STRIP is what measures 36 / 44 / 48. A joined segment has no track around it
 * and is that height itself.
 *
 * On a touch screen the target reaches past the drawn segment to 44px. The
 * offset is a function of the segment's own height, so it holds in compact too.
 */
const TRACK_SIZE: Record<ToggleGroupSize, string> = {
  sm: 'min-h-[calc(var(--control-h-sm)-0.5rem)] px-3 text-(length:--control-text-sm,13px) leading-(--control-lh) pointer-coarse:after:inset-y-[calc((var(--control-h-sm)-3.25rem)/2)]',
  md: 'min-h-[calc(var(--control-h-md)-0.5rem)] px-3.5 text-sm leading-(--control-lh) pointer-coarse:after:inset-y-[calc((var(--control-h-md)-3.25rem)/2)]',
  lg: 'min-h-[calc(var(--control-h-lg)-0.5rem)] px-4 text-(length:--control-text-lg,15px) leading-(--control-lh-lg,var(--control-lh)) pointer-coarse:after:inset-y-[calc((var(--control-h-lg)-3.25rem)/2)]',
}

/**
 * The control corner, but never rounder than one row's own capsule: a pill
 * theme on a strip of two rows would otherwise bite into the outer segments.
 */
const TRACK_RADIUS: Record<ToggleGroupSize, string> = {
  sm: 'rounded-[min(var(--radius-control),calc(var(--control-h-sm)/2))]',
  md: 'rounded-[min(var(--radius-control),calc(var(--control-h-md)/2))]',
  lg: 'rounded-[min(var(--radius-control),calc(var(--control-h-lg)/2))]',
}

const TRACK_ICON: Record<ToggleGroupSize, string> = {
  sm: 'w-[calc(var(--control-h-sm)-0.5rem)] px-0',
  md: 'w-[calc(var(--control-h-md)-0.5rem)] px-0',
  lg: 'w-[calc(var(--control-h-lg)-0.5rem)] px-0',
}

const JOINED_SIZE: Record<ToggleGroupSize, string> = {
  sm: '[--control-icon:1rem] min-h-(--control-h-sm) px-3 text-(length:--control-text-sm,13px) leading-(--control-lh) pointer-coarse:after:inset-y-[calc((var(--control-h-sm)-2.75rem)/2)]',
  md: 'min-h-(--control-h-md) px-4 text-sm leading-(--control-lh)',
  lg: 'min-h-(--control-h-lg) px-(--joined-px-lg,1.25rem) text-(length:--control-text-lg,15px) leading-(--control-lh-lg,var(--control-lh))',
}

const JOINED_ICON: Record<ToggleGroupSize, string> = {
  sm: 'w-(--control-h-sm) px-0',
  md: 'w-(--control-h-md) px-0',
  lg: 'w-(--control-h-lg) px-0',
}

/**
 * A segmented control: several options, one strip.
 *
 * `type="single"` is a choice — Radix gives it radio semantics, and it is the
 * right shape for a view switcher or a density setting. `type="multiple"` is a
 * set of independent toggles, which is a different thing announced differently;
 * choosing the wrong one is how a "filter by tag" control ends up telling a
 * screen reader that picking one tag unpicks the others.
 *
 * The two look different on purpose. A single-value strip is a track with ONE
 * filled pill that moves between its options, so the eye follows a thing
 * travelling. A multiple-value strip is a row of joined buttons, each filled on
 * its own when pressed, because there is no single selection to travel. Two
 * people looking at a screenshot should be able to tell which kind they are
 * looking at, even when only one option happens to be on.
 *
 * Distinct from `Tabs`, which switches PANELS and owns a tabpanel relationship.
 * A toggle group changes a value.
 *
 * Inside a `Field` the strip takes its name from that label, by pointing back at
 * it — the root is a div, and `<label for>` does not bind to one, so the words
 * above it do not click through. Standing alone it still needs its own
 * `aria-label`.
 *
 * @example
 * <ToggleGroup type="single" defaultValue="grid" aria-label="Layout">
 *   <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
 *   <ToggleGroupItem value="list">List</ToggleGroupItem>
 * </ToggleGroup>
 */
export function ToggleGroup({
  className,
  children,
  size = 'md',
  variant,
  orientation,
  fullWidth = false,
  'aria-required': ariaRequired,
  ...props
}: ToggleGroupProps) {
  const isVertical = orientation === 'vertical'
  const field = useFieldControl()
  const named = props['aria-label'] != null || props['aria-labelledby'] != null

  // Tracked here rather than left to Radix alone, because the sliding pill has
  // to know which item to measure — and an uncontrolled group never tells
  // anyone what it picked.
  const single = props.type === 'single'
  const isJoined = !single || variant === 'joined'
  const [uncontrolled, setUncontrolled] = useState<string>(
    (single ? (props.defaultValue as string | undefined) : undefined) ?? '',
  )
  const value = single ? ((props.value as string | undefined) ?? uncontrolled) : null
  const [ref, indicator] = useSelectionIndicator<HTMLDivElement>(value)

  const root = (
    <ToggleGroupPrimitive.Root
      ref={ref}
      orientation={orientation}
      aria-orientation={orientation}
      aria-labelledby={named ? undefined : field?.labelId}
      // Only on the single-value strip. Radix gives that one role="radiogroup",
      // which takes aria-required; a multiple-value strip is a role="toolbar",
      // where the attribute is not allowed at all — so a Field's `required`
      // reaches one shape of this control and not the other.
      aria-required={props.type === 'single' ? ariaRequired : undefined}
      className={cn(
        // `w-fit` as well as `inline-flex`: a flex or grid parent stretches its
        // children to the track by default, and `inline-flex` does not opt out
        // of that. Without it the strip grew to whatever the widest sibling was
        // — a label above it — and left dead space after the last segment.
        // Never wider than its container: a strip with more options than room
        // wraps, and the track grows round the second row. It used to stop at
        // the container's edge and leave the last option standing outside it.
        'relative inline-flex w-fit max-w-full',
        !isJoined
          ? cn(
              'gap-1 bg-(--control-fill) p-1',
              // A tall box with a pill corner is a stadium that bites into its
              // first and last segment, so a column takes the panel corner.
              isVertical
                ? 'flex-col rounded-(--radius)'
                : cn('flex-wrap items-center', TRACK_RADIUS[size]),
            )
          : cn(
              JOINED_BASE,
              JOINED_SHAPE[isVertical ? 'vertical' : 'horizontal'],
              JOINED_DIVIDER[isVertical ? 'vertical' : 'horizontal'],
              // Between two pressed neighbours the rule inverts, or they merge
              // into one long segment. After a pressed one it goes: the change
              // of ground is already the division.
              '*:not-first:data-[state=on]:before:bg-(--joined-rule-on,var(--action-foreground)) [&>[data-state=on]+[data-state=off]]:before:opacity-(--joined-rule-after,0)',
            ),
        fullWidth && 'flex w-full',
        className,
      )}
      {...props}
      // Pressing the chosen one again would leave a joined choice with no answer.
      {...((single && isJoined ? { value: value ?? '' } : {}) as object)}
      onValueChange={(next: never) => {
        if (single && isJoined && !next) return
        if (single) setUncontrolled((next as string) ?? '')
        ;(props.onValueChange as ((v: never) => void) | undefined)?.(next)
      }}
    >
      {!isJoined && indicator.ready && (
        <span
          aria-hidden
          data-folio-animated
          className={cn(
            'absolute bg-(--segment) shadow-(--thumb-shadow) transition-[transform,width] duration-(--duration-settle) ease-(--spring) motion-reduce:transition-none',
            isVertical ? 'rounded-(--radius-mark)' : 'rounded-(--radius-segment)',
          )}
          style={{
            transform: `translate(${indicator.offset}px, ${indicator.top}px)`,
            width: indicator.width,
            height: indicator.height,
            // Physical, to match the measured offset. Pinned to the inline
            // start, the pill left the strip in a right-to-left page.
            left: 0,
            top: 0,
          }}
        />
      )}
      {children}
    </ToggleGroupPrimitive.Root>
  )

  return (
    <ToggleGroupContext.Provider
      value={{ value, isJoined, isPillReady: indicator.ready, size, isVertical, isFullWidth: fullWidth }}
    >
      {root}
    </ToggleGroupContext.Provider>
  )
}

export type ToggleGroupItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item> & {
  /**
   * Square segment carrying a glyph and no word. REQUIRES `aria-label`: nothing
   * else names it, and a strip without them announces four unnamed buttons.
   */
  iconOnly?: boolean
}

/**
 * One segment.
 *
 * In a single-value group the travelling pill draws the background and the item
 * only changes ink. Until the pill has been measured — in server-rendered HTML,
 * before hydration — the chosen item fills itself, or its label would sit on
 * the bare strip and read as one more option. In a multiple-value group every segment has a
 * ground of its own and every pressed one fills, because there is nothing
 * travelling.
 */
export function ToggleGroupItem({ className, value, iconOnly = false, ...props }: ToggleGroupItemProps) {
  const group = useContext(ToggleGroupContext)
  const isSingle = group.value !== null
  const isTrack = isSingle && !group.isJoined
  const active = isSingle && group.value === value

  if (DEV && iconOnly && !props['aria-label']?.trim() && props['aria-labelledby'] == null) {
    warn({
      code: 'TOGGLE_ITEM_ICON_ONLY_UNNAMED',
      problem: 'An iconOnly ToggleGroupItem has no text, so a screen reader announces the segment without saying what it is.',
      field: 'aria-label',
      fix: 'Add aria-label with the option the segment stands for, e.g. aria-label="Align left".',
      component: 'ToggleGroup',
    })
  }

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-item"
      value={value}
      data-indicator-active={active ? 'true' : undefined}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors duration-(--duration-fast) pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:content-[''] disabled:opacity-(--disabled-opacity) disabled:pointer-events-none [&_svg]:shrink-0 [:where(&_svg)]:mx-(--control-icon-mx,0px)",
        isTrack ? TRACK_SIZE[group.size] : JOINED_SIZE[group.size],
        iconOnly && (isTrack ? TRACK_ICON[group.size] : JOINED_ICON[group.size]),
        // No `min-w-0`: a segment that cannot hold its word wraps to the next row
        // instead of printing the word over its neighbour.
        group.isFullWidth && !group.isVertical && 'flex-1',
        // A stack's targets are its rows. Reaching past one would take the
        // press meant for the next.
        group.isVertical && 'pointer-coarse:min-h-11 pointer-coarse:after:hidden',
        isTrack
          ? cn(
              'z-1',
              group.isVertical ? 'rounded-(--radius-mark)' : 'rounded-(--radius-segment)',
              active
                ? cn('text-(--ink)', !group.isPillReady && 'bg-(--segment)')
                : 'text-(--ink-2) hover:text-(--ink)',
            )
          : 'rounded-(--radius-control) bg-(--control-fill) text-(--joined-ink,var(--ink-2)) hover:bg-(--control-fill-hover) hover:text-(--ink) data-[state=on]:bg-(--joined-on,var(--action)) data-[state=on]:text-(--joined-on-ink,var(--action-foreground))',
        className,
      )}
      {...props}
    />
  )
}

export default ToggleGroup
