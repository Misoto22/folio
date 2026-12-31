'use client'

import { Button, Card, Field, Input, Switch, cn } from '@misoto22/folio'
import { RiCheckLine } from '@remixicon/react'
import { useState } from 'react'
import { useLoop } from '@/lib/use-loop'
import type { StageCopy } from '@/content/stage-copy'

/** Typing, three things done, and the finished card with its button pressed. */
const BEATS = [1700, 700, 700, 1100, 260, 3200] as const
const PRESSED = 4
const DONE = 5

/** From a command to a card on the page. */
export function StartStage({ copy }: { copy: StageCopy['start'] }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const step = useLoop(box, BEATS, DONE)
  const stepsDone = Math.min(step, copy.steps.length)
  return (
    <div ref={setBox} inert className="folio-stage-split">
      <div className="folio-over-light folio-on-light flex min-w-0 flex-col justify-center gap-8 p-6 sm:p-10">
        <p className="m-0 font-mono text-body text-(--ink) sm:text-lede">
          <span className="text-(--ink-3-aa)">$ </span>
          <span key={step === 0 ? 'typing' : 'typed'} className={cn(step === 0 && 'folio-typing')}>
            {copy.command}
          </span>
        </p>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {copy.steps.map((name, index) => (
            <li
              key={name}
              data-on={index < stepsDone || undefined}
              className="folio-stage-step flex items-center gap-3 text-body text-(--ink)"
            >
              <span className="folio-stage-tick grid size-5 place-items-center rounded-(--radius-pill)">
                <RiCheckLine size={13} />
              </span>
              {name}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid place-items-center p-6 sm:p-10">
        <Card data-on={step >= copy.steps.length || undefined} className="folio-stage-card flex w-full max-w-xs flex-col gap-5 p-6">
          <p className="m-0 font-heading text-section font-semibold text-(--ink)">{copy.title}</p>
          <Field label={copy.email}>
            <Input defaultValue="ines@halden.shop" />
          </Field>
          <Switch defaultChecked>{copy.digest}</Switch>
          <Button className={cn('transition-transform duration-(--duration-press)', step === PRESSED && 'scale-95')} startIcon={step === DONE ? <RiCheckLine /> : undefined}>
            {step === DONE ? copy.done : copy.go}
          </Button>
        </Card>
      </div>
    </div>
  )
}
