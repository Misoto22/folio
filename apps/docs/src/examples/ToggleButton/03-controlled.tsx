'use client'

import { Text, ToggleButton } from '@misoto22/folio'
import { useState } from 'react'

/**
 * With pressed, the state is yours and the button only asks. That is the shape
 * for anything a server has to agree to, since the press can wait, or be
 * refused, without the button having already said yes.
 */
export function Example() {
  const [isFollowing, setIsFollowing] = useState(false)

  return (
    <div className="flex items-center gap-4">
      <ToggleButton variant="outline" size="sm" pressed={isFollowing} onPressedChange={setIsFollowing}>
        Follow
      </ToggleButton>
      <Text size="sm" tone="muted">
        {isFollowing ? 'New posts arrive in your feed.' : 'Not in your feed.'}
      </Text>
    </div>
  )
}
