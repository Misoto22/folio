'use client'

import { Button, Switch } from '@misoto22/folio'
import { WorkflowFigure, type StepStatus } from '@misoto22/folio/diagrams'
import { useEffect, useState } from 'react'

type Frame = Record<string, StepStatus>

const START: Frame[] = [
  { merge: 'done', checks: 'running' },
  { merge: 'done', checks: 'done', some: 'running' },
]
const SHIPS: Frame[] = [
  ...START,
  { merge: 'done', checks: 'done', some: 'done', all: 'running' },
  { merge: 'done', checks: 'done', some: 'done', all: 'done' },
]
const FAILS: Frame[] = [
  ...START,
  { merge: 'done', checks: 'done', some: 'failed', back: 'running' },
  { merge: 'done', checks: 'done', some: 'failed', back: 'done', tell: 'running' },
  { merge: 'done', checks: 'done', some: 'failed', back: 'done', tell: 'done' },
]

/**
 * One release, as it runs. Give the steps a status and the figure is a run
 * rather than the process at rest: finished steps are ticked, a light crosses
 * the line into the step under way, and what has not happened yet recedes. Turn
 * the switch on and the same process takes its other way out, into the lane
 * marked exception. mainPath names the steps a reader should follow first, and
 * the lines between them are the heavy ones.
 */
export function Example() {
  const [isFailing, setIsFailing] = useState(false)
  const [step, setStep] = useState(0)
  const frames = isFailing ? FAILS : SHIPS
  const isOver = step >= frames.length - 1

  useEffect(() => {
    if (isOver) return
    const timer = setTimeout(() => setStep(step + 1), 1500)
    return () => clearTimeout(timer)
  }, [step, isOver, isFailing])

  const status = (id: string) => frames[step]?.[id] ?? 'waiting'

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Switch
          checked={isFailing}
          onCheckedChange={(next) => {
            setIsFailing(next)
            setStep(0)
          }}
        >
          Errors rise at 5%
        </Switch>
        <Button size="sm" variant="secondary" disabled={!isOver} onClick={() => setStep(0)}>
          Run it again
        </Button>
      </div>
      <WorkflowFigure
        heading={false}
        legend="hidden"
        spec={{
          meta: { title: 'Releasing gift cards' },
          lanes: [
            { id: 'release', label: 'Release' },
            { id: 'recover', label: 'If it goes wrong', variant: 'exception' },
          ],
          nodes: [
            { id: 'merge', lane: 'release', col: 0, label: 'Merge', sublabel: 'Gift cards, #482', status: status('merge') },
            { id: 'checks', lane: 'release', col: 1, label: 'Checks', sublabel: '312 tests', status: status('checks') },
            { id: 'some', lane: 'release', col: 2, label: '5% of shoppers', sublabel: 'For ten minutes', status: status('some') },
            { id: 'all', lane: 'release', col: 3, label: 'Everyone', sublabel: 'v2.14 is live', status: status('all') },
            { id: 'back', lane: 'recover', col: 2, label: 'Back to v2.13', sublabel: 'In one step', status: status('back') },
            { id: 'tell', lane: 'recover', col: 1, label: 'Tell the author', sublabel: 'With the errors', status: status('tell') },
          ],
          mainPath: ['merge', 'checks', 'some', 'all'],
          edges: [
            { id: 'a', from: 'merge', to: 'checks' },
            { id: 'b', from: 'checks', to: 'some', label: 'All pass' },
            { id: 'c', from: 'some', to: 'all', label: 'Healthy' },
            { id: 'd', from: 'some', to: 'back', label: 'Errors rise', role: 'error' },
            { id: 'e', from: 'back', to: 'tell', role: 'error' },
          ],
        }}
      />
    </div>
  )
}
