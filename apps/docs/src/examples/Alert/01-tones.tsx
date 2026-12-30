'use client'

import { Alert, Button, ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { useState } from 'react'
import { ProductImage } from '@/components/ProductImage'

const NEWS = {
  info: { title: 'Leaves on Monday', body: 'We pack on weekdays. You can still change the address.', action: 'Change address' },
  success: { title: 'Delivered at 10:42', body: 'Left with your neighbour at number 12.', action: undefined },
  warning: { title: 'A day late', body: 'Rain has closed the road north. We expect it on Thursday.', action: 'Follow the parcel' },
  danger: { title: 'Your card was declined', body: 'We are holding the lamp for you until Friday.', action: 'Use another card' },
} as const

type Tone = keyof typeof NEWS

/**
 * The four tones, as four things that can happen to one order. The tone is the
 * message’s severity and not its decoration: danger carries role alert and
 * interrupts whatever the screen reader was saying, because what the reader is
 * doing is already failing, and the other three carry role status and wait for
 * a pause. The icon and the words say it as well as the colour, so the meaning
 * survives a grey print. Show the one that is true now: a stack of them is a
 * queue of announcements.
 */
export function Example() {
  const [tone, setTone] = useState<Tone>('warning')
  const news = NEWS[tone]

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <ToggleGroup type="single" fullWidth size="sm" aria-label="What happened" value={tone} onValueChange={(value) => value && setTone(value as Tone)}>
        <ToggleGroupItem value="info">Packed</ToggleGroupItem>
        <ToggleGroupItem value="success">Delivered</ToggleGroupItem>
        <ToggleGroupItem value="warning">Late</ToggleGroupItem>
        <ToggleGroupItem value="danger">Unpaid</ToggleGroupItem>
      </ToggleGroup>
      <div className="flex items-center gap-4">
        <span className="grid size-20 shrink-0 place-items-center rounded-(--radius-lg) bg-(--control-fill)">
          <ProductImage id="lamp" isSmall className="size-20" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 font-medium text-(--ink)">Halden lamp, opal</p>
          <p className="m-0 mt-1 text-sm text-(--ink-3-aa)">Order 4417 · 12 March</p>
        </div>
        <p className="m-0 self-start pt-3 tabular-nums text-(--ink)">$148</p>
      </div>
      <Alert
        key={tone}
        tone={tone}
        title={news.title}
        action={news.action && <Button size="sm" variant="secondary">{news.action}</Button>}
        className="motion-safe:animate-[folio-panel-in_var(--duration-settle)_var(--ease)]"
      >
        {news.body}
      </Alert>
    </div>
  )
}
