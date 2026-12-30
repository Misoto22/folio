'use client'

import { useSyncExternalStore } from 'react'

// Nothing to subscribe to: a browser's language does not change under a page.
const subscribe = () => () => {}
const readBrowser = () => new Intl.DateTimeFormat().resolvedOptions().locale
const readServer = () => 'en-US'

/**
 * The locale to format in: the one given, or the reader's own.
 *
 * A server does not know the reader's, and guessing its own is worse than
 * guessing a fixed one — a field whose ORDER differs between the two renders is
 * a hydration error, not a flicker. So the server and the first client render
 * agree on `en-US`, and the browser's own locale takes over straight after.
 * Passing `locale` is what avoids the swap.
 */
export function useLocale(locale?: string): string {
  const browser = useSyncExternalStore(subscribe, readBrowser, readServer)
  return locale ?? browser
}
