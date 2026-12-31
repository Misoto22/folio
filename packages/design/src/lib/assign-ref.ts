import type { Ref } from 'react'

/**
 * Hands a node to a caller's ref, for a component that needs the same node.
 *
 * Returns what a callback ref returns: React 19 calls that function when the
 * node goes away, and dropping it would leak whatever the caller set up.
 */
export function assignRef<T>(ref: Ref<T> | undefined, node: T | null): void | (() => void) {
  if (typeof ref === 'function') return ref(node)
  if (ref) ref.current = node
}
