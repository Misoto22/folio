'use client'

import { Button, Card, CardBody, Checkbox, InputOTP, Meter, RadioGroup, RadioGroupItem, Switch, ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { RiRestartLine } from '@remixicon/react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { useMessages } from '@/i18n/useLocale'

const DURATIONS = [
  '--duration-press',
  '--duration-exit',
  '--duration-fast',
  '--duration-base',
  '--duration-slow',
  '--duration-settle',
] as const

const CURVES = ['--spring', '--spring-lively', '--ease', '--ease-enter', '--ease-exit'] as const

/** Slowed by the same factor on every track: at full speed a curve is too quick to compare. */
const SLOWED = 'calc(var(--duration-settle) * 3)'

const CASCADE = 6

/**
 * The motion tokens, running.
 *
 * A table that says `0.22s` tells a reader nothing they can feel. Each figure
 * replays on demand, by remounting: the run count is the key, so a second press
 * starts the animation from its first frame whether or not the last one landed.
 *
 * Under reduced motion every mark is simply where it ends up, and the page says
 * so, because a Replay button that appears to do nothing reads as broken.
 */
export function MotionLab() {
  const t = useMessages().motionLab
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 hidden rounded-(--radius) bg-(--paper-2) px-4 py-3 text-meta text-(--ink-2) motion-reduce:block">
        {t.reduced}
      </p>

      <Figure title={t.durations} note={t.durationsNote} replay={t.replay}>
        {(run) => (
          <div className="flex flex-col gap-4">
            {DURATIONS.map((token) => (
              <Track key={token} label={token} run={run} style={{ '--run': `var(${token})` }} />
            ))}
          </div>
        )}
      </Figure>

      <Figure title={t.curve} note={t.curveNote} replay={t.replay}>
        {(run) => (
          <div className="flex flex-col gap-4">
            {CURVES.map((token) => (
              <Track key={token} label={token} run={run} style={{ '--run': SLOWED, '--run-ease': `var(${token})` }} />
            ))}
            <Track label="linear" run={run} style={{ '--run': SLOWED, '--run-ease': 'linear' }} />
          </div>
        )}
      </Figure>

      <Figure title={t.cascade} note={t.cascadeNote} replay={t.replay}>
        {(run) => (
          <div key={run} aria-hidden className="grid grid-cols-6 gap-2">
            {Array.from({ length: CASCADE }, (_, index) => (
              <span
                key={index}
                className="h-14 rounded-(--radius) bg-(--accent-muted) motion-safe:animate-[folio-route-in_var(--duration-slow)_var(--ease-enter)_backwards]"
                style={{ animationDelay: `calc(var(--stagger) * ${index})` }}
              />
            ))}
          </div>
        )}
      </Figure>

      <Figure title={t.controls} note={t.controlsNote} replay={t.replay}>
        {(run) => <Controls key={run} />}
      </Figure>
    </div>
  )
}

function Figure({
  title,
  note,
  replay,
  children,
}: {
  title: string
  note: string
  replay: string
  children: (run: number) => ReactNode
}) {
  const [run, setRun] = useState(0)
  return (
    <Card>
      <CardBody className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-body font-medium text-(--ink)">{title}</h3>
            <p className="m-0 max-w-(--w-reading) text-meta text-(--ink-2)">{note}</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="shrink-0 whitespace-nowrap"
            startIcon={<RiRestartLine />}
            aria-label={`${replay}: ${title}`}
            onClick={() => setRun((count) => count + 1)}
          >
            {replay}
          </Button>
        </div>
        {children(run)}
      </CardBody>
    </Card>
  )
}

function Track({
  label,
  run,
  style,
}: {
  label: string
  run: number
  style: Partial<Record<'--run' | '--run-ease', string>>
}) {
  return (
    <div className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <code className="font-mono text-caption text-(--ink-2)">{label}</code>
      <span aria-hidden className="relative block h-5">
        <span className="absolute inset-x-0 top-1/2 h-px bg-(--rule-2)" />
        <span
          key={run}
          data-folio-animated
          className="folio-runner absolute top-0 rounded-(--radius-pill) bg-(--accent)"
          style={style as CSSProperties}
        />
      </span>
    </div>
  )
}

/** The components whose own movement is worth pressing. */
function Controls() {
  const t = useMessages().motionLab
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <Checkbox defaultChecked>{t.tick}</Checkbox>
        <Switch defaultChecked>{t.flip}</Switch>
        <RadioGroup defaultValue="a" aria-label={t.pick} orientation="horizontal">
          <RadioGroupItem value="a">A</RadioGroupItem>
          <RadioGroupItem value="b">B</RadioGroupItem>
          <RadioGroupItem value="c">C</RadioGroupItem>
        </RadioGroup>
      </div>
      <div className="flex flex-col gap-4">
        <ToggleGroup type="single" defaultValue="1" size="sm" aria-label={t.slide}>
          {['1', '2', '3'].map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <InputOTP aria-label={t.type} length={4} defaultValue="24" />
        <Meter label={t.fill} value={68} />
      </div>
    </div>
  )
}
