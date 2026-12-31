/** The components drawn open by `Specimen`, because their first example is a button. */
const SLUGS: ReadonlySet<string> = new Set([
  'alert-dialog', 'command', 'context-menu', 'dialog', 'dropdown-menu', 'popover', 'searchable-menu', 'sheet', 'tooltip',
])

export const hasSpecimen = (slug: string): boolean => SLUGS.has(slug)
