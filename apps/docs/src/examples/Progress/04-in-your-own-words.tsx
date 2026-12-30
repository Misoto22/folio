import { Progress } from '@misoto22/folio'

/**
 * formatValue writes the reading, on screen and in the announcement alike.
 * Three of twelve files tells the reader what is left, and twenty-five percent
 * does not. tone marks how the operation stands. The bar is announced without
 * its colour, so the words above it say the same thing.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Progress
        label="Uploading"
        value={3}
        max={12}
        showValue
        formatValue={(value, max) => `${value} of ${max} files`}
      />
      <Progress size="lg" tone="success" label="Backup complete" value={100} showValue />
      <Progress size="sm" tone="danger" label="Import stopped" value={41} showValue />
    </div>
  )
}
