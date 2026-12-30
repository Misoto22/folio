'use client'

import * as SwitchPrimitive from '@radix-ui/react-switch'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root>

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
 * @example
 * <Field label="Email notifications"><Switch defaultChecked /></Field>
 */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'group inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-(--radius-pill) bg-(--control-edge) p-0.5 transition-colors duration-(--duration-fast) hover:bg-(--ink-3-aa) data-[state=checked]:bg-(--accent) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
        className,
      )}
      {...props}
    >
      {/* The thumb stretches toward the far side while it is held and settles
          when it lands, which is what makes a 16px slide read as a deliberate
          flip rather than a jump. `transition-[transform,width]` and not `all`, so
          the track's own colour change keeps its shorter duration. */}
      <SwitchPrimitive.Thumb className="block h-5 w-6 translate-x-0 rounded-(--radius-pill) bg-(--raised) transition-[transform,width] duration-(--duration-base) ease-(--ease-out-expo) group-active:w-7 data-[state=checked]:translate-x-4 data-[state=checked]:bg-(--accent-foreground) group-active:data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-4 rtl:group-active:data-[state=checked]:-translate-x-3 motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  )
}

export default Switch
