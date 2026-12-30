import { RadioGroup, RadioGroupItem } from '@misoto22/folio'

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
        Standard
      </RadioGroupItem>
      <RadioGroupItem value="express" description="Next working day. $12.">
        Express
      </RadioGroupItem>
      <RadioGroupItem value="pickup" description="Closed for stocktake." disabled>
        Collect
      </RadioGroupItem>
    </RadioGroup>
  )
}
