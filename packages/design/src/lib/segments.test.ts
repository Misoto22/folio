import { describe, expect, it, vi } from 'vitest'
import {
  dateSegments,
  expandYear,
  isEditable,
  partsToDate,
  partsToTime,
  readPasted,
  segmentDirections,
  stepSegment,
  timeSegments,
  timeToParts,
  typeDigit,
  type EditableSegment,
  type Segment,
} from './segments'

const order = (segments: readonly Segment[]) => segments.filter(isEditable).map(({ type }) => type)
const part = (segments: readonly Segment[], type: string) =>
  segments.find((segment) => segment.type === type) as EditableSegment

describe('segment order', () => {
  it.each([
    ['en-US', ['month', 'day', 'year']],
    ['en-AU', ['day', 'month', 'year']],
    ['zh-CN', ['year', 'month', 'day']],
  ])('writes a date the way %s does', (locale, expected) => {
    expect(order(dateSegments(locale))).toEqual(expected)
  })

  it('takes the separators and the placeholders from the locale too', () => {
    const german = dateSegments('de')
    expect(german.map((s) => (isEditable(s) ? s.placeholder : s.text)).join('')).toBe('tt.mm.jjjj')
    expect(part(dateSegments('ja'), 'year').placeholder).toBe('年')
  })

  it('stays on Gregorian years and Western digits, which is what the value is made of', () => {
    // A Thai locale's own calendar would put 2569 in a box holding a 2026 Date.
    expect(order(dateSegments('th-TH'))).toEqual(['day', 'month', 'year'])
    expect(order(dateSegments('ar-EG'))).toEqual(['day', 'month', 'year'])
  })

  it('shows a day period only where the locale, or the caller, asks for one', () => {
    expect(order(timeSegments('en-US'))).toEqual(['hour', 'minute', 'dayPeriod'])
    expect(order(timeSegments('de'))).toEqual(['hour', 'minute'])
    expect(order(timeSegments('de', 'second', 12))).toContain('dayPeriod')
    expect(order(timeSegments('en-US', 'second', 24))).toEqual(['hour', 'minute', 'second'])
  })

  it('knows that an Arabic date runs right to left and an Arabic time does not', () => {
    expect(segmentDirections(dateSegments('ar')).numbers).toBe('rtl')
    expect(segmentDirections(timeSegments('ar'))).toEqual({ field: 'rtl', numbers: 'ltr' })
    expect(segmentDirections(dateSegments('he')).numbers).toBe('ltr')
  })
})

describe('stepSegment', () => {
  const month = part(dateSegments('en'), 'month')
  it('goes round a cyclic part', () => {
    expect(stepSegment(month, 12, 1)).toBe(1)
    expect(stepSegment(month, 1, -1)).toBe(12)
  })
  it('stops a page at the end before going round', () => {
    expect(stepSegment(part(dateSegments('en'), 'day'), 28, 7)).toBe(31)
  })
  it('does not take a year from its last to its first', () => {
    expect(stepSegment(part(dateSegments('en', 1920, 2026), 'year'), 2026, 1)).toBe(2026)
  })
})

describe('typeDigit', () => {
  const day = part(dateSegments('en'), 'day')
  const year = part(dateSegments('en'), 'year')
  it('finishes a part when no further digit could belong to it', () => {
    expect(typeDigit(day, '', '4')).toEqual({ text: '4', value: 4, complete: true })
    expect(typeDigit(day, '', '3')).toEqual({ text: '3', value: 3, complete: false })
  })
  it('starts again on a digit that would overflow', () => {
    expect(typeDigit(day, '3', '5').value).toBe(5)
  })
  it('waits for the digit after a leading zero', () => {
    expect(typeDigit(day, '', '0')).toEqual({ text: '0', value: undefined, complete: false })
    expect(typeDigit(day, '0', '7')).toEqual({ text: '07', value: 7, complete: true })
    expect(typeDigit(day, '0', '0').complete).toBe(false)
  })
  it('reports no year before it has four digits', () => {
    expect(typeDigit(year, '202', '6').value).toBe(2026)
    expect(typeDigit(year, '20', '2').value).toBeUndefined()
  })
})

describe('expandYear', () => {
  it.each([
    [68, 1968],
    [30, 2030],
    [46, 2046],
    [47, 1947],
    [1999, 1999],
  ])('reads %i as %i', (typed, expected) => expect(expandYear(typed, 2026)).toBe(expected))
})

describe('readPasted', () => {
  it('reads the order the field shows, and ISO whatever the field shows', () => {
    const australian = dateSegments('en-AU')
    expect(readPasted(australian, '3/4/2026')).toEqual({ day: 3, month: 4, year: 2026 })
    expect(readPasted(australian, '2026-04-03')).toEqual({ day: 3, month: 4, year: 2026 })
  })
  it('refuses what is not a date', () => {
    expect(readPasted(dateSegments('en-AU'), 'tomorrow')).toBeUndefined()
    expect(readPasted(dateSegments('en-AU'), '40/13/2026')).toBeUndefined()
  })
  it('turns a twenty-four-hour time into the clock on show', () => {
    const american = timeSegments('en-US')
    expect(readPasted(american, '14:30')).toEqual({ hour: 2, minute: 30, dayPeriod: 1 })
    expect(readPasted(american, '2:30 PM')).toEqual({ hour: 2, minute: 30, dayPeriod: 1 })
  })
})

describe('values', () => {
  it('gives the last day of a short month for one that is not there', () => {
    expect(partsToDate({ day: 31, month: 2, year: 2026 })?.getDate()).toBe(28)
    expect(partsToDate({ day: 31, month: 2, year: 2028 })?.getDate()).toBe(29)
  })
  it('keeps a two-digit year from becoming nineteen-something', () => {
    expect(partsToDate({ day: 1, month: 1, year: 68 })?.getFullYear()).toBe(68)
  })
  it('puts noon and midnight on the right side of the clock', () => {
    const american = timeSegments('en-US')
    for (const time of ['00:00', '12:00', '23:59']) {
      expect(partsToTime(timeToParts(time, american), american)).toBe(time)
    }
  })
  it('reads nothing out of a time that is not one', () => {
    expect(timeToParts('25:00', timeSegments('de'))).toEqual({})
    expect(timeToParts('soon', timeSegments('de'))).toEqual({})
  })
})

describe('spaces', () => {
  it('prints a plain space whichever one the engine formats with', () => {
    // Node and Chrome disagree here, and the difference is a hydration error.
    const original = Intl.DateTimeFormat.prototype.formatToParts
    const spy = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(function (
      this: Intl.DateTimeFormat,
      date,
    ) {
      return original.call(this, date).map((part) => ({ ...part, value: part.value.replace(/\s/g, '\u202f') }))
    })
    const text = JSON.stringify(timeSegments('en-US', 'minute', 12))
    spy.mockRestore()
    expect(text).not.toMatch(/\u202f/)
  })
})
