'use client'

import { Tag } from '@misoto22/folio'
import { Aperture, MapPin } from '@misoto22/folio/icons'
import { useState } from 'react'

/**
 * Three sizes, with a glyph before the label. The last row shows a filter that
 * does not apply right now: disabled turns off the toggle and the remove button
 * together and keeps the word readable, so the reader sees which filter is out
 * rather than wondering where it went.
 */
export function Example() {
  const [isOn, setIsOn] = useState(true)

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Tag size="sm" icon={MapPin}>Kyoto</Tag>
        <Tag icon={MapPin}>Kyoto</Tag>
        <Tag size="lg" icon={MapPin}>Kyoto</Tag>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Tag size="lg" icon={Aperture} active={isOn} onClick={() => setIsOn(!isOn)}>
          Film only
        </Tag>
        <Tag
          size="lg"
          disabled
          active={false}
          onClick={() => {}}
          onRemove={() => {}}
          removeLabel="Remove Digital filter"
        >
          Digital
        </Tag>
      </div>
    </div>
  )
}
