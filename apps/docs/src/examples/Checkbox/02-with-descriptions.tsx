import { Checkbox } from '@misoto22/folio'

/**
 * Box, name, and the line that says what saying yes actually costs. All three
 * are the click target, not an 18px square, but only the first line is the
 * name: the detail is announced after the state, as a description, so a reader
 * going down the list hears the three questions without the small print in
 * front of each. The box stays on the first line however long the second runs.
 * These commit when the form is saved; a setting that applies on the spot is a
 * Switch.
 */
export function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <Checkbox defaultChecked description="One PDF a month, to the billing address.">
        Email me invoices
      </Checkbox>
      <Checkbox defaultChecked description="Seven days ahead, once.">
        Remind me before a renewal
      </Checkbox>
      <Checkbox description="A handful a year. Never a newsletter.">
        Occasional research invitations
      </Checkbox>
      <Checkbox disabled description="Set by the workspace.">
        Security notices
      </Checkbox>
    </div>
  )
}
