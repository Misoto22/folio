import { RadioGroup, RadioGroupItem } from '@misoto22/folio'

/**
 * A second line inside the option, where the price or the limit is what decides
 * the choice. It is part of the click target and not part of the name, so the
 * arrows read out “Studio” and then the detail. The circle stays on the first
 * line, since one centred against two drifts away from the name it belongs to.
 */
export function Example() {
  return (
    <RadioGroup defaultValue="studio" aria-label="Plan" className="max-w-sm">
      <RadioGroupItem value="solo" description="One seat, 5 GB of originals.">
        Solo
      </RadioGroupItem>
      <RadioGroupItem value="studio" description="Ten seats, shared collections, 1 TB.">
        Studio
      </RadioGroupItem>
      <RadioGroupItem value="agency" description="Unlimited seats, client review links, 10 TB.">
        Agency
      </RadioGroupItem>
    </RadioGroup>
  )
}
