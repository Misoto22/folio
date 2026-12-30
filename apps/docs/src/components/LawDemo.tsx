'use client'

import { Badge, Button, Card, Checkbox, StatusDot, Tag, ToggleGroup, ToggleGroupItem, cn } from '@misoto22/folio'
import { useState, type ReactNode } from 'react'
import { LAW_COPY, type LawCopy } from '@/content/law-copy'
import { useLocale } from '@/i18n/useLocale'

interface DemoProps {
  copy: LawCopy
  isBroken: boolean
}

/**
 * A law, kept and then broken, on the same card.
 *
 * Every demonstration is built from `ORIGINAL_SET`, the primitives the laws
 * were written against: illustrating a rule with a component added later to
 * satisfy it would be circular.
 */
const DEMOS: Record<string, (props: DemoProps) => ReactNode> = {
  // The ground is pale and the cards are white.
  '01': ({ copy, isBroken }) => (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <Card className={cn('col-span-2 p-5', SWAP, isBroken && 'bg-[color-mix(in_oklab,var(--ink)_4%,var(--raised))]')}>
        <Head copy={copy} />
      </Card>
      <Card className={cn('p-5', SWAP, isBroken && 'bg-[color-mix(in_oklab,var(--ink)_7%,var(--raised))]')}>
        <Figure name={copy.total} value={copy.prices.total} />
      </Card>
      <Card className={cn('p-5', SWAP, isBroken && 'bg-[color-mix(in_oklab,var(--ink)_10%,var(--raised))]')}>
        <Figure name={copy.delivery} value={copy.prices.delivery} />
      </Card>
    </div>
  ),
  // A shadow is felt, not seen.
  '02': ({ copy, isBroken }) => (
    <Card className={cn('w-full max-w-sm p-6', SWAP, isBroken && 'folio-law-heavy')}>
      <Head copy={copy} />
      <Lines copy={copy} className="pt-6" />
    </Card>
  ),
  // Space separates first, a line second.
  '03': ({ copy, isBroken }) => (
    <Card className={cn('w-full max-w-sm transition-[padding] duration-(--duration-settle) ease-(--spring)', isBroken ? 'p-0' : 'p-6')}>
      <div className={cn(isBroken && 'border-b border-(--rule-hard) p-3')}>
        <Head copy={copy} />
      </div>
      <Lines copy={copy} className={isBroken ? 'divide-y divide-(--rule-hard) gap-0 [&>*]:p-3' : 'pt-7'} />
      <div className={isBroken ? 'border-t border-(--rule-hard) p-3' : 'pt-7'}>
        <Button className="w-full">{copy.pay}</Button>
      </div>
    </Card>
  ),
  // There are two text steps and nothing lighter.
  '04': ({ copy, isBroken }) => (
    <Card className="flex w-full max-w-sm flex-col gap-3 p-6">
      <p className="m-0 font-heading text-title leading-tight font-semibold text-(--ink)">{copy.arrives}</p>
      <p className={cn('m-0 text-body', FADE, isBroken ? 'text-(--ink)/45' : 'text-(--ink-2)')}>{copy.note}</p>
      <p className={cn('m-0 text-meta', FADE, isBroken ? 'text-(--ink)/25' : 'text-(--ink-3-aa)')}>{copy.small}</p>
    </Card>
  ),
  // Every other colour is bound to state.
  '05': ({ copy, isBroken }) => {
    const names = [copy.lamp, copy.carafe, copy.delivery]
    const tones = ['success', 'warning', 'danger'] as const
    return (
      <Card className="flex w-full max-w-sm flex-col gap-5 p-6">
        {names.map((name, index) => (
          <div key={name} className="flex min-h-7 items-center justify-between gap-4">
            <span className={cn('text-body font-medium', FADE, isBroken && index === 1 ? 'text-(--ok)' : isBroken && index === 2 ? 'text-(--warn)' : 'text-(--ink)')}>{name}</span>
            {isBroken ? (
              <Badge tone={tones[(index + 2) % 3]!}>{[copy.gift, copy.later, copy.sub][index]}</Badge>
            ) : (
              <span className="flex items-center gap-2 text-meta text-(--ink-2)">
                <StatusDot tone={tones[index]!} />
                {copy.states[index]}
              </span>
            )}
          </div>
        ))}
      </Card>
    )
  },
  // One ladder, and the page owns the top of it.
  '06': ({ copy, isBroken }) => (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <p className={cn('m-0 font-heading leading-tight font-semibold text-(--ink)', GROW)} style={{ fontSize: `var(${isBroken ? '--fs-sub' : '--fs-title'})` }}>{copy.heading}</p>
      <Card className="flex flex-col gap-4 p-6">
        <p className={cn('m-0 font-heading leading-tight font-semibold text-(--ink)', GROW)} style={{ fontSize: `var(${isBroken ? '--fs-title' : '--fs-sub'})` }}>{copy.sub}</p>
        <Lines copy={copy} />
      </Card>
    </div>
  ),
  // One accent, and it means "this one".
  '07': ({ copy, isBroken }) => (
    <Card className="flex w-full max-w-sm flex-col gap-5 p-6">
      <p className={cn('m-0 font-heading text-section font-semibold', FADE, isBroken ? 'text-(--accent)' : 'text-(--ink)')}>{copy.bag}</p>
      <Lines copy={copy} />
      <label className="flex items-center gap-2.5 text-body text-(--ink)">
        <Checkbox defaultChecked aria-label={copy.gift} />
        {copy.gift}
      </label>
      <div className="grid gap-2">
        <Button>{copy.pay}</Button>
        <Button variant={isBroken ? 'primary' : 'ghost'}>{copy.later}</Button>
        {isBroken && <Button>{copy.gift}</Button>}
      </div>
    </Card>
  ),
  // Dark mode is a value swap.
  '08': ({ copy, isBroken }) => (
    <div className="grid w-full max-w-lg grid-cols-2 overflow-hidden rounded-(--radius-lg)">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-mode={mode} className="grid place-items-center bg-(--paper) p-5 sm:p-7">
          {/* Broken, the card keeps the light side's values on the dark page. */}
          <Card data-mode={isBroken ? 'light' : undefined} className="flex w-full flex-col gap-5 p-5">
            <Head copy={copy} />
            <Button size="sm">{copy.pay}</Button>
          </Card>
        </div>
      ))}
    </div>
  ),
}

const FADE = 'transition-colors duration-(--duration-base)'
const SWAP = 'transition-[background-color,box-shadow] duration-(--duration-slow)'
const GROW = 'transition-[font-size] duration-(--duration-settle) ease-(--spring)'

function Head({ copy }: { copy: LawCopy }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col">
        <span className="font-heading text-body font-semibold text-(--ink)">{copy.order}</span>
        <span className="text-meta text-(--ink-3-aa)">{copy.buyer}</span>
      </div>
      <Tag className="max-sm:hidden">{copy.sub}</Tag>
    </div>
  )
}

function Figure({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-meta text-(--ink-3-aa)">{name}</span>
      <span className="font-heading text-title leading-none font-semibold text-(--ink)">{value}</span>
    </div>
  )
}

function Lines({ copy, className }: { copy: LawCopy; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2.5 text-body', className)}>
      {(['lamp', 'carafe', 'total'] as const).map((id) => (
        <span key={id} className={cn('flex justify-between gap-4', id === 'total' ? 'font-semibold text-(--ink)' : 'text-(--ink-2)')}>
          {copy[id]}
          <span className="tabular-nums">{copy.prices[id]}</span>
        </span>
      ))}
    </div>
  )
}

/** The demonstration with its switch: the same card, following the law and then not. */
export function LawDemo({ n, title }: { n: string; title: string }) {
  const copy = LAW_COPY[useLocale()]
  const [isBroken, setIsBroken] = useState(false)
  const Demo = DEMOS[n]
  if (!Demo) return null
  return (
    <div className="folio-law-canvas" data-broken={isBroken || undefined}>
      <div inert className="grid w-full flex-1 place-items-center">
        <Demo copy={copy} isBroken={isBroken} />
      </div>
      <ToggleGroup type="single" size="sm" aria-label={`${copy.view}: ${title}`} value={isBroken ? 'broken' : 'kept'} onValueChange={(next) => next && setIsBroken(next === 'broken')}>
        <ToggleGroupItem value="kept">{copy.kept}</ToggleGroupItem>
        <ToggleGroupItem value="broken">{copy.broken}</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
