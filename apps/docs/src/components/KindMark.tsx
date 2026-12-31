import { cn } from '@misoto22/folio'
import { RiAddLine, RiArrowRightLine, RiFlashlightLine, RiToolsLine } from '@remixicon/react'

const ADDED = /features|minor|added/i
const REPAIRED = /fix|patch/i
const FASTER = /performance/i

/** What sort of change an entry is, as a glyph with its name on hover and for a screen reader. */
export function KindMark({ kind, label }: { kind: string; label: string }) {
  const isAdded = ADDED.test(kind)
  const Icon = isAdded ? RiAddLine : FASTER.test(kind) ? RiFlashlightLine : REPAIRED.test(kind) ? RiToolsLine : RiArrowRightLine
  return (
    <span
      title={label}
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-(--radius)',
        isAdded ? 'bg-(--accent-muted) text-(--accent-on-muted)' : 'bg-(--control-fill) text-(--ink-2)',
      )}
    >
      <Icon size={16} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}
