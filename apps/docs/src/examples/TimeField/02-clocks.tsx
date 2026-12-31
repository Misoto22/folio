import { Field, TimeField } from '@misoto22/folio'

/**
 * The same afternoon on two clocks, and one with seconds. hourCycle overrides
 * the locale, and belongs where the convention is the subject's rather than the
 * reader's: a timetable and a log are twenty-four-hour whoever is reading.
 * suffix holds the zone, since a time of day has none of its own.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field label="Dinner">
        <TimeField locale="en-US" defaultValue="19:15" />
      </Field>
      <Field label="Departs">
        <TimeField
          locale="en-US"
          hourCycle={24}
          defaultValue="19:15"
          suffix={<span className="mono-meta text-(--ink-3-aa)">AEST</span>}
        />
      </Field>
      <Field label="Logged at">
        <TimeField locale="en-AU" hourCycle={24} granularity="second" defaultValue="19:15:42" />
      </Field>
    </div>
  )
}
