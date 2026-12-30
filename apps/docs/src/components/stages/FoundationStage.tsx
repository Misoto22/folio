import type { ReactNode } from 'react'
import { STAGE_COPY } from '@/content/stage-copy'
import type { Locale } from '@/i18n/locales'
import { AgentStage } from './AgentStage'
import { ChoosingStage } from './ChoosingStage'
import { ColourStage } from './ColourStage'
import { ElevationStage } from './ElevationStage'
import { IconStage } from './IconStage'
import { MotionStage } from './MotionStage'
import { ShapeStage } from './ShapeStage'
import { SpaceStage } from './SpaceStage'
import { StartStage } from './StartStage'
import { TypographyStage } from './TypographyStage'

/**
 * The page's subject, running, across its full width: a sheet of glass over the
 * light with the thing itself in it. Every stage reads the tokens its page
 * documents, so a stage cannot disagree with the table under it.
 */
export function FoundationStage({ slug, locale }: { slug: string; locale: Locale }) {
  const copy = STAGE_COPY[locale]
  const stages: Record<string, ReactNode> = {
    'getting-started': <StartStage copy={copy.start} />,
    agents: <AgentStage copy={copy.agents} />,
    choosing: <ChoosingStage copy={copy.choosing} />,
    colour: <ColourStage copy={copy.colour} />,
    typography: <TypographyStage copy={copy.typography} />,
    space: <SpaceStage copy={copy.space} />,
    shape: <ShapeStage copy={copy.shape} />,
    elevation: <ElevationStage copy={copy.elevation} />,
    icons: <IconStage />,
    motion: <MotionStage copy={copy.motion} />,
  }
  const stage = stages[slug]
  // `data-toc-skip`: what is shown inside is an exhibit, not the page's outline.
  return stage ? <div data-toc-skip="" className="folio-stage-glass">{stage}</div> : null
}
