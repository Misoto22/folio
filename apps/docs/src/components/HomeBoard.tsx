'use client'

import {
  Avatar,
  AvatarGroup,
  Button,
  Calendar,
  Card,
  CardBody,
  Checkbox,
  Field,
  InputGroup,
  InputOTP,
  Progress,
  Select,
  SelectItem,
  Separator,
  Slider,
  StatusPill,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from '@misoto22/folio'
import {
  RiBellLine,
  RiCheckLine,
  RiGithubFill,
  RiMailLine,
  RiMoonLine,
  RiPriceTag3Line,
  RiRocketLine,
  RiSaveLine,
  RiShieldCheckLine,
  type RemixiconComponentType,
} from '@remixicon/react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { CountUp } from '@/components/CountUp'
import { calendarLanguage } from '@/i18n/calendar'
import { useLocale } from '@/i18n/useLocale'

export interface HomeBoardCopy {
  label: string
  signIn: { title: string; note: string; github: string; or: string; email: string; remember: string; go: string }
  settings: { title: string; digest: string; digestNote: string; autosave: string; autosaveNote: string; quiet: string; quietNote: string }
  visits: { title: string; note: string; range: string; week: string; year: string; unit: string }
  code: { title: string; note: string; done: string; verify: string; verified: string }
  calendar: string
  budget: { title: string; note: string; spent: string; left: string; day: string }
  team: { title: string; note: string; role: string; roles: Record<Role, string> }
  release: { title: string; note: string; ready: string; running: string; live: string; start: string; again: string; progress: string; reviewers: string; checks: readonly string[] }
}

/**
 * The system in the reader's hands, right under the headline.
 *
 * Every tile answers: the code fills, the chart redraws, the release runs. A
 * library is mostly how its parts behave, and a picture of one says nothing
 * about that. Four columns on a desktop, two on a tablet, one on a phone, where
 * four of the tiles are enough before the page goes on.
 */
export function HomeBoard({ copy }: { copy: HomeBoardCopy }) {
  return (
    <section
      aria-label={copy.label}
      className="grid items-stretch gap-4 text-start md:grid-cols-2 xl:grid-cols-4"
    >
      {[
        [<SignIn key="a" copy={copy.signIn} />, <Settings key="b" copy={copy.settings} />],
        [<Visits key="a" copy={copy.visits} />, <Code key="b" copy={copy.code} />],
        [<Month key="a" label={copy.calendar} />, <Budget key="b" copy={copy.budget} />],
        [<Team key="a" copy={copy.team} />, <Release key="b" copy={copy.release} />],
      ].map((column, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-4">
          {column}
        </div>
      ))}
    </section>
  )
}

/** The last tile of a column takes up the slack, so every column ends on one line. */
function Tile({ step, isExtra, className, children }: { step: number; isExtra?: boolean; className?: string; children: ReactNode }) {
  return (
    <Card data-sheen="" className={cn('folio-arrive last:flex-1', isExtra && 'max-md:hidden')} style={{ '--step': step } as CSSProperties}>
      <CardBody className={cn('flex h-full flex-col gap-4 p-5', className)}>{children}</CardBody>
    </Card>
  )
}

function Title({ title, note, end }: { title: string; note?: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-(--ink)">{title}</h2>
        {note && <p className="m-0 text-meta text-(--ink-3-aa)">{note}</p>}
      </div>
      {end}
    </div>
  )
}

function SignIn({ copy }: { copy: HomeBoardCopy['signIn'] }) {
  return (
    <Tile step={2}>
      <Title title={copy.title} note={copy.note} />
      <Button variant="secondary" className="w-full" startIcon={<RiGithubFill />}>
        {copy.github}
      </Button>
      <Separator label={copy.or} />
      <Field label={copy.email}>
        <InputGroup prefix={<RiMailLine size={16} />} type="email" autoComplete="off" placeholder="maya@example.com" />
      </Field>
      <Checkbox defaultChecked>{copy.remember}</Checkbox>
      <Button className="w-full">{copy.go}</Button>
    </Tile>
  )
}

function Settings({ copy }: { copy: HomeBoardCopy['settings'] }) {
  const rows: { icon: RemixiconComponentType; name: string; note: string; isOn: boolean }[] = [
    { icon: RiBellLine, name: copy.digest, note: copy.digestNote, isOn: true },
    { icon: RiSaveLine, name: copy.autosave, note: copy.autosaveNote, isOn: true },
    { icon: RiMoonLine, name: copy.quiet, note: copy.quietNote, isOn: false },
  ]
  return (
    <Tile step={6} isExtra>
      <Title title={copy.title} />
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {rows.map(({ icon: Icon, name, note, isOn }) => (
          <li key={name} className="flex items-center gap-3">
            <Icon size={18} aria-hidden className="shrink-0 text-(--ink-3-aa)" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium text-(--ink)">{name}</span>
              <span className="text-meta text-(--ink-3-aa)">{note}</span>
            </span>
            <Switch aria-label={name} defaultChecked={isOn} />
          </li>
        ))}
      </ul>
    </Tile>
  )
}

const VISITS = {
  week: [4.2, 5.1, 3.8, 6.4, 7.2, 5.9, 8.1],
  year: [31, 38, 36, 44, 52, 49, 58],
} as const
type Range = keyof typeof VISITS

/** Seven weekdays from Monday, or the last seven months up to July. */
function barLabels(range: Range, locale: string): string[] {
  const format = new Intl.DateTimeFormat(locale, range === 'week' ? { weekday: 'narrow', timeZone: 'UTC' } : { month: 'narrow', timeZone: 'UTC' })
  return VISITS[range].map((_, index) =>
    format.format(range === 'week' ? Date.UTC(2026, 5, index + 1) : Date.UTC(2026, index, 1)),
  )
}

function Visits({ copy }: { copy: HomeBoardCopy['visits'] }) {
  const locale = useLocale()
  const [range, setRange] = useState<Range>('week')
  const [picked, setPicked] = useState<number>(VISITS.week.length - 1)
  const data = VISITS[range]
  const top = Math.max(...data)
  const labels = barLabels(range, locale)
  return (
    <Tile step={3}>
      <Title title={copy.title} note={copy.note} />
      <ToggleGroup
        type="single"
        size="sm"
        fullWidth
        aria-label={copy.range}
        value={range}
        onValueChange={(next) => {
          if (!next) return
          setRange(next as Range)
          setPicked(VISITS[next as Range].length - 1)
        }}
      >
        <ToggleGroupItem value="week">{copy.week}</ToggleGroupItem>
        <ToggleGroupItem value="year">{copy.year}</ToggleGroupItem>
      </ToggleGroup>
      <p aria-live="polite" className="m-0 flex items-baseline gap-2">
        <span className="text-title leading-none font-semibold tracking-tight text-(--ink)">
          <CountUp value={data[picked]!} digits={1} />k
        </span>
        <span className="text-meta text-(--ink-3-aa)">{copy.unit}</span>
      </p>
      <div className="flex h-28 gap-1.5">
        {data.map((value, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={picked === index}
            aria-label={`${labels[index]} ${index + 1}, ${value}k`}
            onClick={() => setPicked(index)}
            className="group/bar flex min-w-0 flex-1 cursor-pointer flex-col justify-end gap-2 rounded-(--radius-sm) text-caption text-(--ink-3-aa) aria-pressed:font-medium aria-pressed:text-(--ink)"
          >
            <span className="flex flex-1 items-end">
              <span
                className="folio-bar block w-full rounded-(--radius-sm) bg-(--control-fill-hover) group-hover/bar:bg-(--accent-muted) group-aria-pressed/bar:bg-(--accent)"
                style={{ height: `${(value / top) * 100}%`, '--step': index } as CSSProperties}
              />
            </span>
            {labels[index]}
          </button>
        ))}
      </div>
    </Tile>
  )
}

const CODE_LENGTH = 4

function Code({ copy }: { copy: HomeBoardCopy['code'] }) {
  const [code, setCode] = useState('22')
  const [isVerified, setIsVerified] = useState(false)
  const isFull = code.length === CODE_LENGTH
  return (
    <Tile step={7} isExtra>
      <Title title={copy.title} note={<span aria-live="polite">{isFull ? copy.done : copy.note}</span>} />
      <InputOTP
        aria-label={copy.title}
        length={CODE_LENGTH}
        value={code}
        onValueChange={(next) => {
          setCode(next)
          setIsVerified(false)
        }}
      />
      <Button
        variant={isVerified ? 'secondary' : 'primary'}
        className="mt-auto w-full"
        disabled={!isFull}
        startIcon={isVerified ? <RiCheckLine /> : <RiShieldCheckLine />}
        onClick={() => setIsVerified(true)}
      >
        {isVerified ? copy.verified : copy.verify}
      </Button>
    </Tile>
  )
}

function Month({ label }: { label: string }) {
  const locale = useLocale()
  const [day, setDay] = useState<Date | undefined>(() => new Date(2026, 5, 18))
  return (
    <Tile step={4} isExtra className="items-center p-2">
      <Calendar
        mode="single"
        className="border-0 bg-transparent p-3 shadow-none"
        selected={day}
        onSelect={setDay}
        defaultMonth={new Date(2026, 5, 1)}
        {...calendarLanguage(locale, label)}
      />
    </Tile>
  )
}

const MONTH_DAYS = 30

function Budget({ copy }: { copy: HomeBoardCopy['budget'] }) {
  const [limit, setLimit] = useState(320)
  const spent = 140
  return (
    <Tile step={8} isExtra>
      <Title title={copy.title} note={copy.note} />
      <Slider
        label={copy.title}
        value={[limit]}
        onValueChange={([next]) => setLimit(next!)}
        min={spent}
        max={500}
        step={10}
        showValue
        format={(value) => `$${value}`}
      />
      <dl className="m-0 mt-auto flex flex-col gap-2 text-meta">
        {[
          [copy.spent, `$${spent}`],
          [copy.left, `$${limit - spent}`],
          [copy.day, `$${((limit - spent) / MONTH_DAYS).toFixed(2)}`],
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-3">
            <dt className="text-(--ink-3-aa)">{name}</dt>
            <dd className="m-0 font-medium text-(--ink) tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  )
}

type Role = 'owner' | 'editor' | 'viewer'

const PEOPLE: { name: string; mail: string; role: Role }[] = [
  { name: 'Ada Lin', mail: 'ada@example.com', role: 'owner' },
  { name: 'Grace Ho', mail: 'grace@example.com', role: 'editor' },
  { name: 'Kai Jones', mail: 'kai@example.com', role: 'editor' },
  { name: 'Mina Hart', mail: 'mina@example.com', role: 'viewer' },
]

const initials = (name: string) => name.split(' ').map((word) => word[0]).join('')

function Team({ copy }: { copy: HomeBoardCopy['team'] }) {
  return (
    <Tile step={5}>
      <Title title={copy.title} note={copy.note} />
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {PEOPLE.map((person) => (
          <li key={person.name} className="flex items-center gap-3">
            <Avatar alt="" fallback={initials(person.name)} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-(--ink)">{person.name}</span>
              <span className="truncate text-meta text-(--ink-3-aa) md:hidden">{person.mail}</span>
            </span>
            {/* The owner's role is the same field, locked, so the column of
                roles is one width and one height all the way down. */}
            <Select
              size="sm"
              label={`${copy.role}, ${person.name}`}
              defaultValue={person.role}
              disabled={person.role === 'owner'}
              className="w-auto shrink-0"
            >
              {(['owner', 'editor', 'viewer'] as const).map((role) => (
                <SelectItem key={role} value={role} disabled={role === 'owner'}>
                  {copy.roles[role]}
                </SelectItem>
              ))}
            </Select>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

/** How far one tick of the pretend release moves the bar, and how long it waits. */
const STEP = 20
const TICK_MS = 380

function Release({ copy }: { copy: HomeBoardCopy['release'] }) {
  const [progress, setProgress] = useState<number | null>(null)
  const isRunning = progress !== null && progress < 100
  const isLive = progress === 100

  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(() => setProgress((value) => Math.min(100, (value ?? 0) + STEP)), TICK_MS)
    return () => clearTimeout(timer)
  }, [isRunning, progress])

  return (
    <Tile step={9}>
      <Title
        title={copy.title}
        note={copy.note}
        end={
          <StatusPill tone={isLive ? 'success' : 'neutral'}>
            {isLive ? copy.live : isRunning ? copy.running : copy.ready}
          </StatusPill>
        }
      />
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm text-(--ink-2)">
        {copy.checks.map((check) => (
          <li key={check} className="flex items-center gap-2">
            <RiCheckLine size={16} aria-hidden className="shrink-0 text-(--ok)" />
            {check}
          </li>
        ))}
      </ul>
      <Progress label={copy.progress} value={progress ?? 0} />
      <div className="mt-auto flex items-center justify-between gap-3">
        <AvatarGroup label={copy.reviewers} size="sm" max={3}>
          {PEOPLE.map((person) => (
            <Avatar key={person.name} alt={person.name} fallback={initials(person.name)} />
          ))}
        </AvatarGroup>
        <Button size="sm" loading={isRunning} startIcon={isLive ? <RiPriceTag3Line /> : <RiRocketLine />} onClick={() => setProgress(0)}>
          {isLive ? copy.again : copy.start}
        </Button>
      </div>
    </Tile>
  )
}
