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
 * Track, thumb and travel for each size, kept together because the third is the
 * first less the second. Pressed, the thumb grows by 4px and so travels 4px
 * less, or its far edge would leave the track.
 */
const SIZES: Record<SwitchSize, { track: string; thumb: string; icon: string; row: string }> = {
  sm: {
    track: 'h-5 w-9',
    thumb:
      'h-4 w-5 group-active:w-6 data-[state=checked]:translate-x-3 group-active:data-[state=checked]:translate-x-2 rtl:data-[state=checked]:-translate-x-3 rtl:group-active:data-[state=checked]:-translate-x-2',
    icon: 'size-2.5',
    row: '',
  },
  md: {
    track: 'h-6 w-11',
    thumb:
      'h-5 w-6 group-active:w-7 data-[state=checked]:translate-x-4 group-active:data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-4 rtl:group-active:data-[state=checked]:-translate-x-3',
    icon: 'size-3',
    row: 'py-0.5',
  },
  lg: {
    track: 'h-7 w-13',
    thumb:
      'h-6 w-7 group-active:w-8 data-[state=checked]:translate-x-5 group-active:data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-5 rtl:group-active:data-[state=checked]:-translate-x-4',
    icon: 'size-3.5',
    row: 'py-1',
  },
}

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
        'group inline-flex shrink-0 cursor-pointer items-center rounded-(--radius-pill) bg-(--control-edge) p-0.5 shadow-(--track-shade) transition-colors duration-(--duration-base) hover:bg-(--ink-3-aa) data-[state=checked]:bg-(--accent) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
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
          'grid translate-x-0 place-items-center rounded-(--radius-pill) bg-(--thumb) text-(--action) shadow-(--thumb-shadow) transition-[translate,width,scale,background-color] duration-(--duration-settle) ease-(--spring) motion-safe:group-active:scale-115 group-active:bg-(--thumb)/60 group-active:data-[state=checked]:bg-(--accent-foreground)/60 data-[state=checked]:bg-(--accent-foreground) data-[state=checked]:text-(--accent) motion-reduce:transition-none',
          look.thumb,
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
