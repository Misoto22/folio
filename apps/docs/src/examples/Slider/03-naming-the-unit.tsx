'use client'

import { Slider } from '@misoto22/folio'

/**
 * format is drawn above the track and announced on the thumb, so 12s is what is
 * read out as well as what is seen. Whatever it leaves out is lost to both,
 * which is why the unit is in the name too: “Request timeout in seconds, 12s”
 * is a fact, while “Timeout, 12” is a riddle. The second slider has no format,
 * which is what a plain count should look like.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <Slider
        label="Request timeout in seconds"
        defaultValue={[12]}
        min={1}
        max={60}
        showValue
        format={(n) => `${n}s`}
      />
      <Slider label="Retries before giving up" defaultValue={[3]} max={10} showValue />
    </div>
  )
}
