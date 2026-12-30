import { useSyncExternalStore } from 'react'

/**
 * Whether the home page's light is on. The switch in the headline sets it; the
 * headline, the masthead over it and the light itself all read it, and they sit
 * in three different subtrees.
 */
let isLit = true
const listeners = new Set<() => void>()

export function setHomeLight(next: boolean): void {
  isLit = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useHomeLight(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isLit,
    () => true,
  )
}
