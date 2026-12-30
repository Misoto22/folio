'use client'

import { Accordion, AccordionItem, type AccordionVariant } from '@misoto22/folio'
import { TriangleAlert, Database, Lock, Mail } from '@misoto22/folio/icons'

const SETS: {
  variant: AccordionVariant
  note: string
  rows: { value: string; icon: typeof Mail; title: string; description: string; body: string }[]
}[] = [
  {
    variant: 'contained',
    note: 'one box, beside other cards',
    rows: [
      { value: 'mail', icon: Mail, title: 'Email', description: 'Every Monday', body: 'A digest of the week, sent at nine in your own time zone.' },
      { value: 'alerts', icon: TriangleAlert, title: 'Alerts', description: 'Failures only', body: 'Sent the moment a deploy fails, and never for one that worked.' },
    ],
  },
  {
    variant: 'separated',
    note: 'a box each, for unrelated rows',
    rows: [
      { value: 'backups', icon: Database, title: 'Backups', description: 'Kept for 30 days', body: 'Taken nightly and stored in the region your project runs in.' },
      { value: 'access', icon: Lock, title: 'Access', description: 'Members only', body: 'Anyone outside the team is asked to sign in first.' },
    ],
  },
]

/**
 * The two boxed looks. The default draws hairlines and belongs to the page's own
 * column. contained holds the set together when it sits beside cards, and
 * separated lets each row stand alone. A description stays visible while its row
 * is closed, so it is the place for the current setting. level is 4 here
 * because these sit under an h3 of their own.
 */
export function Example() {
  return (
    <div className="flex w-full flex-col gap-8">
      {SETS.map((set) => (
        <div key={set.variant} className="flex flex-col gap-3">
          <h3 className="m-0 eyebrow font-normal text-(--ink-3-aa)">
            {set.variant} — {set.note}
          </h3>
          <Accordion type="multiple" variant={set.variant} defaultValue={[set.rows[0]!.value]}>
            {set.rows.map((row) => (
              <AccordionItem
                key={row.value}
                value={row.value}
                level={4}
                icon={row.icon}
                title={row.title}
                description={row.description}
              >
                {row.body}
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ))}
    </div>
  )
}
