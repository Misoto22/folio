'use client'

import {
  Accordion,
  AccordionItem,
  Button,
  Card,
  Checkbox,
  Progress,
  SURFACE_CARD,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from '@misoto22/folio'
import {
  RiCheckLine,
  RiCursorLine,
  RiExpandUpDownLine,
  RiListCheck2,
  RiPauseLine,
  RiPlayLine,
  RiRocketLine,
  RiToggleLine,
  type RemixiconComponentType,
} from '@remixicon/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { IconSwap } from './IconSwap'

type Move = 'press' | 'slide' | 'open' | 'finish'

export interface HomeMotionCopy {
  title: string
  note: string
  play: string
  pause: string
  moves: Record<Move, { name: string; note: string }>
  press: { idle: string; busy: string; done: string }
  slide: { label: string; options: readonly string[] }
  open: readonly { title: string; body: string }[]
  finish: { label: string; tasks: readonly string[] }
}

const MOVES: { id: Move; icon: RemixiconComponentType }[] = [
  { id: 'press', icon: RiCursorLine },
  { id: 'slide', icon: RiToggleLine },
  { id: 'open', icon: RiExpandUpDownLine },
  { id: 'finish', icon: RiListCheck2 },
]

/** How long one move holds the stage, and the beat its component acts on. */
const HOLD_MS = 6000
const BEAT_MS = 1100

/**
 * The system's four movements, each played by the component that uses it.
 *
 * It runs by itself only while it is on screen, and never under reduced motion.
 * Choosing a move, or touching the stage, stops the tour: from then on it is
 * the reader's. The pause button is there for the reader who wants it still
 * without choosing anything.
 */
export function HomeMotion({ copy }: { copy: HomeMotionCopy }) {
  const root = useRef<HTMLDivElement>(null)
  const [move, setMove] = useState<Move>('press')
  const [isPlaying, setIsPlaying] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const isRunning = isPlaying && isVisible

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setIsPlaying(true)
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry!.isIntersecting), { threshold: 0.4 })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(() => {
      const at = MOVES.findIndex((entry) => entry.id === move)
      setMove(MOVES[(at + 1) % MOVES.length]!.id)
    }, HOLD_MS)
    return () => clearTimeout(timer)
  }, [isRunning, move])

  return (
    <div ref={root} className={cn(SURFACE_CARD, 'grid overflow-hidden rounded-(--radius-lg) lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]')}>
      <div className="flex flex-col gap-1 p-4 sm:p-6">
        {MOVES.map(({ id, icon: Icon }) => {
          const isCurrent = id === move
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => {
                setMove(id)
                setIsPlaying(false)
              }}
              className="group/move relative flex cursor-pointer gap-4 rounded-(--radius) px-4 py-3 text-start"
            >
              <span aria-hidden className="absolute inset-y-3 start-0 w-0.5 overflow-hidden rounded-(--radius-pill) bg-(--rule)">
                {isCurrent && (
                  <span
                    className={cn('block size-full bg-(--accent)', isRunning && 'folio-hold')}
                    style={{ '--hold': `${HOLD_MS}ms` } as CSSProperties}
                  />
                )}
              </span>
              <Icon
                size={22}
                aria-hidden
                className="mt-0.5 shrink-0 text-(--ink-3-aa) transition-colors duration-(--duration-base) group-hover/move:text-(--ink) group-aria-pressed/move:text-(--red-ink)"
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-lede font-medium tracking-tight text-(--ink-3-aa) transition-colors duration-(--duration-base) group-hover/move:text-(--ink) group-aria-pressed/move:text-(--ink)">
                  {copy.moves[id].name}
                </span>
                {/* A grid row from 0fr to 1fr: the height follows the words, in either language. */}
                <span
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-(--duration-slow) ease-(--ease) motion-reduce:transition-none',
                    isCurrent ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                  <span className="overflow-hidden text-body text-(--ink-2) lg:min-h-0">
                    {/* Two lines whatever it says, so the sheet keeps its height as the tour moves on. */}
                    <span className="block lg:min-h-[2lh]">{copy.moves[id].note}</span>
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <div
        className="relative grid min-h-80 place-items-center overflow-hidden border-t border-(--rule) bg-(--paper-2) p-6 sm:p-10 lg:border-s lg:border-t-0"
        onPointerDown={() => setIsPlaying(false)}
      >
        <div key={move} className="folio-stage-in grid w-full place-items-center">
          <Stage move={move} copy={copy} isRunning={isRunning} />
        </div>
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          className="absolute end-3 bottom-3"
          aria-label={isPlaying ? copy.pause : copy.play}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => setIsPlaying((value) => !value)}
        >
          <IconSwap name={isPlaying ? 'pause' : 'play'}>
            {isPlaying ? <RiPauseLine size={16} /> : <RiPlayLine size={16} />}
          </IconSwap>
        </Button>
      </div>
    </div>
  )
}

/** A count that goes up by one each beat while the tour runs, from the moment the move takes the stage. */
function useBeat(isRunning: boolean): number {
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setBeat((value) => value + 1), BEAT_MS)
    return () => clearInterval(timer)
  }, [isRunning])
  return beat
}

function Stage({ move, copy, isRunning }: { move: Move; copy: HomeMotionCopy; isRunning: boolean }) {
  if (move === 'press') return <Press copy={copy.press} isRunning={isRunning} />
  if (move === 'slide') return <Slide copy={copy.slide} isRunning={isRunning} />
  if (move === 'open') return <Open copy={copy.open} isRunning={isRunning} />
  return <Finish copy={copy.finish} isRunning={isRunning} />
}

type PressState = 'idle' | 'busy' | 'done'
const PRESS_NEXT: Record<PressState, PressState> = { idle: 'busy', busy: 'done', done: 'idle' }

function Press({ copy, isRunning }: { copy: HomeMotionCopy['press']; isRunning: boolean }) {
  const [state, setState] = useState<PressState>('idle')
  // The work finishes by itself. Starting it is the tour's job, or the reader's.
  useEffect(() => {
    if (state === 'idle' && !isRunning) return
    const timer = setTimeout(() => setState(PRESS_NEXT[state]), state === 'done' ? BEAT_MS * 1.5 : BEAT_MS)
    return () => clearTimeout(timer)
  }, [state, isRunning])
  return (
    <span className={cn('folio-stage-zoom', isRunning && state === 'idle' && 'folio-pressed')}>
      <Button
        size="lg"
        loading={state === 'busy'}
        startIcon={
          <IconSwap name={state}>{state === 'done' ? <RiCheckLine size={18} /> : <RiRocketLine size={18} />}</IconSwap>
        }
        onClick={() => setState('busy')}
      >
        {copy[state]}
      </Button>
    </span>
  )
}

function Slide({ copy, isRunning }: { copy: HomeMotionCopy['slide']; isRunning: boolean }) {
  const beat = useBeat(isRunning)
  const [picked, setPicked] = useState<{ value: string; beat: number } | null>(null)
  const value = picked?.beat === beat ? picked.value : copy.options[beat % copy.options.length]!
  return (
    <span className="folio-stage-zoom">
      <ToggleGroup type="single" aria-label={copy.label} value={value} onValueChange={(next) => next && setPicked({ value: next, beat })}>
        {copy.options.map((option) => (
          <ToggleGroupItem key={option} value={option}>
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </span>
  )
}

function Open({ copy, isRunning }: { copy: HomeMotionCopy['open']; isRunning: boolean }) {
  const beat = useBeat(isRunning)
  const [picked, setPicked] = useState<{ value: string; beat: number } | null>(null)
  // Two beats each: a panel needs time to be read as open before the next one.
  const value = picked?.beat === beat ? picked.value : String(Math.floor(beat / 2) % copy.length)
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full max-w-md"
      value={value}
      onValueChange={(next) => setPicked({ value: next, beat })}
    >
      {copy.map((item, index) => (
        <AccordionItem key={item.title} value={String(index)} title={item.title}>
          {item.body}
        </AccordionItem>
      ))}
    </Accordion>
  )
}

function Finish({ copy, isRunning }: { copy: HomeMotionCopy['finish']; isRunning: boolean }) {
  const beat = useBeat(isRunning)
  const [done, setDone] = useState<ReadonlySet<number>>(new Set())
  const count = copy.tasks.length
  const [seen, setSeen] = useState(beat)
  if (seen !== beat) {
    setSeen(beat)
    setDone(new Set(Array.from({ length: beat % (count + 2) }, (_, index) => index).slice(0, count)))
  }
  return (
    <Card className="flex w-full max-w-sm flex-col gap-4 p-5">
      <Progress label={copy.label} value={(done.size / count) * 100} />
      {copy.tasks.map((task, index) => (
        <Checkbox
          key={task}
          checked={done.has(index)}
          onCheckedChange={(next) =>
            setDone((current) => {
              const copyOf = new Set(current)
              if (next === true) copyOf.add(index)
              else copyOf.delete(index)
              return copyOf
            })
          }
        >
          {task}
        </Checkbox>
      ))}
    </Card>
  )
}
