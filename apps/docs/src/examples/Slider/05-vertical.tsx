'use client'

import { Slider } from '@misoto22/folio'

/**
 * Standing up, for a level that is read by its height. It fills the height of
 * whatever holds it, so give it one. Up and right raise the value, down and left
 * lower it, as they do when it lies flat.
 */
export function Example() {
  return (
    <div className="flex h-64 items-stretch gap-12">
      <Slider label="Bass" orientation="vertical" defaultValue={[60]} showValue />
      <Slider label="Middle" orientation="vertical" defaultValue={[35]} showValue />
      <Slider
        label="Volume"
        orientation="vertical"
        defaultValue={[50]}
        showValue
        marks={[
          { value: 0, label: 'Mute' },
          { value: 50, label: 'Half' },
          { value: 100, label: 'Full' },
        ]}
      />
    </div>
  )
}
