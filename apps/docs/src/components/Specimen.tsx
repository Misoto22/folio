'use client'

import {
  Badge,
  Button,
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  Input,
  OverlayContainer,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  Slider,
  Switch,
  Tooltip,
  TooltipProvider,
  cn,
} from '@misoto22/folio'
import {
  RiArchiveLine,
  RiDeleteBinLine,
  RiDownloadLine,
  RiEqualizerLine,
  RiFileCopyLine,
  RiLinkM,
  RiMoreLine,
  RiPencilLine,
  RiSearchLine,
  RiShareLine,
  RiShoppingBagLine,
  RiTruckLine,
} from '@remixicon/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ProductImage } from '@/components/ProductImage'
import { SPECIMEN_COPY, type SpecimenCopy } from '@/content/specimen-copy'
import type { ProductId } from '@/content/theme-shop'
import { useLocale } from '@/i18n/useLocale'
import { useLoop, useReaderPanel } from '@/lib/use-loop'

const PRODUCTS: ProductId[] = ['lamp', 'speaker', 'carafe']

interface Scene {
  copy: SpecimenCopy
  isOpen: boolean
}

/** Waiting, reaching for it, pressing, and what that opened. */
const BEATS = [700, 900, 260, 3600] as const
const OPEN = 3

/**
 * The parts that have nothing to show until something is pressed, shown pressed.
 *
 * Each is the real component over a page of the same small shop, opening and
 * closing on its own: a dialog drawn as the button that opens it is a picture
 * of a button. The box is `inert`, so nothing in it takes the keyboard, and
 * every panel is non-modal, so none of them holds the page still.
 */
const SPECIMENS: Record<string, { at: string; isDim?: boolean; draw: (scene: Scene) => ReactNode }> = {
  dialog: {
    at: 'end-[7%] top-[9%]',
    isDim: true,
    draw: ({ copy, isOpen }) => (
      <Dialog open={isOpen} modal={false}>
        <DialogContent
          size="sm"
          title={copy.rename}
          description={copy.renameNote}
          footer={<><Button variant="secondary">{copy.cancel}</Button><Button>{copy.save}</Button></>}
        >
          <Field label={copy.name}><Input defaultValue={copy.products[0]} /></Field>
        </DialogContent>
      </Dialog>
    ),
  },
  'alert-dialog': {
    at: 'end-[7%] top-[9%]',
    isDim: true,
    draw: ({ copy, isOpen }) => (
      <Dialog open={isOpen} modal={false}>
        <DialogContent
          size="sm"
          showClose={false}
          title={copy.remove}
          description={copy.removeNote}
          footer={<><Button variant="secondary">{copy.cancel}</Button><Button variant="danger">{copy.delete}</Button></>}
        />
      </Dialog>
    ),
  },
  sheet: {
    at: 'end-[7%] top-[9%]',
    isDim: true,
    draw: ({ copy, isOpen }) => (
      <Sheet open={isOpen} modal={false}>
        <SheetContent
          side="end"
          title={copy.bag}
          description={copy.bagNote}
          footer={<Button className="w-full" startIcon={<RiShoppingBagLine />}>{copy.pay}</Button>}
        >
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {PRODUCTS.slice(0, 2).map((id, index) => (
              <li key={id} className="flex items-center gap-3 text-sm">
                <span className="grid size-12 place-items-center rounded-(--radius) bg-(--control-fill)"><ProductImage id={id} isSmall className="size-10" /></span>
                <span className="flex-1 font-medium text-(--ink)">{copy.products[index]}</span>
                <span className="text-(--ink-3-aa) tabular-nums">{copy.prices[index]}</span>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    ),
  },
  'dropdown-menu': {
    at: 'end-[7%] top-[9%]',
    draw: ({ copy, isOpen }) => (
      <DropdownMenu open={isOpen} modal={false}>
        <Anchor><DropdownMenuTrigger asChild><More /></DropdownMenuTrigger></Anchor>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuLabel>{copy.products[2]}</DropdownMenuLabel>
          <DropdownMenuItem icon={RiPencilLine} shortcut="E">{copy.edit}</DropdownMenuItem>
          <DropdownMenuItem icon={RiFileCopyLine} shortcut="D">{copy.duplicate}</DropdownMenuItem>
          <DropdownMenuItem icon={RiArchiveLine}>{copy.archive}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={RiDeleteBinLine} destructive>{copy.delete}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  'context-menu': {
    at: 'start-[46%] top-[46%]',
    draw: ({ copy, isOpen }) => (isOpen ? <RightClicked copy={copy} /> : null),
  },
  popover: {
    at: 'end-[7%] top-[9%]',
    draw: ({ copy, isOpen }) => (
      <Popover open={isOpen}>
        <Anchor><PopoverTrigger asChild><Button size="sm" variant="secondary" startIcon={<RiEqualizerLine />}>{copy.filter}</Button></PopoverTrigger></Anchor>
        <PopoverContent label={copy.filter} align="end" className="w-64">
          <div className="flex flex-col gap-5">
            <Slider label={copy.price} defaultValue={[148]} max={300} />
            <div className="flex items-center justify-between text-sm text-(--ink)">{copy.inStock}<Switch aria-label={copy.inStock} defaultChecked /></div>
            <Button size="sm">{copy.apply}</Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
  },
  'searchable-menu': {
    at: 'end-[7%] top-[9%]',
    draw: ({ copy, isOpen }) => (
      <Popover open={isOpen}>
        <Anchor><PopoverTrigger asChild><Button size="sm" variant="secondary" startIcon={<RiSearchLine />}>{copy.actions}</Button></PopoverTrigger></Anchor>
        <PopoverContent label={copy.actions} align="end" className="w-72 p-0"><Rows copy={copy} isShort /></PopoverContent>
      </Popover>
    ),
  },
  command: {
    at: 'end-[7%] top-[9%]',
    isDim: true,
    draw: ({ copy, isOpen }) =>
      isOpen ? (
        <div className="absolute inset-x-[16%] top-[12%] z-(--z-modal) motion-safe:animate-[folio-panel-in_var(--duration-slow)_var(--ease-enter)] max-sm:inset-x-4">
          <Rows copy={copy} />
        </div>
      ) : null,
  },
  tooltip: {
    at: 'end-[7%] top-[9%]',
    draw: ({ copy, isOpen }) => (
      <TooltipProvider>
        <Anchor>
          <Tooltip open={isOpen} content={copy.share} side="bottom">
            <Button size="sm" iconOnly variant="secondary" aria-label={copy.share}><RiShareLine size={16} aria-hidden /></Button>
          </Tooltip>
        </Anchor>
      </TooltipProvider>
    ),
  },
}

/**
 * Lays the stage out at `width` at least, and shrinks it to the box it is in.
 *
 * A dialog handed the 150 pixels of a small card wraps every word it holds.
 * `scale`, not `zoom`: the panels in here are placed by measuring, and what
 * measures them reads a transform back out of its numbers but not a zoom.
 */
function useStage(frame: HTMLElement | null, stage: HTMLElement | null, width: number) {
  useEffect(() => {
    if (!frame || !stage) return
    const fit = () => {
      const scale = Math.min(1, frame.clientWidth / width) || 1
      stage.style.width = `${frame.clientWidth / scale}px`
      stage.style.height = `${frame.clientHeight / scale}px`
      stage.style.scale = String(scale)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [frame, stage, width])
}

export function Specimen({
  slug,
  width = 440,
  className,
}: {
  slug: string
  /** The narrowest the shop and its panel are laid out at, in pixels. */
  width?: number
  className?: string
}) {
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  const [box, setBox] = useState<HTMLElement | null>(null)
  useStage(frame, box, width)
  const step = useLoop(box, BEATS, OPEN)
  // Closed while the reader has one of their own open: Escape goes to whichever
  // panel opened last, and this one would take it and close nothing.
  const isTaken = useReaderPanel()
  const isOpen = step === OPEN && !isTaken
  const copy = SPECIMEN_COPY[useLocale()]
  const specimen = SPECIMENS[slug]
  if (!specimen) return null

  return (
    <div
      ref={setFrame}
      inert
      aria-hidden
      data-specimen={slug}
      className={cn('relative overflow-hidden bg-(--raised) contain-layout', className)}
    >
      <div ref={setBox} className="relative isolate size-full origin-top-left overflow-hidden contain-layout rtl:origin-top-right">
        <Shop copy={copy} hasOwnControl={!specimen.isDim && slug !== 'context-menu'} />
        <span
          className={cn(
            'absolute inset-0 z-1 bg-(--scrim) opacity-0 transition-opacity duration-(--duration-slow)',
            specimen.isDim && isOpen && 'opacity-100',
          )}
        />
        {box && <OverlayContainer container={box}>{specimen.draw({ copy, isOpen })}</OverlayContainer>}
        <Hand at={specimen.at} step={step} />
      </div>
    </div>
  )
}

/** The page the panel opens over: one small shop, the same behind every one. */
function Shop({ copy, hasOwnControl }: { copy: SpecimenCopy; hasOwnControl: boolean }) {
  return (
    <div className="flex h-full flex-col gap-4 p-5 sm:p-6">
      <div className="flex h-8 items-center gap-3">
        <span className="text-body font-semibold tracking-tight text-(--ink)">{copy.shop}</span>
        <Badge tone="neutral">{copy.count}</Badge>
        {!hasOwnControl && <Button size="sm" className="ms-auto">{copy.add}</Button>}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-3 sm:gap-4">
        {PRODUCTS.map((id, index) => (
          <div key={id} className="flex min-h-0 min-w-0 flex-col gap-2">
            <span className="grid min-h-0 flex-1 place-items-center overflow-hidden rounded-(--radius-lg) bg-(--control-fill)">
              <ProductImage id={id} className="size-full p-[8%]" />
            </span>
            <span className="flex justify-between gap-2 text-sm">
              <span className="truncate font-medium text-(--ink)">{copy.products[index]}</span>
              <span className="text-(--ink-3-aa) tabular-nums max-sm:hidden">{copy.prices[index]}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Where a panel's own trigger stands: the end of the shop's bar. */
function Anchor({ children }: { children: ReactNode }) {
  return <span className="absolute end-5 top-5 sm:end-6 sm:top-6">{children}</span>
}

function More(props: React.ComponentProps<typeof Button>) {
  return <Button size="sm" iconOnly variant="secondary" aria-label="…" {...props}><RiMoreLine size={16} aria-hidden /></Button>
}

/** Matches no row. A row the list picks for itself is scrolled into view, and that takes the reader's page with it. */
const NO_ROW = 'none'

function Rows({ copy, isShort = false }: { copy: SpecimenCopy; isShort?: boolean }) {
  return (
    <Command value={NO_ROW} label={copy.actions} className={cn('w-full', isShort && 'border-0 bg-transparent shadow-none')}>
      <CommandInput placeholder={copy.search} />
      <CommandList>
        <CommandGroup heading={copy.orders}>
          <CommandItem value="ship" className="bg-(--accent-muted) text-(--ink)" icon={<RiTruckLine aria-hidden />} shortcut="S">{copy.ship}</CommandItem>
          <CommandItem value="link" icon={<RiLinkM aria-hidden />} shortcut="L">{copy.link}</CommandItem>
          <CommandItem value="export" icon={<RiDownloadLine aria-hidden />}>{copy.export}</CommandItem>
        </CommandGroup>
        {!isShort && (
          <CommandGroup heading={copy.shop}>
            <CommandItem value="new" icon={<RiPencilLine aria-hidden />}>{copy.add}</CommandItem>
            <CommandItem value="archive" icon={<RiArchiveLine aria-hidden />}>{copy.archive}</CommandItem>
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}

/** Radix opens this menu from the event and nowhere else, so it is sent one. */
function RightClicked({ copy }: { copy: SpecimenCopy }) {
  const target = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const box = target.current!.getBoundingClientRect()
    target.current!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: box.left, clientY: box.top }))
  }, [])
  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild><span ref={target} className="absolute start-[47%] top-[47%] size-px" /></ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>{copy.products[1]}</ContextMenuLabel>
        <ContextMenuItem icon={RiLinkM}>{copy.link}</ContextMenuItem>
        <ContextMenuItem icon={RiDownloadLine}>{copy.export}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem icon={RiDeleteBinLine} destructive>{copy.delete}</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

/** The pointer that does it, so the panel is seen to come from somewhere. */
function Hand({ at, step }: { at: string; step: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={26}
      height={26}
      className={cn(
        'absolute z-(--z-toast) transition-[translate,scale,opacity] duration-(--duration-settle) ease-(--ease-enter) motion-reduce:hidden',
        at,
        step === 0 && 'translate-x-24 rtl:-translate-x-24 translate-y-40 opacity-0',
        step === 2 && 'scale-85',
        step === OPEN && 'opacity-0 delay-500',
      )}
    >
      <path d="M5 3l14 8.2-6.4 1.5L9.4 19 5 3z" className="fill-(--ink) stroke-(--raised)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}
