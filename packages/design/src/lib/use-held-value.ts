'use client'

import { useState } from 'react'

/**
 * A value that may be the caller's or the control's own.
 *
 * The usual `value ?? internal` gets clearing wrong. A caller that clears by
 * setting `value` back to `undefined` has said "empty", and falls through to
 * whatever the control last remembered — so the old date reappears. Here the
 * internal copy follows every change of `value`, including the one to nothing,
 * and `null` says "held, and empty" outright.
 *
 * `toText` decides whether two values are the same, because `value={new
 * Date(…)}` written inline is a new object on every render.
 */
export function useHeldValue<T>(
  value: T | null | undefined,
  defaultValue: T | null | undefined,
  toText: (value: T) => string,
): [current: T | undefined, hold: (next: T | undefined) => void] {
  const incoming = value == null ? '' : toText(value)
  const [seen, setSeen] = useState(incoming)
  const [own, setOwn] = useState<T | undefined>(value ?? defaultValue ?? undefined)

  if (incoming !== seen) {
    setSeen(incoming)
    setOwn(value ?? undefined)
  }
  return [value === undefined ? own : (value ?? undefined), setOwn]
}
