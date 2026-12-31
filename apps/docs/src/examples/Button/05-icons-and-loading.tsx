'use client'

import { Button } from '@misoto22/folio'
import { RiArrowRightLine, RiSaveLine } from '@remixicon/react'
import { useEffect, useState } from 'react'

/**
 * The glyph goes in a slot rather than among the children, so that loading has
 * somewhere to put the spinner. Press Save: the spinner stands exactly where
 * the icon stood and the button keeps its width. The slots size the glyph and
 * hide it from assistive tech, since the label already says it.
 */
export function Example() {
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isSaving) return
    const timer = setTimeout(() => setIsSaving(false), 1500)
    return () => clearTimeout(timer)
  }, [isSaving])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button startIcon={<RiSaveLine />} loading={isSaving} onClick={() => setIsSaving(true)}>
        Save
      </Button>
      <Button variant="secondary" startIcon={<RiSaveLine />} loading>
        Saving a copy
      </Button>
      <Button variant="outline" endIcon={<RiArrowRightLine />}>
        Continue
      </Button>
    </div>
  )
}
