'use client'

import { useRef } from 'react'
import type { SceneName } from '@/content/scenes'
import { useLean } from '@/lib/lean'

/**
 * The ground a page opens on: a corner of the home page's table, under the
 * accent's light.
 *
 * The render has no colour of its own and is multiplied into the light, so one
 * picture serves every accent, both modes and every group's turn of hue. It sits
 * outside the page column because it runs the full width of the window, behind
 * the masthead and the rail, and both of those are glass over it.
 */
export function PageLight({ scene }: { scene: SceneName }) {
  const ground = useRef<HTMLDivElement>(null)
  useLean(ground)
  return (
    <div ref={ground} aria-hidden className="folio-ground">
      {/* Keyed, so the next corner comes in over the light rather than swapping. */}
      <img key={scene} src={`/scenes/${scene}.webp`} alt="" width={2000} height={1000} className="folio-ground-scene" />
    </div>
  )
}
