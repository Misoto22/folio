import { Meter } from '@misoto22/folio'

/**
 * Two levels that go wrong in opposite directions. A disk warns as it fills and
 * a battery as it empties, so the bands are yours to place: each runs from its
 * own from up to the next. Every band carries a label, because the tone is the
 * second way of saying it and the words are the first.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Meter
        label="Storage"
        value={82}
        formatValue={(value, max) => `${value} GB of ${max} GB`}
        thresholds={[
          { from: 80, tone: 'warning', label: 'Filling up' },
          { from: 95, tone: 'danger', label: 'Almost full' },
        ]}
      />
      <Meter
        label="Battery"
        value={12}
        thresholds={[
          { from: 0, tone: 'danger', label: 'Low' },
          { from: 20, tone: 'neutral' },
          { from: 80, tone: 'success', label: 'Charged' },
        ]}
      />
      <Meter label="Seats" value={7} max={12} formatValue={(value, max) => `${value} of ${max} taken`} />
    </div>
  )
}
