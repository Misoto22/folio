'use client'

import { OverlayContainer, cn } from '@misoto22/folio'
import { exampleFor } from '@/generated/example-registry'
import { useLocale } from '@/i18n/useLocale'
import { ScaledPreview } from './ScaledPreview'

/**
 * The width an example is laid out at, where 360px is not enough: a row of
 * several, a chart with a title over it, a whole page of its own.
 */
const WIDE: Record<number, readonly string[]> = {
  440: ['Fieldset'],
  520: ['BigNumber', 'Card', 'EmptyState', 'ErrorState', 'Metric', 'Toolbar'],
  420: ['BoxPlot', 'Facet', 'Histogram', 'WaterfallChart'],
  480: ['DataflowFigure', 'DiagramCanvas', 'DiagramExportMenu', 'DiagramMinimap', 'SequenceFigure', 'WorkflowFigure'],
  560: ['Conversation', 'Evidence', 'LifecycleFigure', 'Metrics', 'Sidebar'],
  640: ['AppShell', 'ArchitectureFigure', 'Contact', 'Diagram', 'FigureBand'],
  960: [
    'Collection', 'Media', 'Music', 'Portfolio', 'PortfolioIndex', 'Reading', 'Recovery', 'SiteNavigation', 'SiteShell', 'Timeline', 'Workbench',
  ],
}

const WIDTH = new Map(Object.entries(WIDE).flatMap(([width, names]) => names.map((name) => [name, Number(width)] as const)))

/**
 * The component itself, running, at the top of its card.
 *
 * A gallery of names and one-line summaries makes a reader open a page to find
 * out what a thing looks like, and then go back. The card answers that where it
 * is asked — with the real component from the real example, because a
 * screenshot goes stale silently and does not follow the reader's theme.
 *
 * An example is laid out at 360px, or the width it needs, and shrunk from there. Handed the
 * CARD's width instead, a component reflows into it, and what the card showed
 * was the component having a bad time.
 */
export function ComponentThumb({ exampleKey, className }: { exampleKey: string; className?: string }) {
  const Example = exampleFor(exampleKey, useLocale())
  if (!Example) return null

  return (
    <ScaledPreview
      width={WIDTH.get(exampleKey.split('/')[0]!) ?? 360}
      inset={16}
      className={cn(
        'h-(--thumb-h,--spacing(48)) data-[cropped=true]:pt-6',
        // A plot is sized by its width, and at that height lost its axis to the crop.
        '[&_.aspect-video]:aspect-auto [&_.aspect-video]:h-40 [&_.aspect-video]:min-h-0 [&_.aspect-video]:flex-none',
        className,
      )}
    >
      {(band) => (
        <OverlayContainer container={band}>
          <Example />
        </OverlayContainer>
      )}
    </ScaledPreview>
  )
}
