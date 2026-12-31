/**
 * The eight laws, in one place.
 *
 * They live here rather than inside the page that prints them because they are
 * also published as text for agents, and a second copy of a law is a second law.
 */
/**
 * The primitives the laws were written against — the first scaffold, before
 * the library grew.
 *
 * The demonstrations on the principles page are built only from these. A law
 * illustrated with a component that was added later to satisfy it proves
 * nothing: the argument is that these rules were derivable from the original
 * set, and the page should be able to show that with the original set.
 *
 * `principles.test.ts` fails if a name here is no longer in the registry.
 */
export const ORIGINAL_SET = [
  'AppShell', 'Badge', 'Button', 'Card', 'Checkbox', 'Dialog', 'DropdownMenu',
  'EmptyState', 'ErrorState', 'Field', 'Input', 'NavItem', 'Select', 'Spinner',
  'StatusDot', 'StatusPill', 'Switch', 'Tabs', 'Tag', 'Textarea', 'Toast',
] as const

export interface Law {
  /** Two digits, because the page numbers them and a law is cited by number. */
  n: string
  title: string
  body: string
  /** The thing the law forbids, stated concretely enough to check against. */
  rules_out: string
}

export const LAWS: Law[] = [
  {
    n: '01',
    title: 'The ground is pale and the cards are white.',
    body: 'One grey page and one white surface on it. The step between them is what says where a card begins, so there is no third tint to choose and no panel that is nearly a card.',
    rules_out: 'Three greys that differ by two percent, picked per component.',
  },
  {
    n: '02',
    title: 'A shadow is felt, not seen.',
    body: 'A card carries one faint ring and one short shadow, a floating panel a longer one, and nothing else casts any. Both are tokens, so a theme can take every shadow away at once.',
    rules_out: 'box-shadow: 0 10px 40px rgba(0,0,0,.3), typed into a component.',
  },
  {
    n: '03',
    title: 'Space separates first, a line second.',
    body: 'Parts of a card stand apart by room. A line is for rows that would run together without one, and it comes in three weights: hairline between rows, edge between blocks, hard under a masthead.',
    rules_out: 'A card cut into three boxes by a rule under its header and another over its footer.',
  },
  {
    n: '04',
    title: 'There are two text steps and nothing lighter.',
    body: 'The floor clears AA on the page and on a card. Every step above it is darker. A third, lighter grey is not a design decision available here.',
    rules_out: '#999 on white, for "secondary" text that half the readers cannot see.',
  },
  {
    n: '05',
    title: 'Every other colour is bound to state.',
    body: 'Green, amber and red mean succeeded, needs attention, and failed. They are never decorative, and the meaning is always doubled — by an icon, by the words, or by both.',
    rules_out: 'A green badge because the row needed some colour.',
  },
  {
    n: '06',
    title: 'One ladder, and the page owns the top of it.',
    body: 'Five heading steps, fluid between a phone and the full page, and nothing sits above the page title. Two headings that nest must skip a step, or the hierarchy is not readable as one.',
    rules_out: 'A card title on one page that is larger than another page’s own h1.',
  },
  {
    n: '07',
    title: 'One accent, and it means "this one".',
    body: 'The accent fills the primary button, the chosen item and the switch that is on. It is one token, so a brand replaces it in one line and every component follows.',
    rules_out: 'A second brand colour, or an accent spent on something nobody can press or choose.',
  },
  {
    n: '08',
    title: 'Dark mode is a value swap, not a second palette.',
    body: 'The same token names, different values. That is why a component reads a semantic alias and never a primitive: the alias re-resolves on its own when the mode flips. The two exceptions — type over a photograph, and a foreign brand mark — are documented where they are defined, because their ground is not the theme.',
    rules_out: 'A .dark block in a component’s own stylesheet, freezing one side of the swap.',
  },
]
