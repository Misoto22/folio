'use client'

import { ArrowLeftRight, Minus, Plus } from '../../icons'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_BASE, CONTROL_BORDER, CONTROL_QUIET, isInvalid, type ControlVariant } from '../../lib/control'
import { clampToRange, parseNumber, snapToStep } from '../../lib/numeric'
import { useFieldControl } from '../Field/field-control'

/**
 * Pixels of travel per step while scrubbing.
 *
 * Four is the number a pointer reads as "one notch". At one or two the value
 * runs away from the hand; past about eight the gesture stops feeling like it
 * is driving anything and a reader goes back to typing.
 */
const PX_PER_STEP = 4

/** How much Shift multiplies a scrub by, and what Page Up is worth. Ten, as in every drawing tool. */
const COARSE = 10

/** How long a stepper is held before it starts repeating, and how fast it then goes. */
const REPEAT_AFTER_MS = 400
const REPEAT_EVERY_MS = 60

export interface NumberFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'type'> {
  value?: number
  defaultValue?: number
  /** Fires with the parsed number. Raw `onChange` still fires with the event. */
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  /** The increment for the arrows and for one notch of a scrub. */
  step?: number
  /**
   * A unit drawn inside the end of the field — `%`, `px`, `ms`.
   *
   * The field reserves a fixed slot for it, so keep it to about four
   * characters; a longer one runs under a long number. It is announced through
   * `aria-describedby` as well as drawn, because a unit nobody hears turns
   * "300" into a number with no dimension.
   */
  unit?: string
  /**
   * A grip at the start of the field that changes the value as it is dragged.
   *
   * The reason to reach for this over `<Input type="number">`: a value that is
   * being TUNED — a duration, a weight, an offset — is found by sweeping through
   * neighbouring values, not by typing candidates one at a time. Shift
   * multiplies the travel by ten.
   *
   * On unless `steppers` is, since the two are different answers to the same
   * hand.
   *
   * Pointer only, and `aria-hidden` for that reason: the same journey on a
   * keyboard is the arrow keys on the field itself, which the platform already
   * provides. Turn it off where the number is a quantity rather than a setting
   * — a line item's quantity is chosen, not swept to.
   */
  scrub?: boolean
  /**
   * A minus and a plus button at the end of the field.
   *
   * For a number that is CHOSEN and stays small: seats, guests, copies. One
   * press is one step, and holding repeats. They are also the way through for a
   * finger, which has no arrow keys and finds the grip hard to stop on a value.
   *
   * `split` puts the minus at the start and the plus at the end, with the number
   * between them. It is the better one for a thumb, and for a short field that
   * holds nothing but a count.
   */
  steppers?: boolean | 'split'
  /** `quiet` is a tint with no edge, for a field on a ground of its own. */
  variant?: ControlVariant
  /** Names the minus button. The field's own label is announced after it. */
  decrementLabel?: string
  /** Names the plus button. The field's own label is announced after it. */
  incrementLabel?: string
  /** Paints the resting border with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

/**
 * A number, typed or swept to.
 *
 * `Input` with `type="number"` is a box that happens to reject letters. This is
 * the control for a number that has a RANGE and a sensible increment: the
 * arrows step it, the grip sweeps it, and `min`, `max` and `step` are honoured
 * on the way out rather than merely announced.
 *
 * Reach for `Slider` instead when the position along the range is the
 * information — a volume, a confidence, anything a reader judges by where the
 * thumb sits. Reach for this when the digits are. A slider that also has to be
 * exact is a `Slider` with `editable`, not one of these beside it.
 *
 * **Clamping happens when the field is left, not while it is being typed.** A
 * minimum of 10 would otherwise make 50 unreachable: the `5` is clamped up to
 * 10 before the `0` arrives. So `onValueChange` can report a number outside the
 * range mid-keystroke, and the value that settles is always inside it.
 *
 * The native spinner buttons are hidden — they are three different controls in
 * three browsers, and none of them is this system's. The grip replaces them for
 * a value that is tuned, `steppers` for one that is counted, and the arrow keys
 * were always the keyboard's answer.
 *
 * @example
 * <Field label="Line height"><NumberField defaultValue={1.5} min={1} max={3} step={0.1} /></Field>
 * @example
 * <Field label="Timeout"><NumberField defaultValue={30} min={0} max={600} unit="s" /></Field>
 * @example
 * <Field label="Seats"><NumberField defaultValue={2} min={1} max={20} steppers /></Field>
 */
export function NumberField({
  value,
  defaultValue,
  onValueChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  unit,
  steppers = false,
  variant = 'default',
  scrub = !steppers,
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  invalid,
  disabled,
  className,
  ref,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...rest
}: NumberFieldProps) {
  const bad = isInvalid(invalid, ariaInvalid)
  const unitId = useId()
  const isSplit = steppers === 'split'
  const isPaired = steppers === true

  const [uncontrolled, setUncontrolled] = useState<number>(
    defaultValue ?? (Number.isFinite(min) ? min : 0),
  )
  const current = value ?? uncontrolled

  // Non-null only while the box is being typed into. The field shows the draft
  // verbatim then, so a half-typed "1." or "-" survives to the next keystroke
  // instead of being rewritten into a number the moment it parses.
  //
  // Mirrored into a ref because Escape has to clear it and then blur the field
  // in the SAME event: `setDraft(null)` has not been applied by the time the
  // blur handler runs, so a handler reading the state variable would still see
  // the abandoned text and commit it.
  const [draft, setDraft] = useState<string | null>(null)
  const draftRef = useRef<string | null>(null)
  const setDraftText = (text: string | null) => {
    draftRef.current = text
    setDraft(text)
  }

  const emit = (next: number) => {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  /** Reconciles a number with the range and the step, then commits it. */
  const settle = (next: number) => emit(clampToRange(snapToStep(next, step, Number.isFinite(min) ? min : 0), min, max))

  // What the value was when the box gained focus, so Escape has something to
  // go back to: the raw emits above have already moved it by then.
  const entry = useRef(current)

  const drag = useRef<{ pointerId: number; startX: number; startValue: number; sign: 1 | -1 } | null>(null)

  const startScrub = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0 || disabled) return
    // Otherwise the gesture selects the text of the field it is dragging over.
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startValue: current,
      // A scrub is spatial, so it follows the reading direction the way the
      // slider's own track does: in an RTL page, more is to the left.
      sign: getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1,
    }
  }

  const moveScrub = (event: PointerEvent<HTMLSpanElement>) => {
    const state = drag.current
    if (!state || state.pointerId !== event.pointerId) return
    const notches = Math.round((event.clientX - state.startX) / PX_PER_STEP) * state.sign
    settle(state.startValue + notches * step * (event.shiftKey ? COARSE : 1))
  }

  /** Moves by whole steps from the value as it is now, whatever has been typed. */
  const stepBy = (steps: number) => {
    settle(current + steps * step)
    setDraftText(null)
  }

  const endScrub = (event: PointerEvent<HTMLSpanElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    drag.current = null
  }

  return (
    <div className={cn('relative w-full', disabled && 'opacity-(--disabled-opacity)', className)}>
      <input
        ref={ref}
        type="number"
        inputMode="decimal"
        disabled={disabled}
        value={draft ?? String(current)}
        min={Number.isFinite(min) ? min : undefined}
        max={Number.isFinite(max) ? max : undefined}
        step={step}
        aria-describedby={[describedBy, unit ? unitId : null].filter(Boolean).join(' ') || undefined}
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        onFocus={(event) => {
          entry.current = current
          onFocus?.(event)
        }}
        onChange={(event) => {
          setDraftText(event.target.value)
          // The raw number, unclamped — see the note on the component.
          const parsed = parseNumber(event.target.value)
          if (parsed !== null) emit(parsed)
          onChange?.(event)
        }}
        onBlur={(event) => {
          const text = draftRef.current
          const parsed = text === null ? null : parseNumber(text)
          if (parsed !== null) settle(parsed)
          setDraftText(null)
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            const text = draftRef.current
            const parsed = text === null ? null : parseNumber(text)
            if (parsed !== null) settle(parsed)
            setDraftText(null)
          }
          if ((event.key === 'PageUp' || event.key === 'PageDown') && !event.currentTarget.readOnly) {
            // The page would scroll out from under the field otherwise.
            event.preventDefault()
            stepBy(event.key === 'PageUp' ? COARSE : -COARSE)
          }
          if (event.key === 'Escape') {
            emit(entry.current)
            setDraftText(null)
            event.currentTarget.blur()
          }
          onKeyDown?.(event)
        }}
        className={cn(
          CONTROL_BASE,
          bad ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting,
          variant === 'quiet' && !bad && CONTROL_QUIET,
          'min-h-(--number-h,var(--field-h,var(--control-h-md))) py-(--number-py,var(--field-py)) tabular-nums',
          // Full literal strings: Tailwind only emits what it can read here.
          scrub && 'ps-9',
          isSplit && 'ps-[calc(--spacing(10)+var(--field-px))] pe-[calc(--spacing(10)+var(--field-px))]',
          isSplit && scrub && 'ps-19',
          isSplit && unit && 'pe-20',
          unit && !steppers && 'pe-12',
          isPaired && !unit && 'pe-[calc(var(--control-h-md)*2)]',
          isPaired && unit && 'pe-[calc(var(--control-h-md)*3)]',
          // Three browsers, three spinners, none of them this system's.
          '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
        )}
        {...rest}
      />
      {scrub && (
        <span
          // Not a button: it commits nothing, has no keyboard journey of its
          // own, and announcing it would give a reader a control that does
          // nothing when they press it. The arrow keys on the field are the
          // keyboard's path to the same values.
          aria-hidden="true"
          onPointerDown={startScrub}
          onPointerMove={moveScrub}
          onPointerUp={endScrub}
          onPointerCancel={endScrub}
          className={cn(
            'absolute inset-y-0 z-1 flex touch-none select-none items-center ps-2.5 text-(--ink-3-aa) transition-colors duration-(--duration-fast)',
            isSplit ? 'start-10' : 'start-0',
            disabled ? 'pointer-events-none' : 'cursor-ew-resize hover:text-(--ink)',
          )}
        >
          <ArrowLeftRight className="size-4" aria-hidden />
        </span>
      )}
      {unit && (
        <span
          id={unitId}
          className={cn(
            'pointer-events-none absolute inset-y-0 z-1 flex items-center text-sm text-(--ink-3-aa)',
            isPaired ? 'end-[calc(var(--control-h-md)*2)] pe-2' : isSplit ? 'end-10 pe-3' : 'end-0 pe-3',
          )}
        >
          {unit}
        </span>
      )}
      {steppers && (
        // No box of its own when split, so each button is placed by the field.
        <span className={isSplit ? 'contents' : 'absolute inset-y-0 end-0 flex items-center'}>
          <Stepper
            edge={isSplit ? 'start' : undefined}
            label={decrementLabel}
            disabled={disabled || rest.readOnly || current <= min}
            onStep={() => stepBy(-1)}
          >
            <Minus size={16} aria-hidden />
          </Stepper>
          <Stepper
            edge={isSplit ? 'end' : undefined}
            label={incrementLabel}
            disabled={disabled || rest.readOnly || current >= max}
            onStep={() => stepBy(1)}
          >
            <Plus size={16} aria-hidden />
          </Stepper>
        </span>
      )}
    </div>
  )
}

/**
 * One end of the pair. Repeats while it is held.
 *
 * Out of the tab order, as the ARIA spinbutton pattern asks: the arrow keys on
 * the field do the same thing, and two more stops per number is a slow form.
 */
function Stepper({
  edge,
  label,
  disabled,
  onStep,
  children,
}: {
  /** Which end of the field it fills. Left out, it is one of a pair at the end. */
  edge?: 'start' | 'end'
  label: string
  disabled?: boolean
  onStep: () => void
  children: ReactNode
}) {
  const id = useId()
  const field = useFieldControl()
  // What a repeat reads each time round, so it steps from the value as it now
  // is and stops at the end of the range.
  const latest = useRef({ onStep, disabled })
  useEffect(() => {
    latest.current = { onStep, disabled }
  })

  // A press that already stepped still ends in a click, which must not step
  // again. A click with no press before it is a screen reader's.
  const pressed = useRef(false)
  const stopRepeat = useRef<(() => void) | null>(null)
  useEffect(() => () => stopRepeat.current?.(), [])

  const startRepeat = () => {
    stopRepeat.current?.()
    let every: ReturnType<typeof setInterval> | undefined
    const after = setTimeout(() => {
      every = setInterval(() => {
        if (latest.current.disabled) stop()
        else latest.current.onStep()
      }, REPEAT_EVERY_MS)
    }, REPEAT_AFTER_MS)
    // On the window, because the button that reaches the end of the range is
    // disabled under the finger and never hears it lift.
    const stop = () => {
      clearTimeout(after)
      clearInterval(every)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      stopRepeat.current = null
      // After the click that this same release is about to send.
      setTimeout(() => {
        pressed.current = false
      })
    }
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    stopRepeat.current = stop
  }

  return (
    <button
      type="button"
      data-slot="stepper"
      id={id}
      tabIndex={-1}
      disabled={disabled}
      aria-label={label}
      aria-labelledby={field?.labelId ? `${id} ${field.labelId}` : undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        // Keeps focus where it is, so a phone does not raise its keyboard.
        event.preventDefault()
        pressed.current = true
        startRepeat()
        onStep()
      }}
      onPointerLeave={() => stopRepeat.current?.()}
      onClick={() => {
        if (!pressed.current) onStep()
      }}
      // A long press opens a menu on a phone, in the middle of the repeat.
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'group grid h-full touch-manipulation select-none place-items-center text-(--stepper-ink,var(--ink-2)) disabled:pointer-events-none disabled:text-(--stepper-ink,var(--ink-3-aa)) disabled:opacity-(--disabled-opacity)',
        edge === undefined && 'w-(--control-h-md)',
        // The whole end of the field is the button, parted from the number by a hairline.
        edge && 'absolute inset-y-0 z-1 w-10 border-(--field-rule,var(--field-edge)) transition-colors duration-(--duration-fast) hover:text-(--ink) active:bg-(--stepper-press,var(--control-fill))',
        edge === 'start' && 'start-0 rounded-s-(--radius-input) border-e',
        edge === 'end' && 'end-0 rounded-e-(--radius-input) border-s',
      )}
    >
      {edge ? (
        children
      ) : (
        <span className="grid size-[calc(var(--control-h-sm)-0.25rem)] place-items-center rounded-(--radius-control) transition-colors duration-(--duration-fast) group-hover:bg-(--control-fill) group-active:bg-(--control-fill-hover)">
          {children}
        </span>
      )}
    </button>
  )
}

export default NumberField
