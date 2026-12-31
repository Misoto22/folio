'use client'

import { Button, Card, Checkbox, Field, Input } from '@misoto22/folio'
import { RiTerminalBoxLine } from '@remixicon/react'
import { useState } from 'react'
import { useLoop } from '@/lib/use-loop'
import type { StageCopy } from '@/content/stage-copy'

/** Asked, three pages of the package read, and the form. */
const BEATS = [1200, 800, 800, 800, 4200] as const
const BUILT = 4

/** An assistant that reads the package before it writes with it. */
export function AgentStage({ copy }: { copy: StageCopy['agents'] }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const step = useLoop(box, BEATS, BUILT)
  return (
    <div ref={setBox} inert className="folio-stage-split">
      <div className="folio-over-light folio-on-light flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-10">
        <p className="m-0 self-end rounded-(--radius-lg) rounded-ee-(--radius-xs) bg-(--quiet-fill) px-4 py-3 text-body text-(--ink)">{copy.ask}</p>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {copy.steps.map((name, index) => (
            <li key={name} data-on={index < step || undefined} className="folio-stage-step flex items-center gap-2.5 font-mono text-meta text-(--ink)">
              <RiTerminalBoxLine size={16} />
              {name}
            </li>
          ))}
        </ul>
        <p data-on={step === BUILT || undefined} className="folio-stage-step m-0 text-body text-(--ink)">{copy.reply}</p>
      </div>
      <div className="grid place-items-center p-6 sm:p-10">
        <Card data-on={step === BUILT || undefined} className="folio-stage-card flex w-full max-w-xs flex-col gap-5 p-6">
          <p className="m-0 font-heading text-section font-semibold text-(--ink)">{copy.title}</p>
          <Field label={copy.email}>
            <Input defaultValue="ines@halden.shop" />
          </Field>
          <Checkbox defaultChecked>{copy.keep}</Checkbox>
          <Button>{copy.go}</Button>
        </Card>
      </div>
    </div>
  )
}
