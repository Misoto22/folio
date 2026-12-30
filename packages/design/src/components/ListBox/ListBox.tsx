'use client'

import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check } from '../../icons'
import type { IconComponent } from '../../icons'
import { cn } from '../../lib/cn'
import { CONTROL_BORDER, isInvalid } from '../../lib/control'
import { warnBlankName } from '../../lib/warn'
import { useFieldControl } from '../Field/field-control'
import { useFieldsetDisabled } from '../Fieldset/fieldset-context'

/**
 * How long a pause ends a typed search, in milliseconds. The platform's own
 * lists sit between half a second and a second; shorter than this and a second
 * letter typed slowly starts a new search instead of narrowing the first.
 */
const TYPEAHEAD_RESET_MS = 700

const ENABLED_OPTION = '[role="option"]:not([aria-disabled="true"])'

interface CommonProps
  extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'role' | 'tabIndex'> {
  /**
   * Names the list. Required: a listbox with no name is announced as a count of
   * options and no question. Inside a `Field` with a label, that label is used
   * and this one is not repeated.
   */
  label: string
  /** Submitted once per chosen value. A form reset does not restore the choice. */
  name?: string
  disabled?: boolean
  /** Paints the edge with `--danger` and reflects `aria-invalid`. */
  invalid?: boolean
  /** `ListBoxItem`s, optionally inside `ListBoxSection`s. */
  children: ReactNode
}

interface SingleProps extends CommonProps {
  multiple?: false
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

interface MultipleProps extends CommonProps {
  /**
   * Several at once. Each option then draws a box rather than a bare tick, so
   * the list says how many answers it takes before anyone has given one.
   */
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type ListBoxProps = SingleProps | MultipleProps

interface ListBoxState {
  value: readonly string[]
  isMultiple: boolean
  isDisabled: boolean
  choose: (value: string) => void
}

const ListBoxContext = createContext<ListBoxState | null>(null)

/** The text an option answers to when somebody types. */
function searchText(option: HTMLElement): string {
  const text = option.dataset.textValue ?? option.querySelector('[data-listbox-label]')?.textContent
  return (text ?? '').trim().toLocaleLowerCase()
}

/** True for a key that types a character, as opposed to one that does something. */
function isTyping(event: KeyboardEvent): boolean {
  return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
}

/**
 * A list of options that stays on the page, for choosing one or several.
 *
 * The other half of `Select`. A select hides its options until asked, which is
 * right when the answer matters more than the choices; this leaves them all in
 * view, for a panel whose whole job is the choosing. Past a dozen or so, or when
 * the reader knows the name of what they want, `Combobox` filters.
 *
 * One tab stop. Arrows move between options, Home and End reach the ends, typing
 * jumps to the option that starts that way, and Space or Enter chooses.
 * Moving does NOT choose, unlike `RadioGroup`: a list this long is read by
 * walking down it, and each step would otherwise be a commitment.
 *
 * Focus is real focus on the option, not `aria-activedescendant`, so the browser
 * scrolls it into view and touch screen readers follow it.
 *
 * It has no height of its own. Give it one through `className` and it scrolls.
 *
 * @example
 * <ListBox label="Region" defaultValue="syd" className="max-h-64">
 *   <ListBoxSection label="Asia Pacific">
 *     <ListBoxItem value="syd">Sydney</ListBoxItem>
 *     <ListBoxItem value="nrt" description="Two zones">Tokyo</ListBoxItem>
 *   </ListBoxSection>
 * </ListBox>
 */
export function ListBox(props: ListBoxProps) {
  const {
    label,
    name,
    disabled = false,
    invalid,
    children,
    className,
    multiple,
    value: controlledValue,
    defaultValue,
    // Read off `props` in `commit`, where the union still says which shape it takes.
    onValueChange: _onValueChange,
    onFocus,
    onBlur,
    onKeyDown,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-invalid': ariaInvalid,
    ...rest
  } = props
  const isMultiple = multiple === true
  warnBlankName('ListBox', 'label', label, 'the list is announced with no name')

  const field = useFieldControl()
  const isDisabled = useFieldsetDisabled() || disabled
  const bad = isInvalid(invalid, ariaInvalid)
  const namedBy = ariaLabelledBy ?? (ariaLabel == null ? field?.labelId : undefined)

  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(() => toList(defaultValue))
  const value = controlledValue === undefined ? uncontrolled : toList(controlledValue)

  const commit = (next: string[]) => {
    if (controlledValue === undefined) setUncontrolled(next)
    if (props.multiple === true) props.onValueChange?.(next)
    else props.onValueChange?.(next[0] ?? '')
  }

  const choose = (picked: string) => {
    if (!isMultiple) {
      if (value[0] !== picked) commit([picked])
      return
    }
    commit(value.includes(picked) ? value.filter((entry) => entry !== picked) : [...value, picked])
  }

  const rootRef = useRef<HTMLDivElement>(null)
  const options = () => [...(rootRef.current?.querySelectorAll<HTMLElement>(ENABLED_OPTION) ?? [])]

  // The list is the tab stop while focus is outside it and steps out of the way
  // once an option has focus, so Shift+Tab leaves in one press. Which option to
  // enter on is decided at that moment, from the DOM: a tab stop on the option
  // itself would need to know the first enabled one while rendering, and the
  // server does not.
  const [isInside, setIsInside] = useState(false)
  const search = useRef({ text: '', at: 0 })

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    if (isDisabled) return
    if (event.target !== event.currentTarget) {
      setIsInside(true)
      return
    }
    const all = options()
    const entry = all.find((option) => option.getAttribute('aria-selected') === 'true') ?? all[0]
    entry?.focus()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (!event.currentTarget.contains(event.relatedTarget)) setIsInside(false)
  }

  const typeahead = (key: string, all: HTMLElement[], index: number) => {
    const now = Date.now()
    const isFresh = now - search.current.at > TYPEAHEAD_RESET_MS
    const text = (isFresh ? '' : search.current.text) + key.toLocaleLowerCase()
    search.current = { text, at: now }
    // The same letter again walks through everything that starts with it, which
    // is what every native list does; "aa" is never what was meant.
    const isRepeat = [...text].every((letter) => letter === text[0])
    const wanted = isRepeat ? text[0]! : text
    // A longer search may stay where it is; a single letter always moves on.
    const start = wanted.length === 1 ? index + 1 : Math.max(index, 0)
    const order = [...all.slice(start), ...all.slice(0, start)]
    order.find((option) => searchText(option).startsWith(wanted))?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || isDisabled) return
    const all = options()
    const index = all.findIndex((option) => option.contains(event.target as Node))
    const isSearching =
      search.current.text !== '' && Date.now() - search.current.at <= TYPEAHEAD_RESET_MS

    if (event.key === 'ArrowDown') all[Math.min(index + 1, all.length - 1)]?.focus()
    else if (event.key === 'ArrowUp') all[Math.max(index - 1, 0)]?.focus()
    else if (event.key === 'Home') all[0]?.focus()
    else if (event.key === 'End') all.at(-1)?.focus()
    // A space inside a name being typed is a letter; anywhere else it chooses.
    else if (event.key === 'Enter' || (event.key === ' ' && !isSearching)) all[index]?.click()
    else if (isMultiple && event.key.toLowerCase() === 'a' && (event.ctrlKey || event.metaKey)) {
      const every = all.map((option) => option.dataset.value ?? '')
      const isFull = every.every((entry) => value.includes(entry))
      // Values this press cannot see, on disabled options, are left alone.
      const others = value.filter((entry) => !every.includes(entry))
      commit(isFull ? others : [...others, ...every])
    } else if (isTyping(event)) typeahead(event.key, all, index)
    else return
    event.preventDefault()
  }

  return (
    <div
      {...rest}
      ref={(node) => {
        rootRef.current = node
        if (typeof rest.ref === 'function') return rest.ref(node)
        if (rest.ref) rest.ref.current = node
        return undefined
      }}
      role="listbox"
      tabIndex={isDisabled ? undefined : isInside ? -1 : 0}
      aria-label={namedBy ? undefined : (ariaLabel ?? label)}
      aria-labelledby={namedBy}
      aria-multiselectable={isMultiple || undefined}
      aria-disabled={isDisabled || undefined}
      aria-invalid={bad || undefined}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex w-full flex-col gap-0.5 overflow-y-auto rounded-(--radius-lg) border bg-(--raised) shadow-(--card-shadow) p-1.5 scroll-slim [scrollbar-gutter:auto]',
        bad ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting,
        isDisabled && 'pointer-events-none opacity-(--disabled-opacity)',
        className,
      )}
    >
      <ListBoxContext.Provider value={{ value, isMultiple, isDisabled, choose }}>
        {children}
      </ListBoxContext.Provider>
      {name != null &&
        value.map((entry) => (
          <input key={entry} type="hidden" name={name} value={entry} disabled={isDisabled} />
        ))}
    </div>
  )
}

/** One value or several, as the list both are kept as. An empty string is no choice. */
function toList(value: string | readonly string[] | undefined): readonly string[] {
  if (value === undefined || value === '') return []
  return typeof value === 'string' ? [value] : value
}

export interface ListBoxSectionProps extends ComponentProps<'div'> {
  /** Names the section, and is announced when an option inside it takes focus. */
  label: string
  /** `ListBoxItem`s. */
  children: ReactNode
}

/** A named run of options. The arrow keys walk straight through it. */
export function ListBoxSection({ label, children, className, ...rest }: ListBoxSectionProps) {
  const id = useId()
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={cn('flex flex-col gap-0.5 not-first:mt-2', className)}
      {...rest}
    >
      <span id={id} className="px-2.5 py-1.5 eyebrow text-(--ink-3-aa)">
        {label}
      </span>
      {children}
    </div>
  )
}

export interface ListBoxItemProps extends Omit<ComponentProps<'div'>, 'role' | 'tabIndex'> {
  /** What this option stands for. Unique in the list. */
  value: string
  /** The option's name, and what typing matches. */
  children: ReactNode
  /** A second line. Read out with the name on every step, so keep it to a clause. */
  description?: ReactNode
  /** A glyph before the name. Decorative: the name has to work without it. */
  icon?: IconComponent
  /** Skipped by the arrow keys and by typing, and cannot be chosen. */
  disabled?: boolean
  /**
   * What typing matches against, when the visible name does not start with the
   * word a reader would type.
   */
  textValue?: string
}

/**
 * One option.
 *
 * Takes focus itself, so it must not contain a button or a link: nothing inside
 * an option can be reached by keyboard.
 */
export function ListBoxItem({
  value,
  children,
  description,
  icon: Icon,
  disabled = false,
  textValue,
  className,
  onClick,
  ...rest
}: ListBoxItemProps) {
  const list = useContext(ListBoxContext)
  const isSelected = list?.value.includes(value) === true
  const isDisabled = disabled || list?.isDisabled === true

  return (
    <div
      role="option"
      tabIndex={isDisabled ? undefined : -1}
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      data-value={value}
      data-text-value={textValue}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !isDisabled) list?.choose(value)
      }}
      className={cn(
        // The ring is drawn inside the row: outside, it would cross the rows
        // above and below, which sit closer than its offset.
        'flex min-h-(--control-h-sm) shrink-0 cursor-pointer select-none items-start gap-2.5 rounded-(--radius-row) px-2.5 py-2 text-sm text-(--ink-2) transition-colors duration-(--duration-fast) hover:bg-(--control-fill) hover:text-(--ink) aria-selected:text-(--ink) focus-visible:[outline-offset:calc(var(--focus-w)*-1)] pointer-coarse:min-h-11 pointer-coarse:py-3',
        // A single choice is one row, so the whole row can carry it. Several at
        // once would run together into one grey block, and the boxes say it.
        !list?.isMultiple && 'aria-selected:bg-(--control-fill)',
        // The list dims as a whole when it is the list that is off.
        disabled && !list?.isDisabled && 'pointer-events-none opacity-(--disabled-opacity)',
        className,
      )}
      {...rest}
    >
      <span className="flex h-lh shrink-0 items-center" aria-hidden="true">
        {list?.isMultiple ? (
          <span
            className={cn(
              'grid size-[18px] place-items-center rounded-(--radius-xs) border',
              isSelected
                ? 'border-(--accent) bg-(--accent) text-(--accent-foreground)'
                : 'border-(--control-edge) bg-(--raised)',
            )}
          >
            {isSelected && (
              <Check
                data-folio-animated
                className="size-3 motion-safe:animate-[folio-tick-in_var(--duration-base)_var(--ease)]"
              />
            )}
          </span>
        ) : (
          // Always there, so choosing an option does not shift its name.
          <span className="grid size-3.5 place-items-center">{isSelected && <Check size={14} />}</span>
        )}
      </span>
      {Icon && (
        <span className="flex h-lh shrink-0 items-center text-(--ink-3-aa)">
          <Icon size={16} aria-hidden />
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span data-listbox-label="" className="break-words">
          {children}
        </span>
        {/* Both lines are the option's name, unlike a Checkbox's. There the words
            sit beside the control; here they are its content, and a name that
            leaves out half of what is drawn on a control fails WCAG 2.5.3. The
            space keeps the two from being read as one word. */}
        {description != null && ' '}
        {description != null && (
          <span className="text-xs text-(--ink-3-aa)">{description}</span>
        )}
      </span>
    </div>
  )
}

export default ListBox
