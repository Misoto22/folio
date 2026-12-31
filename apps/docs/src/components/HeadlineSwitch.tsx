'use client'

import { Switch } from '@misoto22/folio'
import { setHomeLight, useHomeLight } from '@/lib/home-light'

/**
 * The switch in the headline, and it works: it turns the light behind it off.
 *
 * It is the package's own, scaled with `zoom` rather than a second set of
 * sizes, so the thumb, its travel and its stretch under a press are exactly
 * the ones every other switch has.
 */
export function HeadlineSwitch({ label }: { label: string }) {
  const isLit = useHomeLight()
  return (
    <span className="folio-headline-switch inline-flex align-middle">
      <Switch checked={isLit} onCheckedChange={setHomeLight} aria-label={label} />
    </span>
  )
}
