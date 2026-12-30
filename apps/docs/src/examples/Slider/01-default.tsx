'use client'

import { Slider } from '@misoto22/folio'

/**
 * One value, then two, both with the readout on. The number of thumbs comes from
 * the value, so a slider given neither value nor defaultValue has one, at the
 * minimum. A two-thumb range needs two names, or both ends of a price filter
 * announce themselves as the minimum; the readout prints the names in the order
 * of the thumbs, over the figures in the same order.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <Slider label="Quality" defaultValue={[80]} max={100} step={5} showValue format={(n) => `${n}%`} />
      <Slider
        label={['Minimum price', 'Maximum price']}
        defaultValue={[20, 70]}
        max={100}
        step={5}
        showValue
        format={(n) => `$${n}`}
      />
    </div>
  )
}
