'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { Check, ChevronDown, X } from '../../icons'
import { assignRef } from '../../lib/assign-ref'
import { cn } from '../../lib/cn'
import {
  CONTROL_GROUP,
  CONTROL_GROUP_BORDER,
  CONTROL_GROUP_QUIET,
  CONTROL_INNER,
  isInvalid,
  type ControlVariant,
} from '../../lib/control'
import { OPTION_ROW, OPTION_TICK } from '../../lib/option-row'
import { warnBlankName } from '../../lib/warn'
import type { ComboboxOption } from '../Combobox/Combobox'
import { useFieldControl } from '../Field/field-control'
import { Popover, PopoverAnchor, PopoverContent } from '../Popover/Popover'
import { Spinner } from '../Spinner/Spinner'

/** What a row is doing, for `renderOption`. */
export interface AutocompleteRowState {
  /** It is the value of the field. */
  selected: boolean
  /** Enter would choose it. */
  highlighted: boolean
}

export interface AutocompleteProps {
  options: ComboboxOption[]
  /** Names the field and its list. Inside a `Field` with a label, that label names the field. */
  label: string
  /** The chosen option's `value`. An empty string is no choice. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The text in the field. Leave it out and the field keeps its own, starting from the choice's label. */
  inputValue?: string
  /** Fires with every change of the text: typing, choosing, and the return to the choice's label. */
  onInputValueChange?: (text: string) => void
  /**
   * Pass `false` when `options` are already the matches, from a server or an
   * index of your own. Otherwise the typed text is looked for in each option's
   * label, description and keywords.
   */
  shouldFilter?: boolean
  /** Draws the inside of a row. The option's `label` is still what the field prints and a screen reader hears. */
  renderOption?: (option: ComboboxOption, state: AutocompleteRowState) => ReactNode
  /** Stands under the list and does not scroll with it, such as how many more there are. */
  footer?: ReactNode
  /** Shown when nothing matches. Say what WOULD match. */
  emptyMessage?: ReactNode
  /** Opens the list as the field takes the focus, rather than at the first key. */
  openOnFocus?: boolean
  /**
   * Points at the first match while typing, so Enter takes it. Pass `false` and
   * a row is lit only by the arrow keys or the pointer.
   */
  autoHighlight?: boolean
  /**
   * Draws a chevron at the end of the field, which opens and closes the list.
   * The clear button takes its place while there is something to clear.
   */
  showChevron?: boolean
  /** Distance from the field to the list, in px. */
  sideOffset?: number
  /** Lets an emptied field mean no choice, and offers a button that empties it. */
  clearable?: boolean
  /** Names the clear button. Defaults to "Clear" and the `label`. */
  clearLabel?: string
  /** Says that options are on their way, over the ones already there. */
  loading?: boolean
  loadingMessage?: string
  placeholder?: string
  /** `quiet` is a tint with no edge, for a field on a ground of its own. */
  variant?: ControlVariant
  /** Submits the choice with an enclosing form. Nothing chosen sends nothing. */
  name?: string
  disabled?: boolean
  /** Paints the resting border with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  /** Classes for the box that draws the edge. */
  className?: string
  /** The input's id. A `Field` sets it. */
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-required'?: boolean
  ref?: Ref<HTMLInputElement>
}

const matches = (option: ComboboxOption, text: string) => {
  const words = text.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const haystack = [option.label, option.description, ...(option.keywords ?? [])].join(' ').toLocaleLowerCase()
  return words.every((word) => haystack.includes(word))
}

/**
 * A field that finds its answer in a list as it is typed.
 *
 * `Combobox` is a button that opens a filter; here the field IS the filter. It
 * suits a long list the reader already knows a word of, such as an occupation,
 * an airport or a street. The answer is still one of the options: text that was
 * typed and not chosen goes back to the last choice when the field is left.
 *
 * The focus never leaves the input. The highlight moves through
 * `aria-activedescendant`, so what was typed stays editable the whole time.
 *
 * For options from a server, hand over the matches as `options`, set
 * `shouldFilter={false}` and search from `onInputValueChange`.
 *
 * @example
 * <Autocomplete label="Occupation" options={OCCUPATIONS} placeholder="Type a job title" />
 */
export function Autocomplete({
  options,
  label,
  value,
  defaultValue = '',
  onValueChange,
  inputValue,
  onInputValueChange,
  shouldFilter = true,
  renderOption,
  footer,
  emptyMessage = 'Nothing matches.',
  openOnFocus = true,
  autoHighlight = true,
  showChevron = false,
  sideOffset = 6,
  clearable = false,
  clearLabel = `Clear ${label}`,
  loading = false,
  loadingMessage = 'Loading…',
  placeholder,
  variant = 'default',
  name,
  disabled = false,
  invalid,
  className,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  ref,
}: AutocompleteProps) {
  warnBlankName('Autocomplete', 'label', label, 'the field is announced with no name')
  const field = useFieldControl()
  const generated = useId()
  const inputId = id ?? generated
  const listId = `${generated}-list`
  const bad = isInvalid(invalid, ariaInvalid)

  const input = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  // What has been typed since the last choice, or null while the field shows it.
  const [draft, setDraft] = useState<string | null>(null)
  const [highlighted, setHighlighted] = useState<string | null>(null)
  // The choice as it was last seen, since a search replaces the options it was in.
  const [remembered, setRemembered] = useState<ComboboxOption | null>(null)

  const current = value ?? uncontrolled
  const chosen =
    options.find((option) => option.value === current) ??
    (remembered?.value === current ? remembered : undefined)
  const chosenText = chosen?.label ?? ''
  const text = inputValue ?? draft ?? chosenText
  /** The clear button and the chevron share one place, and the button has it first. */
  const canClear = clearable && text !== '' && !disabled

  const shown = shouldFilter && draft ? options.filter((option) => matches(option, draft)) : options
  const usable = shown.filter((option) => !option.disabled)
  // Typing points at the first match. Opening points at the choice, or at nothing.
  const active =
    usable.find((option) => option.value === highlighted) ??
    (draft ? (autoHighlight ? usable[0] : undefined) : usable.find((option) => option.value === current))
  const rowId = (option: ComboboxOption) => `${listId}-${shown.indexOf(option)}`

  const groups: { name: string | undefined; items: ComboboxOption[] }[] = []
  for (const option of shown) {
    const last = groups.at(-1)
    if (last && last.name === option.group) last.items.push(option)
    else groups.push({ name: option.group, items: [option] })
  }

  const activeValue = active?.value
  useEffect(() => {
    if (!isOpen || activeValue === undefined) return
    const row = list.current?.querySelector<HTMLElement>('[data-highlighted]')
    if (!row || !list.current) return
    // By hand: `scrollIntoView` would move the page as well as the list.
    const [frame, at] = [list.current.getBoundingClientRect(), row.getBoundingClientRect()]
    if (at.top < frame.top) list.current.scrollTop -= frame.top - at.top
    else if (at.bottom > frame.bottom) list.current.scrollTop += at.bottom - frame.bottom
  }, [isOpen, activeValue])

  const show = () => {
    if (disabled || isOpen) return
    setHighlighted(null)
    setIsOpen(true)
  }

  const commit = (next: string) => {
    if (next === current) return
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  /** Puts the field back to saying what is chosen. */
  const rest = (label: string) => {
    setIsOpen(false)
    setDraft(null)
    if (label !== text) onInputValueChange?.(label)
  }

  const choose = (option: ComboboxOption) => {
    setRemembered(option)
    commit(option.value)
    rest(option.label)
  }

  const leave = () => {
    if (clearable && draft === '') {
      commit('')
      rest('')
    } else rest(chosenText)
  }

  const type = (next: string) => {
    if (chosen) setRemembered(chosen)
    setDraft(next)
    setHighlighted(null)
    setIsOpen(true)
    onInputValueChange?.(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter that ends an IME composition is choosing a word, not a row.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) return show()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const at = active ? usable.indexOf(active) : step > 0 ? -1 : usable.length
      const next = usable[(at + step + usable.length) % usable.length]
      if (next) setHighlighted(next.value)
    } else if (event.key === 'Enter' && isOpen) {
      // Never a submit: with the list open, Enter answers the list.
      event.preventDefault()
      if (active) choose(active)
    }
  }

  const row = (option: ComboboxOption) => {
    const state = { selected: option.value === current, highlighted: option === active }
    return (
      <div
        key={option.value}
        id={rowId(option)}
        role="option"
        aria-label={renderOption ? option.label : undefined}
        aria-selected={state.selected}
        aria-disabled={option.disabled || undefined}
        data-highlighted={state.highlighted || undefined}
        onPointerMove={() => !option.disabled && !state.highlighted && setHighlighted(option.value)}
        onClick={() => !option.disabled && choose(option)}
        className={cn(OPTION_ROW, '[--option-h:var(--row-h,var(--control-h-md))] data-[highlighted]:bg-(--control-fill) data-[highlighted]:text-(--ink) aria-disabled:pointer-events-none aria-disabled:opacity-(--disabled-opacity)')}
      >
        {renderOption ? (
          renderOption(option, state)
        ) : (
          <>
            {option.description === undefined ? (
              option.label
            ) : (
              <span className="flex min-w-0 flex-col gap-0.5">
                {option.label}
                <span className="text-xs text-(--ink-3-aa)">{option.description}</span>
              </span>
            )}
            <span className={OPTION_TICK}>{state.selected && <Check aria-hidden />}</span>
          </>
        )}
      </div>
    )
  }

  return (
    <Popover open={isOpen} onOpenChange={(next) => !next && leave()}>
      <PopoverAnchor asChild>
        <div
          ref={box}
          className={cn(
            CONTROL_GROUP,
            bad ? CONTROL_GROUP_BORDER.invalid : CONTROL_GROUP_BORDER.resting,
            variant === 'quiet' && !bad && CONTROL_GROUP_QUIET,
            className,
          )}
        >
          <input
            ref={(node) => {
              input.current = node
              assignRef(ref, node)
            }}
            id={inputId}
            data-control=""
            type="text"
            role="combobox"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            aria-activedescendant={isOpen && active ? rowId(active) : undefined}
            aria-label={field?.labelId == null ? label : undefined}
            aria-labelledby={field?.labelId}
            aria-describedby={describedBy}
            aria-invalid={bad || undefined}
            aria-required={ariaRequired}
            disabled={disabled}
            placeholder={placeholder}
            value={text}
            onChange={(event) => type(event.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => openOnFocus && show()}
            onClick={show}
            onBlur={(event) => {
              // Another window took the focus. The reader is coming back.
              if (document.activeElement !== event.target) leave()
            }}
            className={cn(CONTROL_INNER, canClear ? 'pe-10' : showChevron && 'pe-7')}
          />
          {canClear && (
            <button
              type="button"
              aria-label={clearLabel}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                commit('')
                rest('')
                input.current?.focus()
              }}
              className="absolute inset-y-0 end-1.5 my-auto grid size-7 place-items-center rounded-(--radius-control) text-(--ink-3-aa) pressable before:absolute before:-inset-2 hover:bg-(--control-fill) hover:text-(--ink)"
            >
              <X size={14} aria-hidden />
            </button>
          )}
          {showChevron && !canClear && (
            // Not a stop for the keyboard: the arrow keys open the same list.
            <span
              aria-hidden
              onMouseDown={(event) => {
                event.preventDefault()
                if (isOpen) return leave()
                input.current?.focus()
                show()
              }}
              data-slot="chevron"
              className={cn(
                'absolute inset-y-0 end-0 flex cursor-pointer items-center pe-(--select-pe,0.5rem) text-(--ink-3-aa) hover:text-(--ink)',
                disabled && 'pointer-events-none',
              )}
            >
              <ChevronDown
                size={16}
                className={cn('shrink-0 transition-transform duration-(--duration-settle) ease-(--spring)', isOpen && 'rotate-180')}
              />
            </span>
          )}
          {name !== undefined && current !== '' && (
            <input type="hidden" name={name} value={current} disabled={disabled} />
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        // A box for the list and what stands around it, not a dialog.
        role="presentation"
        label={label}
        aria-label={undefined}
        align="start"
        sideOffset={sideOffset}
        className="flex w-(--list-w,var(--radix-popover-trigger-width)) min-w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) flex-col overflow-hidden rounded-(--list-radius,var(--radius-lg)) p-0 [--pop-from:var(--list-from)]"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        // The field is outside the panel and still part of it.
        onPointerDownOutside={(event) => {
          if (box.current?.contains(event.target as Node)) event.preventDefault()
        }}
        // The field's own blur answers this, and answering twice would commit twice.
        onFocusOutside={(event) => event.preventDefault()}
        // A press on a row, the scrollbar or the footer keeps the focus in the field.
        onMouseDown={(event) => event.preventDefault()}
      >
        <div role="status" className="empty:hidden">
          {loading ? (
            <span className="flex items-center gap-2.5 px-4 py-3 text-sm text-(--ink-3-aa)">
              <Spinner size="sm" label={null} />
              {loadingMessage}
            </span>
          ) : (
            shown.length === 0 && (
              <span className="block px-4 py-6 text-center text-sm text-(--ink-3-aa)">{emptyMessage}</span>
            )
          )}
        </div>
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label={label}
          className={cn('max-h-72 min-h-0 overflow-y-auto overscroll-contain p-1.5 scroll-slim', shown.length === 0 && 'hidden')}
        >
          {groups.map((group, index) =>
            group.name === undefined ? (
              group.items.map(row)
            ) : (
              <div key={group.name + index} role="group" aria-labelledby={`${listId}-group-${index}`}>
                <div id={`${listId}-group-${index}`} className="px-2.5 py-1.5 eyebrow text-(--ink-3-aa)">
                  {group.name}
                </div>
                {group.items.map(row)}
              </div>
            ),
          )}
        </div>
        {footer != null && (
          <div className="shrink-0 border-t border-(--rule) px-4 py-2.5 text-xs text-(--ink-3-aa)">{footer}</div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export default Autocomplete
