'use client'

import * as SwitchPrimitive from '@radix-ui/react-switch'
import { useId, type ComponentProps, type ReactNode } from 'react'
import type { IconComponent } from '../../icons'
import { ChoiceRow, joinIds } from '../../lib/choice'
import { cn } from '../../lib/cn'
import { useFieldControl } from '../Field/field-control'

export type SwitchSize = 'sm' | 'md' | 'lg'

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  /**
   * `sm` for a dense table or a toolbar, `lg` where the switch is the main thing
   * on the row. The track is 20, 24 or 28px tall, so none of them is a touch
   * target by itself: give it `children`, or a `Field` label.
   */
  size?: SwitchSize
  /**
   * The words beside the track. Given these, the control renders its own
   * `<label>` round both, and `className` lands on that row instead of on the
   * track. For the settings row, words first and switch last, use
   * `<Field layout="row">`.
   */
  children?: ReactNode
  /**
   * A second line under the words: what the setting does. Announced as a
   * description, after the name and the state. Needs `children`.
   */
  description?: ReactNode
  /**
   * A glyph on the thumb while the switch is on. Decorative: the state is
   * announced by the role, and an icon that adds a meaning belongs in the label.
   */
  onIcon?: IconComponent
  /** The same, while it is off. */
  offIcon?: IconComponent
}

/**
 * The three numbers a size is made of: the track's height and width and the
 * thumb's width. The rest follows from them, see {@link THUMB}.
 */
const SIZES: Record<SwitchSize, { track: string; icon: string; row: string }> = {
  sm: {
    track: '[--track-h:var(--switch-h-sm,1.25rem)] [--track-w:var(--switch-w-sm,2.25rem)] [--thumb-w:var(--switch-thumb-sm,1.25rem)] [--thumb-r:var(--switch-thumb-radius-sm)]',
    icon: 'size-2.5',
    row: '',
  },
  md: {
    track: '[--track-h:var(--switch-h,1.5rem)] [--track-w:var(--switch-w,2.75rem)] [--thumb-w:var(--switch-thumb,1.5rem)] [--thumb-r:var(--switch-thumb-radius)]',
    icon: 'size-3',
    row: 'py-(--switch-row-py,0.125rem)',
  },
  lg: {
    track: '[--track-h:var(--switch-h-lg,1.75rem)] [--track-w:var(--switch-w-lg,3.25rem)] [--thumb-w:var(--switch-thumb-lg,1.75rem)] [--thumb-r:var(--switch-thumb-radius-lg)]',
    icon: 'size-3.5',
    row: 'py-(--switch-row-py-lg,0.25rem)',
  },
}

/**
 * Two pixels of track show round the thumb, so it travels the track's width less
 * its own and four. Pressed, it grows by `--stretch` and travels that much less,
 * or its far edge would leave the track.
 */
const THUMB =
  '[--grown:0px] group-active:[--grown:var(--switch-stretch,0.25rem)] [--travel:calc(var(--track-w)-var(--thumb-w)-0.25rem-var(--grown))] h-[calc(var(--track-h)-0.25rem)] w-[calc(var(--thumb-w)+var(--grown))] data-[state=checked]:translate-x-(--travel) rtl:data-[state=checked]:-translate-x-(--travel)'

/**
 * A setting that takes effect immediately.
 *
 * Distinct from `Checkbox`, and the distinction is not cosmetic: a switch
 * applies on flip, a checkbox applies on submit. A switch inside a form with a
 * Save button is a lie about when the change happened.
 *
 * The track fills with ink when on. Off, it is a solid track at the control
 * edge's own weight rather than a pale one with a hairline round it: 3:1
 * against the page, and 3:1 between the track and the thumb, so both the
 * control and which way it is set can be seen without its label. The thumb is
 * wider than it is tall, which gives the slide a direction.
 *
 * Give it `children` and it labels itself; without them, naming it is the call
 * site's job, through a `Field`, a `<label>` or `aria-label`.
 *
 * @example
 * <Switch defaultChecked description="A digest every Monday.">Weekly digest</Switch>
 * @example
 * <Field label="Email notifications"><Switch defaultChecked /></Field>
 */
export function Switch({
  className,
  size = 'md',
  children,
  description,
  onIcon: OnIcon,
  offIcon: OffIcon,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': describedBy,
  ...props
}: SwitchProps) {
  const id = useId()
  const field = useFieldControl()
  const hasWords = children != null
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  const look = SIZES[size]

  const track = (
    <SwitchPrimitive.Root
      aria-label={ariaLabel}
      aria-labelledby={
        ariaLabelledBy ?? (hasWords && ariaLabel == null ? joinIds(field?.labelId, labelId) : undefined)
      }
      aria-describedby={joinIds(describedBy, hasWords && description != null && descriptionId)}
      className={cn(
        'group inline-flex shrink-0 cursor-pointer items-center h-(--track-h) w-(--track-w) rounded-(--switch-radius,var(--radius-pill)) bg-(--switch-off,var(--control-edge)) p-0.5 shadow-(--track-shade) transition-colors duration-(--duration-base) hover:bg-(--switch-off-hover,var(--ink-3-aa)) data-[state=checked]:bg-(--accent) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
        look.track,
        !hasWords && className,
      )}
      {...props}
    >
      {/* The thumb stretches toward the far side while it is held and settles
          when it lands, which is what makes a 16px slide read as a deliberate
          flip rather than a jump. `transition-[translate,width]` and not `all`, so
          the track's own colour change keeps its shorter duration. */}
      <SwitchPrimitive.Thumb
        className={cn(
          'grid translate-x-0 place-items-center rounded-(--thumb-r,var(--radius-pill)) bg-(--thumb) text-(--action) shadow-(--thumb-shadow) data-[state=checked]:shadow-(--thumb-shadow-on,var(--thumb-shadow)) transition-[translate,width,scale,background-color] duration-(--duration-settle) ease-(--spring) motion-safe:group-active:scale-(--thumb-grab,1.15) group-active:bg-[color-mix(in_oklab,var(--thumb)_var(--thumb-held,60%),transparent)] group-active:data-[state=checked]:bg-[color-mix(in_oklab,var(--accent-foreground)_var(--thumb-held,60%),transparent)] data-[state=checked]:bg-(--accent-foreground) data-[state=checked]:text-(--accent) motion-reduce:transition-none',
          THUMB,
        )}
      >
        {/* Both are rendered and the state picks one in CSS, so an uncontrolled
            switch swaps them without this component tracking its value. */}
        {OnIcon && (
          <OnIcon aria-hidden className={cn(look.icon, 'group-data-[state=unchecked]:hidden')} />
        )}
        {OffIcon && (
          <OffIcon aria-hidden className={cn(look.icon, 'group-data-[state=checked]:hidden')} />
        )}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )

  if (!hasWords) return track

  return (
    <ChoiceRow
      control={track}
      labelId={labelId}
      descriptionId={descriptionId}
      description={description}
      className={cn(look.row, className)}
    >
      {children}
    </ChoiceRow>
  )
}

export default Switch
