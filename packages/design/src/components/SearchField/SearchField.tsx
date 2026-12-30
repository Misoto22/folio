'use client'

import { useRef } from 'react'
import { Search, X } from '../../icons'
import { assignRef } from '../../lib/assign-ref'
import { cn } from '../../lib/cn'
import { setInputValue } from '../../lib/input-value'
import { InputGroup, type InputGroupProps } from '../InputGroup/InputGroup'

export interface SearchFieldProps
  extends Omit<InputGroupProps, 'type' | 'prefix' | 'action' | 'onSubmit' | 'value' | 'defaultValue'> {
  value?: string
  defaultValue?: string
  /** Fires with the text on every change, clearing included. Raw `onChange` still fires with the event. */
  onValueChange?: (value: string) => void
  /**
   * Fires with the text when Enter is pressed, and stops an enclosing form from
   * submitting. Leave it off and Enter submits the form, as in any other field.
   */
  onSubmit?: (value: string) => void
  /** Fires after the text is emptied by the button or by Escape. */
  onClear?: () => void
  /** Names the clear button. */
  clearLabel?: string
}

/**
 * A field for finding something.
 *
 * What it adds to an `Input` is the way back out. A filtered list has to be
 * easy to unfilter, so there is a button that empties the field and Escape does
 * the same; both leave the caret where it was, ready for the next attempt.
 *
 * Enter and Escape are ignored while an input method is composing. Without that
 * a reader writing Chinese or Japanese has the search run on the key that
 * accepts a word.
 *
 * It does no searching and draws no results. For results in a panel use
 * `Command`; for choosing one value from a list use `Combobox`.
 *
 * @example
 * <SearchField aria-label="Search projects" onValueChange={setQuery} />
 * @example
 * <Field label="Order number"><SearchField onSubmit={lookUp} /></Field>
 */
export function SearchField({
  onValueChange,
  onSubmit,
  onClear,
  clearLabel = 'Clear search',
  // A space, never nothing: `:placeholder-shown` is how the clear button knows
  // the field is empty, and it matches only a field that has a placeholder.
  placeholder = ' ',
  disabled,
  className,
  ref,
  onChange,
  onKeyDown,
  ...rest
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const clear = () => {
    const input = inputRef.current
    if (!input) return
    setInputValue(input, '')
    input.focus()
    onClear?.()
  }

  return (
    <InputGroup
      ref={(node) => {
        inputRef.current = node
        return assignRef(ref, node)
      }}
      type="search"
      disabled={disabled}
      enterKeyHint="search"
      autoComplete="off"
      placeholder={placeholder}
      prefix={<Search size={16} aria-hidden />}
      onChange={(event) => {
        onValueChange?.(event.target.value)
        onChange?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.nativeEvent.isComposing) return
        if (event.key === 'Enter' && onSubmit) {
          event.preventDefault()
          onSubmit(event.currentTarget.value)
        }
        if (event.key === 'Escape' && event.currentTarget.value !== '' && !event.currentTarget.readOnly) {
          event.preventDefault()
          clear()
        }
      }}
      // Read in CSS rather than from state, so it is right in server-rendered
      // HTML and after a form reset, neither of which tells React anything.
      className={cn(
        '[&_input::-webkit-search-cancel-button]:appearance-none has-[[data-control]:placeholder-shown]:[&_[data-clear]]:hidden has-[[data-control][readonly]]:[&_[data-clear]]:hidden',
        className,
      )}
      action={
        <button
          type="button"
          data-clear=""
          disabled={disabled}
          aria-label={clearLabel}
          onClick={clear}
          className="relative grid size-(--control-h-sm) place-items-center rounded-(--radius-control) text-(--ink-3-aa) transition-colors duration-(--duration-fast) before:absolute before:-inset-1 hover:bg-(--control-fill) hover:text-(--ink)"
        >
          <X size={16} aria-hidden />
        </button>
      }
      {...rest}
    />
  )
}

export default SearchField
