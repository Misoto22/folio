'use client'

import { ToggleGroup, ToggleGroupItem } from '@misoto22/folio'
import { useEffect, useRef, useState } from 'react'
import type { StageCopy } from '@/content/stage-copy'

const CURVES = ['--spring', '--spring-lively', '--ease', '--ease-enter', '--ease-exit'] as const
type Curve = (typeof CURVES)[number]

const SAMPLES = 90
const BOX = { width: 600, height: 300, top: 56 }

/**
 * A curve as the browser runs it: the token is handed to an animation, and the
 * animation is asked where it stands at each moment. Nothing here knows what
 * the token holds.
 */
function sample(host: HTMLElement, easing: string): number[] {
  const effect = new KeyframeEffect(host, null, { duration: SAMPLES, easing, fill: 'both' })
  const animation = new Animation(effect)
  const points = Array.from({ length: SAMPLES + 1 }, (_, time) => {
    animation.currentTime = time
    return effect.getComputedTiming().progress ?? 1
  })
  animation.cancel()
  return points
}

const pathOf = (points: number[]) =>
  points
    .map((value, index) => `${index ? 'L' : 'M'}${((index / SAMPLES) * BOX.width).toFixed(1)} ${(BOX.top + (1 - value) * (BOX.height - BOX.top)).toFixed(1)}`)
    .join('')

/** Each curve drawn, and a ball sent along the one that is picked. */
export function MotionStage({ copy }: { copy: StageCopy['motion'] }) {
  const host = useRef<HTMLDivElement>(null)
  const [curve, setCurve] = useState<Curve>('--spring')
  const [curves, setCurves] = useState<Partial<Record<Curve, string>>>({})

  useEffect(() => {
    const el = host.current
    // Without the animation API there is no curve to draw, and the ball still runs.
    if (!el || typeof KeyframeEffect === 'undefined') return
    const style = getComputedStyle(el)
    setCurves(Object.fromEntries(CURVES.map((token) => [token, pathOf(sample(el, style.getPropertyValue(token).trim() || 'linear'))])))
  }, [])

  return (
    <div ref={host} className="folio-over-light folio-on-light flex h-full flex-col gap-6 p-6 sm:p-10">
      <div aria-hidden className="folio-curve">
        <svg viewBox={`0 0 ${BOX.width} ${BOX.height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <line x1={0} x2={BOX.width} y1={BOX.top} y2={BOX.top} className="folio-curve-rule" />
          <line x1={0} x2={BOX.width} y1={BOX.height} y2={BOX.height} className="folio-curve-rule" />
          {CURVES.map((token) => (
            <path key={token} d={curves[token]} pathLength={1} data-on={token === curve || undefined} className="folio-curve-line" />
          ))}
        </svg>
        <span key={curve} className="folio-curve-run">
          <span className="folio-curve-ball" style={{ animationTimingFunction: `var(${curve})` }} />
        </span>
        <span className="absolute -bottom-6 end-0 text-caption text-(--ink-3-aa)">{copy.time}</span>
        <span className="absolute start-0 top-2 text-caption text-(--ink-3-aa)">{copy.travel}</span>
      </div>
      <ToggleGroup type="single" aria-label={copy.label} value={curve} onValueChange={(next) => next && setCurve(next as Curve)} className="mt-4 max-w-full flex-wrap self-start">
        {CURVES.map((token) => (
          <ToggleGroupItem key={token} value={token} className="font-mono">
            {token.slice(2)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
