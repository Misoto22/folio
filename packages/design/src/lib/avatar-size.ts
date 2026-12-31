'use client'

import { createContext } from 'react'
import type { AvatarSize } from '../components/Avatar/Avatar'

/** The size an enclosing `AvatarGroup` has decided for every circle in it. */
export const AvatarGroupSizeContext = createContext<AvatarSize | null>(null)
