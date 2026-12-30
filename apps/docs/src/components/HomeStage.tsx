'use client'

import {
  Avatar,
  AvatarGroup,
  Button,
  Card,
  CardBody,
  Checkbox,
  InputOTP,
  Progress,
  Slider,
  StatusPill,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from '@misoto22/folio'
import { useEffect, useState, type ReactNode } from 'react'
import { useMessages } from '@/i18n/useLocale'
import { AXES, useTheme, type Axis } from './ThemeProvider'

export interface HomeStageCopy {
  label: string
  deploy: string
  idle: string
  running: string
  live: string
  start: string
  again: string
  team: string
  code: string
  codeHint: string
  codeDone: string
  dial: string
  dialNote: string
  alerts: string
  digest: string
  autosave: string
  receipt: string
  traffic: string
}

/** How far one tick of the pretend deploy moves the bar, and how long it waits. */
const STEP = 20
const TICK_MS = 260

const PEOPLE = ['AL', 'GH', 'KJ', 'MH', 'RP']

/**
 * The system, in the reader's hands, above the fold.
 *
 * This was a band of components sliding past, inert, cut off at both edges. It
 * showed that they exist and nothing about how they behave, which is most of
 * what a component library is. Every control here answers: the deploy runs, the
 * code fills, and the dial re-skins the site around it, which is the argument
 * the page is making.
 */
export function HomeStage({ copy }: { copy: HomeStageCopy }) {
  return (
    <section aria-label={copy.label} className="grid content-start gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Deploy copy={copy} />
        <Code copy={copy} />
      </div>
      <div className="flex flex-col gap-4">
        <Dial copy={copy} />
        <Preferences copy={copy} />
      </div>
    </section>
  )
}

/** The last tile of a column takes up the slack, so both columns end on one line. */
function Tile({ children }: { children: ReactNode }) {
  return (
    <Card className="last:flex-1">
      <CardBody className="flex flex-col gap-4">{children}</CardBody>
    </Card>
  )
}

function TileTitle({ children }: { children: ReactNode }) {
  return <h2 className="m-0 text-sm font-medium text-(--ink)">{children}</h2>
}

function Deploy({ copy }: { copy: HomeStageCopy }) {
  const [progress, setProgress] = useState<number | null>(null)
  const isRunning = progress !== null && progress < 100
  const isLive = progress === 100

  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(() => setProgress((value) => Math.min(100, (value ?? 0) + STEP)), TICK_MS)
    return () => clearTimeout(timer)
  }, [isRunning, progress])

  return (
    <Tile>
      <div className="flex items-center justify-between gap-3">
        <TileTitle>{copy.deploy}</TileTitle>
        <StatusPill tone={isLive ? 'success' : 'neutral'}>
          {isLive ? copy.live : isRunning ? copy.running : copy.idle}
        </StatusPill>
      </div>
      <Slider label={copy.traffic} defaultValue={[70]} max={100} step={5} showValue format={(n) => `${n}%`} />
      <Progress label={copy.deploy} value={progress ?? 0} />
      <div className="flex items-center justify-between gap-3">
        <AvatarGroup label={copy.team} size="sm" max={3}>
          {PEOPLE.map((initials) => (
            <Avatar key={initials} alt={initials} fallback={initials} />
          ))}
        </AvatarGroup>
        <Button size="sm" loading={isRunning} onClick={() => setProgress(0)}>
          {isLive ? copy.again : copy.start}
        </Button>
      </div>
    </Tile>
  )
}

function Code({ copy }: { copy: HomeStageCopy }) {
  const [code, setCode] = useState('22')
  const isFull = code.length === 4
  return (
    <Tile>
      <div className="flex flex-col gap-1">
        <TileTitle>{copy.code}</TileTitle>
        <p aria-live="polite" className="m-0 text-meta text-(--ink-3-aa)">
          {isFull ? copy.codeDone : copy.codeHint}
        </p>
      </div>
      <InputOTP aria-label={copy.code} length={4} value={code} onValueChange={setCode} />
    </Tile>
  )
}

const DIALS = ['radius', 'surface'] as const satisfies readonly Axis[]
/** Three of the grounds: the ones that differ at a glance. */
const SHOWN: Record<(typeof DIALS)[number], readonly string[]> = {
  radius: AXES.radius,
  surface: ['paper', 'linen', 'cool'],
}

function Dial({ copy }: { copy: HomeStageCopy }) {
  const { theme, set } = useTheme()
  const t = useMessages()
  return (
    <Tile>
      <div className="flex flex-col gap-1">
        <TileTitle>{copy.dial}</TileTitle>
        <p className="m-0 text-meta text-(--ink-3-aa)">{copy.dialNote}</p>
      </div>
      {DIALS.map((axis) => (
        <ToggleGroup
          key={axis}
          type="single"
          size="sm"
          fullWidth
          aria-label={t.themes.axes[axis]}
          value={theme[axis]}
          onValueChange={(next) => next && set(axis, next)}
        >
          {SHOWN[axis].map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {t.themes.values[value] ?? value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ))}
    </Tile>
  )
}

function Preferences({ copy }: { copy: HomeStageCopy }) {
  return (
    <Tile>
      <TileTitle>{copy.alerts}</TileTitle>
      <div className="flex flex-col gap-3">
        <Switch defaultChecked>{copy.digest}</Switch>
        <Switch>{copy.autosave}</Switch>
        <Checkbox defaultChecked>{copy.receipt}</Checkbox>
      </div>
    </Tile>
  )
}
