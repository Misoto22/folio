import { RadioGroup, RadioGroupItem } from '@misoto22/folio'
import { RiFlashlightLine, RiStore2Line, RiTruckLine } from '@remixicon/react'

/**
 * A choice that is compared rather than scanned. Horizontal cards share the
 * width in equal columns and stack when there is no room, with no breakpoint to
 * set. The chosen one takes a heavier edge and no fill, so the price on it reads
 * exactly as well as the prices beside it.
 */
export function Example() {
  return (
    <RadioGroup
      variant="card"
      orientation="horizontal"
      defaultValue="express"
      aria-label="Shipping"
      className="w-full"
    >
      <RadioGroupItem value="standard" description="Four to six days. Free.">
        <span className="flex items-center gap-2">
          <RiTruckLine size={18} aria-hidden className="text-(--ink-3-aa)" />
          Standard
        </span>
      </RadioGroupItem>
      <RadioGroupItem value="express" description="Next working day. $12.">
        <span className="flex items-center gap-2">
          <RiFlashlightLine size={18} aria-hidden className="text-(--ink-3-aa)" />
          Express
        </span>
      </RadioGroupItem>
      <RadioGroupItem value="pickup" description="Closed for stocktake." disabled>
        <span className="flex items-center gap-2">
          <RiStore2Line size={18} aria-hidden className="text-(--ink-3-aa)" />
          Collect
        </span>
      </RadioGroupItem>
    </RadioGroup>
  )
}
