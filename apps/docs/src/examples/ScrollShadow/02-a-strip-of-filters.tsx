'use client'

import { ScrollShadow, Tag } from '@misoto22/folio'
import { useState } from 'react'

const TOPICS = ['Everything', 'Architecture', 'Harbour', 'Night', 'Portraits', 'Mountains', 'Weather', 'Street']

/**
 * One line of chips on a phone, sideways. The scrollbar is hidden because it
 * would sit on top of them, which leaves the fades as the only sign there is
 * more, so do not hide it where the chips happen to end at the edge. Tab moves
 * through the chips, and each one is brought clear of the fade as it takes
 * focus.
 */
export function Example() {
  const [topic, setTopic] = useState('Everything')

  return (
    <ScrollShadow label="Topics" orientation="horizontal" hideScrollbar className="w-full max-w-xs">
      <div className="flex gap-2 py-1">
        {TOPICS.map((name) => (
          <Tag key={name} active={name === topic} onClick={() => setTopic(name)}>
            {name}
          </Tag>
        ))}
      </div>
    </ScrollShadow>
  )
}
