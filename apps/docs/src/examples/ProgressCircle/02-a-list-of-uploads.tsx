import { ProgressCircle, Text } from '@misoto22/folio'

const FILES = [
  { name: 'harbour-01.tif', value: null, state: 'Waiting for the server' },
  { name: 'harbour-02.tif', value: 38, state: '38% uploaded' },
  { name: 'harbour-03.tif', value: 100, state: 'Uploaded', tone: 'success' as const },
  { name: 'harbour-04.tif', value: 71, state: 'Stopped: connection lost', tone: 'danger' as const },
]

/**
 * A ring where a bar would have no width. The first has no value, so a quarter
 * arc turns and no number is announced. The last two carry a tone, and the line
 * beside each says the same thing in words, because the ring is announced
 * without its colour.
 */
export function Example() {
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-4 p-0">
      {FILES.map((file) => (
        <li key={file.name} className="flex items-center gap-3">
          <ProgressCircle size="sm" value={file.value} tone={file.tone} label={`Uploading ${file.name}`} />
          <div className="flex min-w-0 flex-col">
            <Text as="span" size="sm" tone="strong">
              {file.name}
            </Text>
            <Text as="span" size="xs" tone="muted">
              {file.state}
            </Text>
          </div>
        </li>
      ))}
    </ul>
  )
}
