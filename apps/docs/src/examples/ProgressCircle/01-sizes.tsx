import { ProgressCircle } from '@misoto22/folio'

/**
 * Four sizes: 20, 40, 64 and 96px. The smallest sits in a line of text or a
 * control and has no room for a centre, so it prints none whatever you ask for.
 * From 40px up, showValue puts the percentage in the middle.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <ProgressCircle size="sm" value={62} label="Uploading, small" />
      <ProgressCircle size="md" value={62} label="Uploading, medium" showValue />
      <ProgressCircle size="lg" value={62} label="Uploading, large" showValue />
      <ProgressCircle size="xl" value={62} label="Uploading, extra large" showValue />
    </div>
  )
}
