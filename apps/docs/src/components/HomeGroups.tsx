'use client'

import {
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Combobox,
  Dialog,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  Kbd,
  NumberField,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProgressCircle,
  ScrollShadow,
  Sheet,
  SheetContent,
  SheetTrigger,
  StatusPill,
  Switch,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  ToggleButton,
  cn,
  type SortDirection,
} from '@misoto22/folio'
import { AreaChart } from '@misoto22/folio/charts'
import { WorkflowFigure, type StepStatus } from '@misoto22/folio/diagrams'
import { MediaListRow } from '@misoto22/folio/website'
import {
  RiArrowRightLine,
  RiDeleteBinLine,
  RiFileCopyLine,
  RiMoreLine,
  RiPencilLine,
  RiPushpinLine,
  RiSaveLine,
  RiStarLine,
} from '@remixicon/react'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CountUp } from '@/components/CountUp'
import { GROUP_ICON } from '@/content/icons'
import type { ComponentGroup } from '@/content/registry'

export interface HomeGroupsCopy {
  actions: { save: string; saving: string; saved: string; pin: string; star: string; edit: string; copy: string; remove: string; tools: string }
  forms: { city: string; pick: string; search: string; cities: readonly string[]; guests: string; window: string }
  navigation: { trail: readonly string[]; label: string; tabs: readonly { name: string; body: string }[]; pages: string }
  overlays: { dialog: string; dialogTitle: string; dialogNote: string; sheet: string; sheetNote: string; popover: string; popoverNote: string; menu: string; items: readonly string[]; done: string }
  feedback: { title: string; note: string; undo: string; again: string; storage: string }
  display: { team: string; tags: readonly string[]; remove: string; reset: string; live: string; draft: string; search: string }
  surfaces: { label: string; items: readonly { name: string; note: string }[] }
  data: { caption: string; service: string; time: string; state: string; up: string; slow: string; names: readonly string[] }
  charts: { title: string; months: readonly string[]; web: string; phone: string }
  diagrams: { title: string; lanes: readonly string[]; steps: Record<string, { name: string; note: string }>; pass: string; healthy: string; errors: string }
  website: { play: string; pause: string; tracks: readonly { title: string; artist: string; seconds: number }[] }
}

export interface HomeGroup {
  group: ComponentGroup
  label: string
  count: string
  href: string
}

/** How wide each tile is on a six-column grid, and so where the rows break. */
const SPAN: Record<ComponentGroup, string> = {
  Actions: 'lg:col-span-2',
  Forms: 'lg:col-span-2',
  Navigation: 'lg:col-span-2',
  Overlays: 'lg:col-span-3',
  Charts: 'lg:col-span-3',
  Feedback: 'lg:col-span-2',
  Display: 'lg:col-span-2',
  Surfaces: 'lg:col-span-2',
  Data: 'lg:col-span-3',
  Website: 'lg:col-span-3',
  Diagrams: 'md:col-span-2 lg:col-span-6',
}

/** The order that fills those rows. */
const ORDER = Object.keys(SPAN) as ComponentGroup[]

/**
 * The catalogue as eleven things to use, one from each group.
 *
 * This was eleven paragraphs of component names. A name says a dialog exists;
 * opening one says what it is like, and the whole list is one press away.
 */
export function HomeGroups({ groups, copy }: { groups: HomeGroup[]; copy: HomeGroupsCopy }) {
  const demo: Record<ComponentGroup, ReactNode> = {
    Actions: <Actions copy={copy.actions} />,
    Forms: <Forms copy={copy.forms} />,
    Navigation: <Navigation copy={copy.navigation} />,
    Overlays: <Overlays copy={copy.overlays} />,
    Feedback: <Feedback copy={copy.feedback} />,
    Display: <Display copy={copy.display} />,
    Surfaces: <Surfaces copy={copy.surfaces} />,
    Data: <Data copy={copy.data} />,
    Charts: <Chart copy={copy.charts} />,
    Diagrams: <Workflow copy={copy.diagrams} />,
    Website: <Player copy={copy.website} />,
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-6">
      {ORDER.map((id) => {
        const group = groups.find((one) => one.group === id)!
        const Icon = GROUP_ICON[id]
        return (
          <Card key={id} data-reveal="" data-sheen="" className={cn('flex min-w-0 flex-col', SPAN[id])}>
            <div className="flex min-h-44 min-w-0 flex-1 flex-col justify-center gap-4 p-5">{demo[id]}</div>
            <h3 className="m-0">
              <Link
                href={group.href}
                className="group flex min-h-13 items-center gap-2.5 border-t border-(--rule) px-5 text-sm font-medium text-(--ink) no-underline transition-colors duration-(--duration-fast) hover:bg-(--control-fill)"
              >
                <Icon size={17} aria-hidden className="shrink-0 text-(--clay-ink)" />
                {group.label}
                <span className="font-normal text-(--ink-3-aa)">{group.count}</span>
                <RiArrowRightLine
                  size={16}
                  aria-hidden
                  className="ms-auto text-(--ink-3-aa) transition-[translate,color] duration-(--duration-settle) ease-(--spring) group-hover:translate-x-1 group-hover:text-(--ink) motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                />
              </Link>
            </h3>
          </Card>
        )
      })}
    </div>
  )
}

/** How long the pretend save takes, and how long it stays said. */
const SAVE_MS = 1100
const SAID_MS = 1800

function Actions({ copy }: { copy: HomeGroupsCopy['actions'] }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [isPinned, setIsPinned] = useState(true)
  const [isStarred, setIsStarred] = useState(false)

  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState(state === 'busy' ? 'done' : 'idle'), state === 'busy' ? SAVE_MS : SAID_MS)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button loading={state === 'busy'} startIcon={<RiSaveLine />} onClick={() => setState('busy')}>
        {{ idle: copy.save, busy: copy.saving, done: copy.saved }[state]}
      </Button>
      <ToggleButton pressed={isPinned} onPressedChange={setIsPinned}>
        <RiPushpinLine size={16} aria-hidden />
        {copy.pin}
      </ToggleButton>
      <ToggleButton pressed={isStarred} onPressedChange={setIsStarred}>
        <RiStarLine size={16} aria-hidden />
        {copy.star}
      </ToggleButton>
      <ButtonGroup label={copy.tools}>
        <Button variant="secondary" iconOnly aria-label={copy.edit}><RiPencilLine size={16} /></Button>
        <Button variant="secondary" iconOnly aria-label={copy.copy}><RiFileCopyLine size={16} /></Button>
        <Button variant="secondary" iconOnly aria-label={copy.remove}><RiDeleteBinLine size={16} /></Button>
      </ButtonGroup>
    </div>
  )
}

function Forms({ copy }: { copy: HomeGroupsCopy['forms'] }) {
  return (
    <div className="flex flex-col gap-4">
      <Field label={copy.city}>
        <Combobox
          label={copy.city}
          placeholder={copy.pick}
          searchPlaceholder={copy.search}
          defaultValue="0"
          options={copy.cities.map((label, index) => ({ value: String(index), label }))}
        />
      </Field>
      <Field label={copy.guests}>
        <NumberField defaultValue={2} min={1} max={9} steppers />
      </Field>
      <Checkbox defaultChecked>{copy.window}</Checkbox>
    </div>
  )
}

function Navigation({ copy }: { copy: HomeGroupsCopy['navigation'] }) {
  const [page, setPage] = useState(3)
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb
        label={copy.trail.join(' / ')}
        items={copy.trail.map((label, index) => (index < copy.trail.length - 1 ? { label, href: '#components' } : { label }))}
      />
      <Tabs defaultValue="0">
        <TabsList aria-label={copy.label}>
          {copy.tabs.map((tab, index) => (
            <TabsTrigger key={tab.name} value={String(index)}>{tab.name}</TabsTrigger>
          ))}
        </TabsList>
        {copy.tabs.map((tab, index) => (
          <TabsContent key={tab.name} value={String(index)} className="min-h-12 text-sm text-(--ink-2)">{tab.body}</TabsContent>
        ))}
      </Tabs>
      <Pagination label={copy.pages} page={page} pageCount={5} onPageChange={setPage} />
    </div>
  )
}

function Overlays({ copy }: { copy: HomeGroupsCopy['overlays'] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Dialog>
        <DialogTrigger asChild><Button>{copy.dialog}</Button></DialogTrigger>
        <DialogContent size="sm" title={copy.dialogTitle} description={copy.dialogNote} />
      </Dialog>
      <Sheet>
        <SheetTrigger asChild><Button variant="secondary">{copy.sheet}</Button></SheetTrigger>
        <SheetContent side="end" title={copy.sheet} description={copy.sheetNote}>
          <Switch defaultChecked>{copy.done}</Switch>
        </SheetContent>
      </Sheet>
      <Popover>
        <PopoverTrigger asChild><Button variant="secondary">{copy.popover}</Button></PopoverTrigger>
        <PopoverContent label={copy.popover}>
          <p className="m-0 max-w-56 text-sm text-(--ink-2)">{copy.popoverNote}</p>
        </PopoverContent>
      </Popover>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" startIcon={<RiMoreLine />}>{copy.menu}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem icon={RiPencilLine}>{copy.items[0]}</DropdownMenuItem>
          <DropdownMenuItem icon={RiFileCopyLine}>{copy.items[1]}</DropdownMenuItem>
          <DropdownMenuItem icon={RiDeleteBinLine} destructive>{copy.items[2]}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function Feedback({ copy }: { copy: HomeGroupsCopy['feedback'] }) {
  const [isOpen, setIsOpen] = useState(true)
  const [used, setUsed] = useState(68)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-20 flex-col justify-center">
        {isOpen ? (
          <Alert tone="success" title={copy.title} closeLabel={copy.undo} onClose={() => setIsOpen(false)}>
            {copy.note}
          </Alert>
        ) : (
          <Button variant="secondary" className="self-center" onClick={() => setIsOpen(true)}>{copy.again}</Button>
        )}
      </div>
      <button
        type="button"
        onClick={() => setUsed((now) => (now >= 92 ? 24 : now + 12))}
        className="flex items-center gap-3 self-center rounded-(--radius-pill) py-1 pe-4 text-sm text-(--ink-2) pressable"
      >
        <ProgressCircle value={used} label={copy.storage} />
        {copy.storage}
        <span className="font-medium text-(--ink)"><CountUp value={used} />%</span>
      </button>
    </div>
  )
}

function Display({ copy }: { copy: HomeGroupsCopy['display'] }) {
  const [tags, setTags] = useState(copy.tags)
  return (
    <div className="flex flex-col items-center gap-4">
      <AvatarGroup label={copy.team} max={4}>
        {['Ada Lin', 'Grace Ho', 'Kai Jones', 'Mina Hart', 'Leo Park', 'Ines Roy'].map((name) => (
          <Avatar key={name} alt={name} fallback={name.split(' ').map((word) => word[0]).join('')} />
        ))}
      </AvatarGroup>
      <div className="flex min-h-9 flex-wrap items-center justify-center gap-2">
        {tags.map((tag) => (
          <Tag key={tag} onRemove={() => setTags(tags.filter((one) => one !== tag))} removeLabel={`${copy.remove} ${tag}`}>
            {tag}
          </Tag>
        ))}
        {tags.length < copy.tags.length && (
          <Button size="sm" variant="ghost" onClick={() => setTags(copy.tags)}>{copy.reset}</Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-(--ink-2)">
        <StatusPill tone="success">{copy.live}</StatusPill>
        <Badge>{copy.draft}</Badge>
        <span className="flex items-center gap-1.5">{copy.search} <Kbd>⌘K</Kbd></span>
      </div>
    </div>
  )
}

function Surfaces({ copy }: { copy: HomeGroupsCopy['surfaces'] }) {
  return (
    <ScrollShadow label={copy.label} className="max-h-40">
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {copy.items.map((item) => (
          <li key={item.name} className="flex items-baseline justify-between gap-3 rounded-(--radius) bg-(--control-fill) px-3.5 py-2.5 text-sm">
            <span className="font-medium text-(--ink)">{item.name}</span>
            <span className="text-meta text-(--ink-3-aa)">{item.note}</span>
          </li>
        ))}
      </ul>
    </ScrollShadow>
  )
}

const TIMES = [42, 118, 386, 67]
const SLOW_MS = 300

function Data({ copy }: { copy: HomeGroupsCopy['data'] }) {
  const [direction, setDirection] = useState<SortDirection>('descending')
  const rows = copy.names
    .map((name, index) => ({ name, time: TIMES[index]! }))
    .sort((a, b) => (direction === 'ascending' ? a.time - b.time : b.time - a.time))
  return (
    <Table caption={copy.caption} density="compact">
      <THead>
        <TR>
          <TH>{copy.service}</TH>
          <TH>{copy.state}</TH>
          <TH align="end" sortable sortDirection={direction} onSort={() => setDirection(direction === 'ascending' ? 'descending' : 'ascending')}>
            {copy.time}
          </TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((row) => (
          <TR key={row.name}>
            <TD>{row.name}</TD>
            <TD>
              <StatusPill tone={row.time > SLOW_MS ? 'warning' : 'success'}>{row.time > SLOW_MS ? copy.slow : copy.up}</StatusPill>
            </TD>
            <TD align="end">{row.time} ms</TD>
          </TR>
        ))}
      </TBody>
    </Table>
  )
}

const WEB = [186, 305, 237, 273, 209, 314]
const PHONE = [80, 200, 120, 190, 130, 240]

function Chart({ copy }: { copy: HomeGroupsCopy['charts'] }) {
  return (
    <AreaChart
      title={copy.title}
      config={{ web: { label: copy.web }, phone: { label: copy.phone } }}
      data={copy.months.map((month, index) => ({ month, web: WEB[index]!, phone: PHONE[index]! }))}
      xDataKey="month"
      className="h-56"
    >
      <AreaChart.Grid />
      <AreaChart.XAxis dataKey="month" />
      <AreaChart.Tooltip />
      <AreaChart.Area dataKey="web" strokeVariant="solid" />
      <AreaChart.Area dataKey="phone" />
    </AreaChart>
  )
}

/**
 * A release that ships, then one that has to be taken back, over and over. A step
 * nothing has reached yet is simply absent from its frame.
 */
const RUNS: readonly Record<string, StepStatus>[] = [
  { merge: 'done', checks: 'running' },
  { merge: 'done', checks: 'done', some: 'running' },
  { merge: 'done', checks: 'done', some: 'done', all: 'running' },
  { merge: 'done', checks: 'done', some: 'done', all: 'done' },
  { merge: 'done', checks: 'running' },
  { merge: 'done', checks: 'done', some: 'running' },
  { merge: 'done', checks: 'done', some: 'failed', back: 'running' },
  { merge: 'done', checks: 'done', some: 'failed', back: 'done', tell: 'running' },
  { merge: 'done', checks: 'done', some: 'failed', back: 'done', tell: 'done' },
]
const FRAME_MS = 1500
/** What a reader who asked for stillness sees: the run that shows both ways out. */
const STILL_FRAME = RUNS.length - 1

function Workflow({ copy }: { copy: HomeGroupsCopy['diagrams'] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState(STILL_FRAME)

  // Runs only while it can be seen, and not at all under reduced motion.
  useEffect(() => {
    const figure = ref.current
    if (!figure || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry?.isIntersecting) timer = setInterval(() => setFrame((now) => (now + 1) % RUNS.length), FRAME_MS)
    })
    observer.observe(figure)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [])

  const step = (id: string, lane: string, col: number, words: HomeGroupsCopy['diagrams']['steps'][string]) => ({
    id,
    lane,
    col,
    label: words.name,
    sublabel: words.note,
    status: RUNS[frame]![id] ?? ('waiting' as const),
  })
  const { steps } = copy

  return (
    <div ref={ref}>
      <WorkflowFigure
        className="mx-auto"
        heading={false}
        legend="hidden"
        spec={{
          meta: { title: copy.title },
          lanes: [
            { id: 'release', label: copy.lanes[0]! },
            { id: 'recover', label: copy.lanes[1]!, variant: 'exception' },
          ],
          nodes: [
            step('merge', 'release', 0, steps.merge!),
            step('checks', 'release', 1, steps.checks!),
            step('some', 'release', 2, steps.some!),
            step('all', 'release', 3, steps.all!),
            step('tell', 'recover', 1, steps.tell!),
            step('back', 'recover', 2, steps.back!),
          ],
          mainPath: ['merge', 'checks', 'some', 'all'],
          edges: [
            { id: 'a', from: 'merge', to: 'checks' },
            { id: 'b', from: 'checks', to: 'some', label: copy.pass },
            { id: 'c', from: 'some', to: 'all', label: copy.healthy },
            { id: 'd', from: 'some', to: 'back', label: copy.errors, role: 'error' },
            { id: 'e', from: 'back', to: 'tell', role: 'error' },
          ],
        }}
      />
    </div>
  )
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

function Player({ copy }: { copy: HomeGroupsCopy['website'] }) {
  const [playing, setPlaying] = useState<number | null>(null)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10">
      {copy.tracks.map((track, index) => {
        const isPlaying = playing === index
        return (
          <MediaListRow
            key={track.title}
            index={index + 1}
            title={track.title}
            description={track.artist}
            trailing={clock(track.seconds)}
            active={isPlaying}
            preview={{
              label: `${isPlaying ? copy.pause : copy.play}: ${track.title}`,
              playing: isPlaying,
              onToggle: () => setPlaying(isPlaying ? null : index),
            }}
          />
        )
      })}
    </div>
  )
}
