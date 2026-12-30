import { Breadcrumb } from '@misoto22/folio'

/**
 * maxItems keeps the first crumb and the last ones, and holds the middle behind
 * an ellipsis. Press it and the trail opens where it stands, with focus on the
 * first crumb that appeared. The two ends stay because they are the ones a
 * reader uses: the way home and the way up.
 */
export function Example() {
  return (
    <Breadcrumb
      label="Collapsed trail"
      maxItems={3}
      items={[
        { label: 'Workspace', href: '/' },
        { label: 'Clients', href: '/clients' },
        { label: 'Northwind', href: '/clients/northwind' },
        { label: 'Invoices', href: '/clients/northwind/invoices' },
        { label: '2024-118' },
      ]}
    />
  )
}
