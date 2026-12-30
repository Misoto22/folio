'use client'

import { useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Button, type ButtonSize } from '../Button/Button'

/** How the button looks while it is NOT pressed. Pressed, every one of them is solid. */
export type ToggleButtonVariant = 'secondary' | 'outline' | 'ghost'

export interface ToggleButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  /** Whether it is on, when the state lives with you. Pair it with `onPressedChange`. */
  pressed?: boolean
  /** Whether it starts on, when the state lives here. */
  defaultPressed?: boolean
  /** Called with the state the press asks for. */
  onPressedChange?: (pressed: boolean) => void
  /**
   * The resting look. `secondary` is a quiet fill, `outline` draws the box, and
   * `ghost` has none until it is pointed at, which suits a row of formatting
   * marks. Pressed, all three turn solid.
   */
  variant?: ToggleButtonVariant
  /** 36 / 44 / 48px tall, the same steps as `Button`. */
  size?: ButtonSize
  /** A glyph before the label, sized and hidden from assistive tech for you. */
  startIcon?: ReactNode
  /** Square control with no label. REQUIRES `aria-label`, as an `iconOnly` `Button` does. */
  iconOnly?: boolean
  /** Fills the inline size of its container. */
  fullWidth?: boolean
  /**
   * The name, and it must not change with the state. `aria-pressed` already says
   * on or off, so a label that turns from "Mute" to "Unmute" is announced as
   * "Unmute, pressed", which says the opposite of what is true.
   */
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

/**
 * One button that stays down: bold, mute, pin, star.
 *
 * Distinct from `ToggleGroup`, which is a set of values under one name with the
 * arrow keys between them. This is a single yes or no with nothing beside it.
 * Distinct from `Switch` too: a switch is a SETTING, read as "on" or "off" in a
 * form, and this is an ACTION on the thing in front of you.
 *
 * It is a `Button` underneath, so its size, corner and focus are never a second
 * opinion about what a control looks like. The pressed state is the solid fill
 * a chosen segment also wears.
 *
 * @example
 * <ToggleButton defaultPressed startIcon={<Pin />}>Pin</ToggleButton>
 * @example
 * <ToggleButton iconOnly aria-label="Bold" variant="ghost" pressed={isBold} onPressedChange={setIsBold}>
 *   <Bold size={16} />
 * </ToggleButton>
 */
export function ToggleButton({
  pressed,
  defaultPressed = false,
  onPressedChange,
  variant = 'secondary',
  onClick,
  ...rest
}: ToggleButtonProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultPressed)
  const isOn = pressed ?? uncontrolled

  return (
    <Button
      {...rest}
      variant={isOn ? 'primary' : variant}
      aria-pressed={isOn}
      data-state={isOn ? 'on' : 'off'}
      onClick={(event) => {
        onClick?.(event)
        // The caller's handler may refuse the press, as it can everywhere else.
        if (event.defaultPrevented) return
        setUncontrolled(!isOn)
        onPressedChange?.(!isOn)
      }}
    />
  )
}

export default ToggleButton
