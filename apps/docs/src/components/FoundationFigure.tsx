import { cn } from '@misoto22/folio'
import {
  RiArrowRightLine,
  RiCheckLine,
  RiFileTextLine,
  RiHeartLine,
  RiSearchLine,
  RiSettings3Line,
  RiUserLine,
} from '@remixicon/react'
import type { ReactNode } from 'react'

const line = 'h-1.5 rounded-(--radius-pill) bg-(--rule-hard)'

/**
 * Each foundation drawn as the thing it governs.
 *
 * Built from the tokens the page documents, so a figure cannot disagree with
 * its page: the radii are the radii, the swatches are the roles, and the mark
 * on the motion track runs on the system's curve.
 */
const FIGURES: Record<string, ReactNode> = {
  'getting-started': (
    <span className="flex items-center gap-2 rounded-(--radius) border border-(--rule-2) bg-(--paper) px-3 py-2 font-mono text-caption text-(--ink)">
      <span className="text-(--ink-3-aa)">$</span>
      {'pnpm add'}
      <span className="h-3.5 w-px bg-(--ink)" />
    </span>
  ),
  colour: (
    <span className="flex flex-col items-center gap-2.5">
      <span className="flex">
        {['bg-(--paper)', 'bg-(--stone)', 'bg-(--rule-hard)', 'bg-(--ink-3-aa)', 'bg-(--ink)'].map((tone) => (
          <span
            key={tone}
            className={cn('size-7 border border-(--rule-2) not-first:-ms-px first:rounded-s-(--radius) last:rounded-e-(--radius)', tone)}
          />
        ))}
      </span>
      <span className="flex gap-1.5">
        {['bg-(--ok)', 'bg-(--warn)', 'bg-(--danger)'].map((tone) => (
          <span key={tone} className={cn('size-2 rounded-(--radius-pill)', tone)} />
        ))}
      </span>
    </span>
  ),
  typography: (
    <span className="flex items-baseline gap-4 leading-none text-(--ink)">
      <span className="font-heading text-title">Aa</span>
      <span className="font-sans text-lede">Aa</span>
      <span className="font-mono text-body">Aa</span>
    </span>
  ),
  space: (
    <span className="flex items-end gap-1.5">
      {['size-2', 'size-3', 'size-4', 'size-6', 'size-8'].map((step) => (
        <span key={step} className={cn('border border-(--rule-hard) bg-(--stone)', step)} />
      ))}
    </span>
  ),
  shape: (
    <span className="flex items-center gap-2">
      {['rounded-(--radius-xs)', 'rounded-(--radius)', 'rounded-(--radius-lg)', 'rounded-(--radius-pill)'].map((corner) => (
        <span key={corner} className={cn('size-7 border border-(--ink) bg-(--paper) last:w-10 sm:size-10 sm:last:w-14', corner)} />
      ))}
    </span>
  ),
  elevation: (
    <span className="relative block h-16 w-28">
      <span className="absolute inset-x-4 bottom-0 h-12 rounded-(--radius) border border-(--rule-2) bg-(--stone)" />
      <span className="absolute inset-x-2 bottom-2 h-12 rounded-(--radius) border border-(--rule-2) bg-(--paper-2)" />
      <span className="absolute inset-x-0 bottom-4 flex h-12 flex-col justify-center gap-2 rounded-(--radius) border border-(--rule-hard) bg-(--paper) px-3">
        <span className={cn(line, 'w-3/4')} />
        <span className={cn(line, 'w-1/2 opacity-60')} />
      </span>
    </span>
  ),
  icons: (
    <span className="flex items-center gap-2 text-(--ink)">
      {[RiSearchLine, RiHeartLine, RiSettings3Line, RiUserLine, RiCheckLine].map((Icon, index) => (
        <Icon key={index} size={18} />
      ))}
    </span>
  ),
  motion: (
    <span className="relative block h-5 w-28">
      <span className="absolute inset-x-0 top-1/2 h-px bg-(--rule-hard)" />
      {/* Crosses while the card is pointed at, and comes back when it is left. */}
      <span className="absolute start-0 top-0 size-5 rounded-(--radius-pill) bg-(--ink) transition-[inset-inline-start] duration-(--duration-slow) ease-(--ease-out-expo) group-hover:start-[calc(100%-1.25rem)] group-focus-visible:start-[calc(100%-1.25rem)]" />
    </span>
  ),
  choosing: (
    <span className="grid grid-cols-[auto_auto_auto] items-center gap-x-2 gap-y-2.5">
      <span className="row-span-2 size-7 rounded-(--radius-pill) border border-(--ink) bg-(--paper)" />
      <RiArrowRightLine size={14} className="text-(--ink-3-aa) rtl:-scale-x-100" />
      <span className="h-6 w-11 rounded-(--radius) bg-(--ink)" />
      <RiArrowRightLine size={14} className="text-(--ink-3-aa) rtl:-scale-x-100" />
      <span className="h-6 w-11 rounded-(--radius) border border-(--rule-hard) bg-(--paper)" />
    </span>
  ),
  agents: (
    <span className="flex items-center gap-2.5 rounded-(--radius) border border-(--rule-2) bg-(--paper) px-3 py-2.5">
      <RiFileTextLine size={18} className="text-(--ink)" />
      <span className="font-mono text-caption text-(--ink)">llms.txt</span>
    </span>
  ),
}

export function FoundationFigure({ slug, className }: { slug: string; className?: string }) {
  const figure = FIGURES[slug]
  if (!figure) return null
  return (
    <span aria-hidden className={cn('grid h-32 place-items-center overflow-hidden bg-(--paper-2)', className)}>
      {figure}
    </span>
  )
}
