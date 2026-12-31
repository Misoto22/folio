import { ProgressCircle, Text } from '@misoto22/folio'

/**
 * Children replace the percentage. Three of five steps is a fact a reader can
 * place, and sixty percent is one they have to work out. max is the real total,
 * so the arc and the announcement come from the same pair of numbers.
 */
export function Example() {
  return (
    <div className="flex items-center gap-4">
      <ProgressCircle size="lg" value={3} max={5} label="Setting up your workspace">
        3/5
      </ProgressCircle>
      <div className="flex flex-col">
        <Text as="span" tone="strong">
          Two steps left
        </Text>
        <Text as="span" size="sm" tone="muted">
          Invite your team, then connect a repository.
        </Text>
      </div>
    </div>
  )
}
