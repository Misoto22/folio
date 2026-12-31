'use client'

import { Check, ChevronsUpDown, X } from '../../icons'
import { useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_GROUP, CONTROL_GROUP_BORDER, CONTROL_INNER, isInvalid } from '../../lib/control'
import { useFieldControl } from '../Field/field-control'
import { warnBlankName } from '../../lib/warn'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../Command/Command'
import { COMMAND_DROPDOWN } from '../Command/command-inset'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '../Popover/Popover'
import { Spinner } from '../Spinner/Spinner'
import { Tag } from '../Tag/Tag'

export interface ComboboxOption {
  value: string
  label: string
  /** Extra text matched by the filter but not shown as the label. */
  keywords?: string[]
  /** A second line in the panel, for telling two similar options apart. The trigger never prints it. */
  description?: string
  /** Optional group heading. Neighbouring options with the same value are shown together. */
  group?: string
  disabled?: boolean
}

interface CommonProps {
  options: ComboboxOption[]
  /**
   * Names the control. Required — the trigger's text is a value, not a label.
   *
   * Announced together with the summary rather than instead of it, so a reader
   * hears "Tags, 3 selected". Inside a `Field` with a label, that label names
   * the trigger and this one is not repeated.
   */
  label: string
  /** Shown on the trigger when nothing is chosen. */
  placeholder?: string
  /** Placeholder inside the filter field. */
  searchPlaceholder?: string
  /** Shown when the filter matches nothing. Say what WOULD match. */
  emptyMessage?: string
  /**
   * Offers a button that empties the choice. On for `multiple` unless switched
   * off; for one value, turn it on where "none" is a real answer.
   */
  clearable?: boolean
  /**
   * Says that options are on their way. The panel says so in words, and keeps
   * showing the options it already has.
   */
  loading?: boolean
  /** What it says while `loading`. */
  loadingMessage?: string
  /**
   * Fires with the text in the filter as it changes, and with an empty string
   * when a reopened panel starts over. This is where a server search begins.
   */
  onSearchChange?: (search: string) => void
  /**
   * Pass `false` when `options` are already the matches, from a server or an
   * index of your own. They would otherwise be filtered a second time.
   */
  shouldFilter?: boolean
  /**
   * Submits the choice with an enclosing form, one entry for each value.
   * Nothing chosen sends nothing, as with an unchecked box.
   */
  name?: string
  disabled?: boolean
  /** Names the clear button. Defaults to "Clear" and the `label`. */
  clearLabel?: string
  /** Classes for the box that draws the edge, so a width set here is the width of the field. */
  className?: string
  /** The TRIGGER's id — the element a label points at. A `Field` sets it. */
  id?: string
  /** Ids of the copy describing the control. A `Field` sets it from hint, error and description. */
  'aria-describedby'?: string
  /** Paints the resting border with `--danger` and is announced. A `Field` sets it from `error`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Announced on the trigger. A `Field` sets it from `required`. */
  'aria-required'?: boolean
}

interface SingleProps extends CommonProps {
  multiple?: false
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  display?: never
  summaryLabel?: never
  removeLabel?: never
}

interface MultipleProps extends CommonProps {
  /**
   * Several at once. The trigger then summarises the choice rather than naming
   * it — "3 selected" past a threshold, because a trigger that grows with its
   * value reflows the form every time someone picks another one.
   */
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /**
   * `summary` keeps the field one line tall and starts counting past two.
   * `chips` prints every choice with a button that removes it, and grows to fit
   * — for a few choices that have to be checked at a glance.
   */
  display?: 'summary' | 'chips'
  /** Words the count when the summary stops naming things. */
  summaryLabel?: (count: number) => string
  /** Names a chip's remove button, from the option it removes. */
  removeLabel?: (label: string) => string
}

export type ComboboxProps = SingleProps | MultipleProps

/** How many labels the trigger prints before it starts counting instead. */
const SUMMARISE_AFTER = 2

/**
 * A select you can type into, choosing one or several.
 *
 * The line against `Select` is length, and it is not a matter of taste: a
 * styled select is better up to roughly a dozen options, because a list nobody
 * can filter is faster to scan than one they have to think about. Past that,
 * this is the right answer.
 *
 * Filtering, the highlighted row and the arrow keys come from cmdk, which
 * implements the ARIA combobox pattern properly: the highlight moves through
 * `aria-activedescendant` while focus stays in the input. Hand-rolled comboboxes
 * move focus into the list instead, and the typed text stops being editable.
 *
 * Controlled or uncontrolled, like every other form control here.
 *
 * Options can come from a server: hand over the matches as `options`, set
 * `shouldFilter={false}`, search from `onSearchChange` and say so with
 * `loading`. A choice stays named on the trigger after the list has moved on to
 * other matches.
 *
 * @example
 * <Combobox label="Framework" options={FRAMEWORKS} placeholder="Pick one" />
 * @example
 * <Combobox multiple label="Tags" options={TAGS} />
 * @example
 * <Combobox multiple display="chips" name="tags" label="Tags" options={TAGS} />
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    placeholder = 'Select…',
    searchPlaceholder = 'Search…',
    emptyMessage = 'Nothing matches.',
    loading = false,
    loadingMessage = 'Loading…',
    onSearchChange,
    shouldFilter,
    name,
    disabled = false,
    clearLabel = `Clear ${props.label}`,
    className,
    id,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': ariaRequired,
  } = props
  const multiple = props.multiple === true
  const clearable = props.clearable ?? multiple
  const summaryLabel = props.summaryLabel ?? ((count: number) => `${count} selected`)
  const removeLabel = props.removeLabel ?? ((name: string) => `Remove ${name}`)
  warnBlankName('Combobox', 'label', label, 'the trigger is announced with no name')

  const field = useFieldControl()
  const generated = useId()
  const triggerId = id ?? generated
  const summaryId = `${triggerId}-value`
  const nameId = field?.labelId ?? `${triggerId}-name`
  const bad = isInvalid(undefined, ariaInvalid)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  // Chosen options as they were last seen. A server search replaces `options` on
  // every keystroke, and a choice is not undone by typing something else.
  const [remembered, setRemembered] = useState<ComboboxOption[]>([])
  const [highlighted, setHighlighted] = useState('')
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => {
    if (props.multiple === true) return props.defaultValue ?? []
    return props.defaultValue ? [props.defaultValue] : []
  })

  const controlled =
    props.multiple === true
      ? props.value
      : props.value === undefined
        ? undefined
        : props.value === ''
          ? []
          : [props.value]
  const current = controlled ?? uncontrolled

  const commit = (next: string[]) => {
    if (controlled === undefined) setUncontrolled(next)
    if (props.multiple === true) props.onValueChange?.(next)
    else props.onValueChange?.(next[0] ?? '')
  }

  const chosen = [
    ...options.filter((option) => current.includes(option.value)),
    ...remembered.filter(
      (past) =>
        current.includes(past.value) && !options.some((option) => option.value === past.value),
    ),
  ]

  const searchFor = (next: string) => {
    // Before the search goes out, while the list still holds their labels.
    setRemembered(chosen)
    setSearch(next)
    onSearchChange?.(next)
  }

  const changeOpen = (next: boolean) => {
    setOpen(next)
    // On the way in rather than out, so the list does not refill while it fades.
    if (next && search !== '') searchFor('')
  }

  /** The button that was pressed is about to disappear, and focus with it. */
  const remove = (next: string[]) => {
    commit(next)
    triggerRef.current?.focus()
  }

  const choose = (option: string) => {
    const picked = options.find((one) => one.value === option)
    if (picked) setRemembered((past) => [...past.filter((one) => one.value !== option), picked])
    if (multiple) {
      // Toggling, and the panel stays open — picking three things should not
      // cost three round trips through the trigger.
      commit(current.includes(option) ? current.filter((v) => v !== option) : [...current, option])
      return
    }
    // Choosing the selected option again clears it, which is what a reader
    // expects from a control whose value is optional.
    commit(current.includes(option) ? [] : [option])
    setOpen(false)
  }

  const chips = props.multiple === true && props.display === 'chips' && chosen.length > 0
  const summary =
    chosen.length === 0
      ? placeholder
      : chosen.length <= SUMMARISE_AFTER || chips
        ? chosen.map((option) => option.label).join(', ')
        : summaryLabel(chosen.length)
  const clears = clearable && chosen.length > 0

  // cmdk highlights the first row when the TEXT changes, but a server's answer
  // arrives later, and Enter would then choose nothing.
  const answer = options.some((option) => option.value === highlighted)
    ? highlighted
    : (options.find((option) => !option.disabled)?.value ?? '')

  // In declaration order, so a caller arranges the panel by arranging the array.
  const groups: { name: string | undefined; items: ComboboxOption[] }[] = []
  for (const option of options) {
    const last = groups.at(-1)
    if (last && last.name === option.group) last.items.push(option)
    else groups.push({ name: option.group, items: [option] })
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverAnchor asChild>
        <div
          className={cn(
            CONTROL_GROUP,
            bad ? CONTROL_GROUP_BORDER.invalid : CONTROL_GROUP_BORDER.resting,
            className,
          )}
        >
          <PopoverTrigger
            ref={triggerRef}
            // A combobox trigger is a button that OPENS a listbox; the roles for
            // the list itself belong to cmdk inside the panel.
            role="combobox"
            id={triggerId}
            data-control=""
            aria-expanded={open}
            // The label and the summary, in that order — never the label alone.
            // `aria-label` outranks the trigger's own text, so a reader was told
            // "Tags" and never "3 selected".
            aria-labelledby={`${nameId} ${summaryId}`}
            aria-describedby={describedBy}
            aria-required={ariaRequired}
            aria-invalid={bad || undefined}
            disabled={disabled}
            onKeyDown={(event) => {
              // A button opens on Enter and Space; a combobox opens on the arrows too.
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
              event.preventDefault()
              changeOpen(true)
            }}
            className={cn(
              CONTROL_INNER,
              'flex cursor-pointer items-center justify-between gap-2 text-start',
              chosen.length > 0 ? 'text-(--ink)' : 'text-(--ink-3-aa)',
              // Under the chips, so the whole box still opens the panel.
              chips && 'absolute inset-0 justify-end',
            )}
          >
            {field?.labelId == null && (
              <span id={nameId} className="sr-only">
                {label}
              </span>
            )}
            <span id={summaryId} className={cn(chips ? 'sr-only' : 'truncate', clears && 'pe-7')}>
              {summary}
            </span>
            <ChevronsUpDown size={14} aria-hidden className="shrink-0 text-(--ink-3-aa)" />
          </PopoverTrigger>
          {/* Siblings of the trigger, never inside it: a button inside a button
              is markup a parser takes apart. */}
          {chips && (
            <span className="pointer-events-none relative flex min-w-0 flex-1 flex-wrap items-center gap-1.5 py-1.5 ps-1.5 pe-16">
              {chosen.map((option) =>
                disabled ? (
                  <Tag key={option.value}>{option.label}</Tag>
                ) : (
                  <Tag
                    key={option.value}
                    onRemove={() => remove(current.filter((one) => one !== option.value))}
                    removeLabel={removeLabel(option.label)}
                    className="max-w-full [&_button]:pointer-events-auto"
                  >
                    <span className="truncate">{option.label}</span>
                  </Tag>
                ),
              )}
            </span>
          )}
          {clears && (
            <button
              type="button"
              aria-label={clearLabel}
              disabled={disabled}
              onClick={() => remove([])}
              className="absolute inset-y-0 end-8 my-auto grid size-7 place-items-center rounded-(--radius-control) text-(--ink-3-aa) pressable before:absolute before:-inset-y-2 before:-inset-x-0.5 hover:bg-(--control-fill) hover:text-(--ink)"
            >
              <X size={14} aria-hidden />
            </button>
          )}
          {name !== undefined &&
            current.map((one) => (
              <input key={one} type="hidden" name={name} value={one} disabled={disabled} />
            ))}
        </div>
      </PopoverAnchor>
      <PopoverContent
        label={label}
        // `overflow-hidden` so the panel's own corners clip the square-cornered
        // command list inside it; without it the list's edges poked through the
        // radius and the two bottom corners looked chipped.
        className="w-(--radix-popover-trigger-width) overflow-hidden p-0"
        align="start"
      >
        <Command
          label={`${label}: ${searchPlaceholder}`}
          shouldFilter={shouldFilter}
          {...(shouldFilter === false && { value: answer, onValueChange: setHighlighted })}
          className={COMMAND_DROPDOWN}
        >
          {/* The panel's own name is "<label>: <placeholder>", set on Command
              above. cmdk points the input's aria-labelledby at it, and
              aria-labelledby beats aria-label — so naming the input directly
              did nothing, and a screen reader met two comboboxes called "Tags",
              one inside the other. */}
          <CommandInput placeholder={searchPlaceholder} value={search} onValueChange={searchFor} />
          {/* Above the list and outside it: a listbox may hold only options. */}
          <div role="status">
            {loading && (
              <span className="flex items-center gap-2.5 px-4 py-3 text-sm text-(--ink-3-aa)">
                <Spinner size="sm" label={null} />
                {loadingMessage}
              </span>
            )}
          </div>
          <CommandList className={cn(loading && options.length === 0 && 'hidden')}>
            {!loading && <CommandEmpty>{emptyMessage}</CommandEmpty>}
            {groups.map((group, index) => (
              <CommandGroup key={group.name ?? index} heading={group.name}>
                {group.items.map((option) => {
                  const selected = current.includes(option.value)
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      keywords={[option.label, ...(option.keywords ?? [])]}
                      disabled={option.disabled}
                      onSelect={choose}
                      // Not aria-selected: cmdk owns that one, and means the
                      // highlighted row by it.
                      aria-checked={selected}
                    >
                      {/* Several answers are boxes to fill, read before the
                          label. One answer is a tick at the end of its row, as
                          in Select, so the label starts where the field's does. */}
                      {multiple && (
                        <span
                          data-on={selected}
                          className="grid size-4 shrink-0 place-items-center rounded-(--radius-inner) border border-(--control-edge) text-(--accent-foreground) transition-colors duration-(--duration-fast) data-[on=true]:border-(--accent) data-[on=true]:bg-(--accent)"
                        >
                          {selected && <Check size={12} aria-hidden />}
                        </span>
                      )}
                      {option.description === undefined ? (
                        option.label
                      ) : (
                        <span className="flex min-w-0 flex-col gap-0.5">
                          {option.label}
                          <span className="text-xs text-(--ink-3-aa)">{option.description}</span>
                        </span>
                      )}
                      {!multiple && selected && (
                        <Check size={14} aria-hidden className="ms-auto shrink-0 text-(--ink)" />
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export default Combobox
