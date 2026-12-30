import { WorkflowFigure } from '@misoto22/folio/diagrams'

/**
 * What each edge role draws, on one returned parcel. main and the path are the
 * heavy line; async is dashed, because the refund does not wait for the email;
 * error is dashed and leads into the exception lane; return takes an open
 * arrowhead. role says what a line means, and an explicit variant overrides how
 * it is drawn.
 */
export function Example() {
  return (
    <WorkflowFigure
      spec={{
        meta: {
          title: 'A parcel comes back',
          subtitle: 'Most are refunded the same day.',
          legend: { entries: { emphasis: { label: 'Most parcels' }, dashed: { label: 'Nobody waits for it' }, default: { label: 'Rejoins' } } },
        },
        lanes: [
          { id: 'mail', label: 'Email' },
          { id: 'desk', label: 'Returns desk' },
          { id: 'check', label: 'Needs a person', variant: 'exception' },
        ],
        nodes: [
          { id: 'arrive', lane: 'desk', col: 0, type: 'external', label: 'Parcel arrives', sublabel: 'Scanned at the door' },
          { id: 'look', lane: 'desk', col: 1, type: 'backend', label: 'Look it over', sublabel: 'Against the photos' },
          { id: 'refund', lane: 'desk', col: 2, type: 'database', label: 'Refund', sublabel: 'To the same card' },
          { id: 'tell', lane: 'mail', col: 1, type: 'messagebus', label: 'We have it', sublabel: 'To the buyer' },
          { id: 'ask', lane: 'check', col: 1, type: 'security', label: 'Ask the buyer', sublabel: 'What happened?' },
        ],
        mainPath: ['arrive', 'look', 'refund'],
        edges: [
          { id: 'a', from: 'arrive', to: 'look', role: 'main' },
          { id: 'b', from: 'look', to: 'refund', label: 'As sold', role: 'main' },
          { id: 'c', from: 'look', to: 'tell', role: 'async' },
          { id: 'd', from: 'look', to: 'ask', label: 'Damaged', role: 'error' },
          { id: 'e', from: 'ask', to: 'refund', label: 'Settled', role: 'return', fromSide: 'right', toSide: 'bottom' },
        ],
      }}
    />
  )
}
