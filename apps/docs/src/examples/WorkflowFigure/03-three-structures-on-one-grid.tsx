import { WorkflowFigure } from '@misoto22/folio/diagrams'

/**
 * Lanes answer who, the captions across the top answer when, and the frame
 * answers what is in scope: three structures on one grid, because the same
 * process gets read for all three. The frame is dashed because its group
 * carries variant security. The receipt leaves the main path on a dashed line,
 * which is the whole difference between an email that may be late and a parcel
 * that may not.
 */
export function Example() {
  return (
    <WorkflowFigure
      spec={{
        meta: {
          title: 'From basket to doorstep',
          subtitle: 'Three teams, and one step nobody waits for.',
          legend: { entries: { emphasis: { label: 'Has to happen' }, dashed: { label: 'Whenever it can' } } },
        },
        lanes: [
          { id: 'shop', label: 'Shop' },
          { id: 'money', label: 'Payments' },
          { id: 'ops', label: 'Warehouse' },
        ],
        phases: [
          { id: 'buy', label: 'Buy', fromCol: 0, toCol: 0 },
          { id: 'pay', label: 'Pay', fromCol: 1, toCol: 2 },
          { id: 'send', label: 'Send', fromCol: 3, toCol: 3 },
        ],
        groups: [{ id: 'card', label: 'Sees the card number', lane: 'money', fromCol: 1, toCol: 2, variant: 'security' }],
        nodes: [
          { id: 'cart', lane: 'shop', col: 0, type: 'frontend', label: 'Checkout', sublabel: 'On the phone' },
          { id: 'receipt', lane: 'shop', col: 2, type: 'messagebus', label: 'Receipt', sublabel: 'Sent when it can be' },
          { id: 'auth', lane: 'money', col: 1, type: 'security', label: 'Ask the bank', sublabel: 'About a second' },
          { id: 'capture', lane: 'money', col: 2, type: 'backend', label: 'Take payment', sublabel: 'Order 4417' },
          { id: 'pick', lane: 'ops', col: 3, type: 'external', label: 'Pick and pack', sublabel: 'Before 3 pm' },
        ],
        mainPath: ['cart', 'auth', 'capture', 'pick'],
        edges: [
          { id: 'a', from: 'cart', to: 'auth' },
          { id: 'b', from: 'auth', to: 'capture', label: 'Approved' },
          { id: 'c', from: 'capture', to: 'pick', label: 'Paid' },
          { id: 'd', from: 'capture', to: 'receipt', role: 'async' },
        ],
      }}
    />
  )
}
