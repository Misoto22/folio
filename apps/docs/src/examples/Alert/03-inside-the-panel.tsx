'use client'

import { Alert, Button, Metric } from '@misoto22/folio'
import { useState } from 'react'

const BARS = [38, 52, 44, 61, 57, 78, 66]

/**
 * One panel failed; the rest of the page still works. Replacing the whole view
 * would throw away the two numbers that did arrive. The tone is warning rather
 * than danger for the same reason: nothing the reader did has failed. Press
 * reload and the panel fills in where the alert stood, at the same height, so
 * nothing below it moves.
 */
export function Example() {
  const [state, setState] = useState<'failed' | 'loading' | 'ready'>('failed')

  const reload = () => {
    setState('loading')
    setTimeout(() => setState('ready'), 1000)
  }

  return (
    <div className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="flex gap-10 sm:flex-col sm:gap-6">
        <Metric className="bg-transparent p-0 shadow-none" label="Sales today" value="$1,846" />
        <Metric className="bg-transparent p-0 shadow-none" label="Orders" value="17" />
      </div>
      <div className="flex min-h-48 flex-col">
        <p className="m-0 mb-4 text-sm text-(--ink-2)">Visitors this week</p>
        {state === 'ready' ? (
          <div className="flex flex-1 items-end gap-2" role="img" aria-label="Visitors by day, highest on Saturday">
            {BARS.map((bar, day) => (
              <span
                key={day}
                className="flex-1 origin-bottom rounded-t-(--radius-xs) bg-(--accent) transition-[scale] duration-(--duration-settle) ease-(--spring) motion-safe:starting:scale-y-0"
                style={{ height: `${bar * 1.25}%`, transitionDelay: `${day * 40}ms` }}
              />
            ))}
          </div>
        ) : (
          <Alert
            tone="warning"
            title="Visitor numbers are late"
            className="my-auto"
            action={<Button size="sm" variant="secondary" loading={state === 'loading'} onClick={reload}>Reload</Button>}
          >
            Counting has fallen behind. Your sales and orders are up to date.
          </Alert>
        )}
      </div>
    </div>
  )
}
