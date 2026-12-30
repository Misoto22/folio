'use client'

import {
  Fragment,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type MouseEvent,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { assignRef } from '../../lib/assign-ref'
import { cn } from '../../lib/cn'
import { isInvalid } from '../../lib/control'
import { setInputValue } from '../../lib/input-value'

export interface InputOTPProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'type' | 'maxLength' | 'size'> {
  value?: string
  defaultValue?: string
  /** Fires with the code as it stands, already stripped of anything it cannot contain. */
  onValueChange?: (value: string) => void
  /**
   * Fires once with the whole code when the last character arrives, typed,
   * pasted or filled in by the phone. Submit from here and nobody has to look
   * for a button.
   */
  onComplete?: (value: string) => void
  /** How many characters the code has. */
  length?: number
  /** Characters per group, with a dash between groups. `3` draws a six-digit code as 3 and 3. */
  groupSize?: number
  /**
   * What the code is made of. `numeric` also brings up the number pad on a
   * phone. Letters keep the case they were typed in.
   */
  characters?: 'numeric' | 'alphanumeric'
  /** Paints the slots with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  /** Classes for the row of slots. */
  className?: string
  ref?: Ref<HTMLInputElement>
}

const REJECTED = { numeric: /[^0-9]/g, alphanumeric: /[^0-9A-Za-z]/g } as const

/** The effect that places the caret must run before paint, and must not warn on a server. */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Keeps the selection on something a slot can show.
 *
 * A caret between two filled slots has nowhere to be drawn, so it becomes a
 * selection of the character after it: typing then replaces that character
 * instead of pushing the rest along.
 */
function settleSelection(input: HTMLInputElement, at: number, length: number) {
  const start = Math.max(0, Math.min(at, input.value.length, length - 1))
  input.setSelectionRange(start, Math.min(start + 1, input.value.length))
}

/**
 * A one-time code, one character to a slot.
 *
 * There is ONE input, laid invisibly over slots that only draw what it holds.
 * Six inputs in a row look the same and break everything a code depends on: a
 * phone fills the message's code into the first box, a paste lands one digit,
 * and a screen reader is given six unnamed fields for one answer.
 *
 * Anything the code cannot contain is dropped, wherever it came from, so
 * `123-456` and `123 456` both paste as `123456`. Full-width digits from a
 * Chinese or Japanese keyboard are taken as the digits they are.
 *
 * It reads left to right in every language, because the code was sent that way.
 *
 * @example
 * <Field label="Verification code" hint="Sent to your phone.">
 *   <InputOTP groupSize={3} onComplete={verify} />
 * </Field>
 */
export function InputOTP({
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  length = 6,
  groupSize,
  characters = 'numeric',
  invalid,
  disabled,
  className,
  ref,
  onChange,
  onKeyDown,
  onSelect,
  onFocus,
  onBlur,
  onClick,
  onPaste,
  'aria-invalid': ariaInvalid,
  ...rest
}: InputOTPProps) {
  const clean = (text: string) =>
    text.normalize('NFKC').replace(REJECTED[characters], '').slice(0, length)

  const [uncontrolled, setUncontrolled] = useState(() => clean(defaultValue))
  const current = clean(value ?? uncontrolled)
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const bad = isInvalid(invalid, ariaInvalid)

  // A change leaves a bare caret where the last keystroke ended.
  useIsomorphicLayoutEffect(() => {
    const input = inputRef.current
    if (!input || input.ownerDocument.activeElement !== input) return
    settleSelection(input, input.selectionStart ?? current.length, length)
  }, [current, length])

  const pressSlot = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event)
    // A second click is a double-click selecting the whole code; leave it be.
    if (event.detail > 1) return
    const slots = [...(rowRef.current?.querySelectorAll('[data-slot-index]') ?? [])]
    const index = slots.findIndex((slot) => event.clientX <= slot.getBoundingClientRect().right)
    settleSelection(event.currentTarget, index === -1 ? length : index, length)
  }

  const moveBetweenSlots = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return
    const input = event.currentTarget
    const at = input.selectionStart ?? 0
    // The platform would first collapse the one-character selection, so an
    // arrow would take two presses to reach the next slot.
    const target = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      ArrowUp: 0,
      Home: 0,
      ArrowDown: length,
      End: length,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    settleSelection(input, target, length)
  }

  const isActive = (index: number) => {
    if (!selection) return false
    if (selection.start === selection.end) return index === Math.min(selection.start, length - 1)
    return index >= selection.start && index < selection.end
  }

  return (
    <div
      ref={rowRef}
      dir="ltr"
      className={cn(
        'group relative flex w-fit max-w-full items-center gap-1 sm:gap-2',
        'has-disabled:pointer-events-none has-disabled:opacity-(--disabled-opacity)',
        className,
      )}
    >
      {Array.from({ length }, (_, index) => (
        <Fragment key={index}>
          {groupSize !== undefined && index > 0 && index % groupSize === 0 && (
            <span aria-hidden className="h-px w-2 shrink-0 bg-(--control-edge)" />
          )}
          <span
            aria-hidden
            data-slot-index={index}
            data-active={isActive(index) || undefined}
            className={cn(
              'grid h-(--control-h-md) w-(--control-h-md) min-w-0 shrink place-items-center rounded-(--radius) border bg-(--field-fill) data-active:bg-(--field-fill-focus) text-lg leading-none font-semibold text-(--ink) tabular-nums transition-colors duration-(--duration-fast)',
              'data-active:[outline:var(--focus-w)_solid_var(--focus)] data-active:[outline-offset:-1px]',
              bad
                ? 'border-(--danger)'
                : 'border-(--field-edge) group-hover:border-(--field-edge-hover) data-active:border-(--field-edge-focus)',
            )}
          >
            {current[index] ? (
              <span
                // The digit is the key, so typing over a slot is an arrival too.
                key={current[index]}
                data-folio-animated
                className="motion-safe:animate-[folio-digit-in_var(--duration-settle)_var(--spring)]"
              >
                {current[index]}
              </span>
            ) : (
              // Steady, not blinking: the ring already moves, and a caret that
              // flashes is one more animation to switch off.
              isActive(index) && <span className="h-5 w-px bg-(--ink)" />
            )}
          </span>
        </Fragment>
      ))}
      <input
        ref={(node) => {
          inputRef.current = node
          return assignRef(ref, node)
        }}
        type="text"
        inputMode={characters === 'numeric' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        // No maxLength: the browser would cut a pasted "123-456" to six
        // characters before the dash could be dropped. `pattern` is what tells
        // a form that half a code is not one.
        pattern={characters === 'numeric' ? `[0-9]{${length}}` : `[0-9A-Za-z]{${length}}`}
        disabled={disabled}
        value={current}
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        onChange={(event) => {
          const next = clean(event.target.value)
          // So a form library reading the event sees the code, not the dash.
          if (event.target.value !== next) event.target.value = next
          if (value === undefined) setUncontrolled(next)
          if (next !== current) {
            onValueChange?.(next)
            if (next.length === length) onComplete?.(next)
          }
          onChange?.(event)
        }}
        onPaste={(event) => {
          onPaste?.(event)
          if (event.defaultPrevented) return
          event.preventDefault()
          const input = event.currentTarget
          const pasted = clean(event.clipboardData.getData('text'))
          if (pasted === '') return
          const start = input.selectionStart ?? current.length
          const end = input.selectionEnd ?? start
          // A whole code replaces whatever is there; a fragment goes in place.
          const next =
            pasted.length === length
              ? pasted
              : clean(current.slice(0, start) + pasted + current.slice(end))
          setInputValue(input, next)
          settleSelection(input, pasted.length === length ? length : start + pasted.length, length)
        }}
        onFocus={(event) => {
          settleSelection(event.currentTarget, current.length, length)
          onFocus?.(event)
        }}
        onSelect={(event) => {
          const { selectionStart, selectionEnd } = event.currentTarget
          setSelection({ start: selectionStart ?? 0, end: selectionEnd ?? 0 })
          onSelect?.(event)
        }}
        onBlur={(event) => {
          setSelection(null)
          onBlur?.(event)
        }}
        onClick={pressSlot}
        onKeyDown={moveBetweenSlots}
        // The text is transparent, not the element: a phone offers "Paste" only
        // on an input it considers visible. Autofill is the exception, because
        // the browser's own fill would paint over the slots.
        className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent autofill:opacity-0"
        {...rest}
      />
    </div>
  )
}

export default InputOTP
