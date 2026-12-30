'use client'

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { cn } from './cn'
import { CONTROL_BASE, CONTROL_BORDER } from './control'
import {
  expandYear,
  isEditable,
  printSegment,
  readPasted,
  segmentDirections,
  stepSegment,
  typeDigit,
  type EditableSegment,
  type Segment,
  type SegmentParts,
  type SegmentType,
} from './segments'

/**
 * How a field's value and its parts turn into one another.
 *
 * The group below knows nothing about dates or times. These four functions are
 * the whole difference between `DateField` and `TimeField`.
 */
export interface SegmentCodec<T> {
  toParts: (value: T) => SegmentParts
  /** Undefined until the parts make a whole value. */
  fromParts: (parts: SegmentParts) => T | undefined
  /** The value as a form submits it, which is also how two values compare. */
  toText: (value: T) => string
  /** Where the first arrow press on an empty segment starts from. */
  start: () => SegmentParts
}

export interface SegmentGroupProps<T> {
  segments: readonly Segment[]
  codec: SegmentCodec<T>
  /** Always held by the component around this one; undefined is empty. */
  value: T | undefined
  onValueChange?: (value: T | undefined) => void
  /** The first segment's id, so a `<label for>` has something to focus. */
  id?: string
  label?: string
  labelledBy?: string
  describedBy?: string
  required?: boolean
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  /** Submits the value under this name. */
  name?: string
  form?: string
}

/** A box around one or two groups, drawn as every other text control is. */
export function SegmentBox({
  invalid = false,
  disabled = false,
  className,
  children,
  onKeyDown,
}: {
  invalid?: boolean
  disabled?: boolean
  className?: string
  children: ReactNode
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
}) {
  /**
   * A press on the empty part of the box lands in the first unanswered segment.
   *
   * The box looks like an input, so all of it has to behave like one; without
   * this, three quarters of its width is dead.
   */
  const focusInside = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return
    if ((event.target as Element).closest('input, button, a')) return
    const inputs = [
      ...event.currentTarget.querySelectorAll<HTMLInputElement>('[role=spinbutton]'),
    ]
    const target = inputs.find((input) => input.value === '') ?? inputs.at(-1)
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return (
    <div
      data-disabled={disabled || undefined}
      onPointerDown={focusInside}
      onKeyDown={onKeyDown}
      className={cn(
        CONTROL_BASE,
        'flex cursor-text items-center gap-2 py-0',
        // The ring a text input gets, drawn on the box: the thing being edited
        // is the field, and the segment inside it is marked by its own fill.
        // Only while a SEGMENT has focus — a button in the box rings itself.
        'has-[[role=spinbutton]:focus]:border-(--field-edge-focus) has-[[role=spinbutton]:focus]:bg-(--field-fill-focus) has-[[role=spinbutton]:focus-visible]:outline-(length:--focus-w) has-[[role=spinbutton]:focus-visible]:outline-offset-(--focus-off) has-[[role=spinbutton]:focus-visible]:outline-(--focus)',
        invalid ? CONTROL_BORDER.invalid : CONTROL_BORDER.resting,
        disabled && 'pointer-events-none opacity-(--disabled-opacity)',
        className,
      )}
    >
      {children}
    </div>
  )
}

const EMPTY: SegmentParts = {}

/**
 * A value as a row of spin buttons, one per part.
 *
 * Each segment is a real `<input>` rather than an editable `<span>`: that is
 * what brings up a phone's number pad, and what lets a `<label for>` and a
 * native `disabled` or `readonly` work with nothing added.
 *
 * What the reader has filled in is kept as PARTS, separate from the value,
 * because most of the time there is no value yet — a day and a month are
 * progress, not a date. `onValueChange` hears about whole values, and about a
 * whole value being taken apart again.
 */
export function SegmentGroup<T>({
  segments,
  codec,
  value,
  onValueChange,
  id,
  label,
  labelledBy,
  describedBy,
  required,
  invalid,
  disabled,
  readOnly,
  autoFocus,
  name,
  form,
}: SegmentGroupProps<T>) {
  const textOf = (candidate: T | undefined) =>
    candidate === undefined ? '' : codec.toText(candidate)
  const partsOf = (candidate: T | undefined) =>
    candidate === undefined ? EMPTY : codec.toParts(candidate)

  const [parts, setPartsState] = useState<SegmentParts>(() => partsOf(value))
  /** Digits typed into the focused segment and not yet a settled number. */
  const [typing, setTypingState] = useState<{ type: SegmentType; text: string } | null>(null)

  // Mirrored into refs because finishing a segment moves focus, and the blur
  // that causes runs in the SAME event, before either state has been applied.
  const partsRef = useRef(parts)
  const typingRef = useRef(typing)
  useEffect(() => {
    partsRef.current = parts
  }, [parts])
  const setParts = (next: SegmentParts) => {
    partsRef.current = next
    setPartsState(next)
  }
  const setTyping = (next: typeof typing) => {
    typingRef.current = next
    setTypingState(next)
  }

  // A value that changed from OUTSIDE replaces the parts. One that is only this
  // field's own report coming back does not: clearing the month reports
  // `undefined`, and treating the parent's echo of it as an instruction would
  // wipe the day and the year as well.
  const incoming = textOf(value)
  const [seen, setSeen] = useState(incoming)
  if (incoming !== seen) {
    setSeen(incoming)
    if (incoming !== textOf(codec.fromParts(parts))) {
      setPartsState(partsOf(value))
      setTypingState(null)
    }
  }

  // The clock itself can change under a value: a server renders twelve hours and
  // the browser turns out to want twenty-four. The time stays what it was.
  const [read, setRead] = useState(codec)
  if (codec !== read) {
    setRead(codec)
    const whole = read.fromParts(parts)
    if (whole !== undefined) setPartsState(codec.toParts(whole))
  }

  const root = useRef<HTMLSpanElement>(null)
  const editable = segments.filter(isEditable)
  const locked = disabled || readOnly
  const current = codec.fromParts(parts)
  const directions = segmentDirections(segments)

  const commit = (next: SegmentParts) => {
    const before = textOf(codec.fromParts(partsRef.current))
    const after = codec.fromParts(next)
    setParts(next)
    if (textOf(after) !== before) onValueChange?.(after)
  }

  const set = (type: SegmentType, next: number | undefined) => {
    const { [type]: _dropped, ...rest } = partsRef.current
    commit(next === undefined ? rest : { ...rest, [type]: next })
  }

  /** Settles digits left hanging: a two-digit year is read as this century's or the last's. */
  const settle = () => {
    const pending = typingRef.current
    if (!pending) return false
    setTyping(null)
    const typed = Number(pending.text)
    if (pending.type !== 'year' || typed < 1) return false
    set('year', expandYear(typed, new Date().getFullYear()))
    return true
  }

  const focusBeside = (from: HTMLElement, delta: 1 | -1) => {
    const inputs = [
      ...(root.current?.querySelectorAll<HTMLInputElement>('[role=spinbutton]') ?? []),
    ]
    inputs[inputs.indexOf(from as HTMLInputElement) + delta]?.focus()
  }

  /** One typed character. Returns nothing; an irrelevant one is ignored. */
  const typeCharacter = (segment: EditableSegment, character: string, input: HTMLInputElement) => {
    if (segment.words) {
      const key = character.toLowerCase()
      const own = segment.words.findIndex((word) => word.toLowerCase().startsWith(key))
      // A and P answer in every language: the words are the locale's, and not
      // every keyboard can type 午.
      const next = own >= 0 ? own : ['a', 'p'].indexOf(key)
      if (next >= 0) set(segment.type, next)
      return
    }
    if (!/^\d$/.test(character)) {
      // The separator the reader would write next means "done with this part".
      if (/^[-/.:, ]$/.test(character) && input.value !== '') focusBeside(input, 1)
      return
    }
    const pending = typingRef.current
    const typed = typeDigit(
      segment,
      pending?.type === segment.type ? pending.text : '',
      character,
    )
    if (typed.value !== undefined) set(segment.type, typed.value)
    if (typed.complete) {
      setTyping(null)
      focusBeside(input, 1)
      // The last segment has nowhere to go, and the next digit starts it again.
    } else {
      setTyping({ type: segment.type, text: typed.text })
    }
  }

  const clear = (segment: EditableSegment, input: HTMLInputElement) => {
    // Emptying an empty segment walks back, so holding Backspace clears a field
    // the way it clears a line of text.
    if (input.value === '') return focusBeside(input, -1)
    setTyping(null)
    set(segment.type, undefined)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, segment: EditableSegment) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const input = event.currentTarget
    const forward = directions.numbers === 'rtl' ? 'ArrowLeft' : 'ArrowRight'

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      focusBeside(input, event.key === forward ? 1 : -1)
      return
    }
    if (locked) return

    const { page, min, max } = segment
    const travel = { ArrowUp: 1, ArrowDown: -1, PageUp: page, PageDown: -page }[event.key]
    if (travel !== undefined) {
      event.preventDefault()
      settle()
      const from = partsRef.current[segment.type]
      const start = codec.start()[segment.type] ?? min
      set(
        segment.type,
        // The first press on an empty part shows where it starts, rather than
        // one past it.
        from === undefined
          ? Math.min(max, Math.max(min, start))
          : stepSegment(segment, from, travel),
      )
    } else if ((event.key === 'Home' || event.key === 'End') && segment.type !== 'year') {
      event.preventDefault()
      setTyping(null)
      set(segment.type, event.key === 'Home' ? min : max)
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      clear(segment, input)
    } else if (event.key === 'Enter') {
      settle()
    }
  }

  // Characters are read here and not from `keydown`: a phone keyboard reports
  // every key as "Unidentified", and the input event is the one place both
  // kinds of keyboard say what was typed.
  const onChange = (event: ChangeEvent<HTMLInputElement>, segment: EditableSegment) => {
    if (locked) return
    const native = event.nativeEvent as InputEvent
    if (native.inputType?.startsWith('delete')) return clear(segment, event.currentTarget)
    const text = native.data ?? event.target.value
    const character = text.at(-1)
    if (character) typeCharacter(segment, character, event.currentTarget)
  }

  const onPaste = (event: ClipboardEvent<HTMLSpanElement>) => {
    event.preventDefault()
    if (locked) return
    const pasted = readPasted(segments, event.clipboardData.getData('text'))
    if (!pasted) return
    setTyping(null)
    commit({ ...partsRef.current, ...pasted })
  }

  const onBlur = (event: FocusEvent<HTMLSpanElement>) => {
    const settled = settle()
    if (root.current?.contains(event.relatedTarget)) return
    // Leaving the field: show the value as it is held. That turns 31 February
    // into the 28th, and puts back what a caller refused to accept.
    const whole = codec.fromParts(partsRef.current)
    if (whole !== undefined) setParts(codec.toParts(whole))
    if (!settled && value !== undefined && textOf(whole) !== textOf(value)) setParts(partsOf(value))
  }

  const cell = (segment: EditableSegment, first: boolean) => {
    const held = parts[segment.type]
    const shown =
      typing?.type === segment.type
        ? typing.text
        : held === undefined
          ? ''
          : printSegment(segment, held)

    return (
      <span key={segment.type} className="relative inline-flex h-8 items-center pointer-coarse:h-10" dir="ltr">
        {/* Sizes the cell to its text, with the input laid over it: an input in
            the flow is twenty characters wide whatever is in it.
            `field-sizing: content` is this in one line, and is not in every
            browser yet. */}
        <span aria-hidden="true" className="invisible whitespace-pre px-0.5 tabular-nums">
          {shown || segment.placeholder}
        </span>
        <input
          type="text"
          role="spinbutton"
          id={first ? id : undefined}
          aria-label={segment.name}
          aria-describedby={first ? describedBy : undefined}
          aria-valuenow={held}
          aria-valuemin={segment.min}
          aria-valuemax={segment.max}
          aria-valuetext={shown || segment.placeholder}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          inputMode={segment.words ? 'text' : 'numeric'}
          autoFocus={first && autoFocus}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={segment.placeholder}
          value={shown}
          onChange={(event) => onChange(event, segment)}
          onKeyDown={(event) => onKeyDown(event, segment)}
          className={cn(
            'absolute inset-0 size-full cursor-text rounded-(--radius-mark) border-0 bg-transparent p-0 text-center tabular-nums text-inherit caret-transparent',
            'placeholder:text-(--ink-3-aa) focus:bg-(--accent) focus:text-(--accent-foreground) focus:outline-none focus:placeholder:text-(--accent-foreground)',
            invalid && 'not-focus:text-(--danger-ink)',
          )}
        />
      </span>
    )
  }

  const rendered = segments.map((segment, index) =>
    isEditable(segment) ? (
      cell(segment, segment === editable[0])
    ) : (
      <span
        key={`literal-${index}`}
        aria-hidden="true"
        className="whitespace-pre text-(--ink-3-aa)"
      >
        {segment.text}
      </span>
    ),
  )
  const period = segments.findIndex((segment) => isEditable(segment) && segment.words)
  // The day period sits outside the run of numbers, on whichever side the
  // locale puts it; see `segmentDirections`.
  const [before, numbers, after] =
    period < 0
      ? [[], rendered, []]
      : period === 0
        ? [rendered.slice(0, 1), rendered.slice(1), []]
        : [[], rendered.slice(0, period), rendered.slice(period)]

  return (
    <span
      ref={root}
      role="group"
      dir={directions.field}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      onBlur={onBlur}
      onPaste={onPaste}
      className="inline-flex shrink-0 items-center"
    >
      {before}
      <span dir={directions.numbers} className="inline-flex items-center">
        {numbers}
      </span>
      {after}
      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={disabled}
          value={textOf(current)}
        />
      )}
    </span>
  )
}
