import { Button, ButtonGroup } from '@misoto22/folio'

const VARIANTS = ['secondary', 'outline', 'ghost', 'primary', 'danger-soft'] as const

/**
 * How neighbours are divided depends on what they are made of. A soft fill gets
 * a short rule, a solid one shows a hair of the page, and an outline drops one
 * of its two edges, so the seam is never drawn twice.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {VARIANTS.map((variant) => (
        <ButtonGroup key={variant} label={`Range, ${variant}`} variant={variant} size="sm">
          <Button>Day</Button>
          <Button>Week</Button>
          <Button>Month</Button>
        </ButtonGroup>
      ))}
    </div>
  )
}
