import { Progress, Text } from '@misoto22/folio'

/**
 * No value, so the bar sweeps instead of filling and aria-valuenow is dropped —
 * a screen reader is told indeterminate rather than a number that is a guess.
 * showValue still prints the label, with no figure beside it, so the row stays
 * put when an estimate arrives. Under prefers-reduced-motion the sweep rests at
 * a quarter of the track, which is a shape a bar at 25% also has, so say in
 * words that the end is not known.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Progress label="Rebuilding the search index" showValue />
      <Text size="xs" tone="muted">
        Started 40 seconds ago. No estimate yet.
      </Text>
    </div>
  )
}
