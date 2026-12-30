/**
 * The Actions entries, and nothing else.
 *
 * `catalog.mjs` is still the module: it keeps the typedefs, the group list, the
 * slug rule and the axis table, and it assembles `CATALOG` by concatenating these
 * files in `GROUPS` order. Nothing imports this one directly.
 *
 * A group is the unit because an entry is prose, not a row — several paragraphs
 * per component — and ninety-two of them in one file is a file only one person can
 * be writing at a time.
 */

/** @type {import('../catalog.mjs').CatalogEntry[]} */
export const ACTIONS = [
  {
    name: 'Button',
    group: 'Actions',
    summary: 'The system’s action, on the same corner as the field beside it.',
    when: 'Anything that DOES something. If it navigates and looks like text, it is a link, not a ghost button.',
    anatomy: [
      {
        element: 'Control box',
        required: true,
        description:
          'The <button>, the <a> it becomes when given href, or whatever asChild slots in. It carries the variant, the size, and the same --radius corner as the field beside it.',
      },
      {
        element: 'Label',
        description:
          'children, and the accessible name of a text button. It stays put while loading, so the width does not move under the pointer.',
      },
      {
        element: 'Icon',
        description:
          'startIcon and endIcon, either side of the label, sized and hidden from assistive tech for you. On an iconOnly button the glyph is the children: the box goes square and nothing text-shaped is left behind for a screen reader.',
      },
      {
        element: 'Keycap',
        description:
          'keycap, after the label — a small mono glyph in a bordered box. Real text, not decoration hidden from assistive tech.',
      },
      {
        element: 'Spinner',
        description:
          'loading, in the place of startIcon, or of the glyph on an iconOnly button — a Spinner toned to the ground it sits on and passed label={null}, so it is aria-hidden and aria-busy on the control carries the state instead.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Spell out type="submit" on a form’s submit control: the default here is type="button", so the button at the foot of a form looks right and submits nothing.',
      },
      {
        kind: 'do',
        text: 'Keep one primary to a view. variant defaults to primary, so a row written without the prop is a row in which every button claims to be the one thing the screen wants.',
      },
      {
        kind: 'do',
        text: 'Reach for loading rather than swapping the label by hand: it holds the label, sets aria-busy and disables the control in one move, so the box does not collapse under the pointer that just clicked it. Pass the icon as startIcon and the width does not move at all.',
      },
      {
        kind: 'do',
        text: 'Use href when it navigates and asChild when a router owns the navigation — a <button> whose onClick calls router.push cannot be opened in a new tab, and is announced as a button that goes nowhere.',
      },
      {
        kind: 'dont',
        text: 'asChild passes the styling to the child and nothing else: the icon slots, keycap and loading never reach it, so a loading state written that way shows no spinner and blocks no clicks.',
      },
      {
        kind: 'dont',
        text: 'Do not stack sm buttons tight against each other. sm is drawn at 36px and reaches 44 on a touch screen by spilling 4px past its box, so two rows with no gap between them share that strip and the later one takes the press.',
      },
      {
        kind: 'dont',
        text: 'danger is a state, not emphasis, and danger-soft is the way into it. Spent on the merely important action, nothing is left that reads as destructive when one actually is.',
      },
      {
        kind: 'dont',
        text: 'The keycap is not hidden from assistive tech, so the glyph joins the accessible name — the control is read out as “Save S”, and a keycap for a shortcut nothing binds announces a promise the page never keeps.',
      },
    ],
    accessibility: [
      'A native <button> by default, so Enter and Space both fire it.',
      'loading sets aria-busy and disables the control; the label stays, so the box does not collapse under the pointer that just clicked it.',
      'A link cannot be disabled, so href with loading or aria-disabled drops the href and keeps the link role: Enter has nowhere to go, where aria-disabled alone would still have followed it.',
      'iconOnly has no text, so it requires aria-label — the single most common way a design system ships an unusable control.',
    ],
    keyboard: [
      { keys: ['Enter'], does: 'Activates the button.' },
      { keys: ['Space'], does: 'Activates the button. A native <button> answers to both; a styled <div> answers to neither.' },
    ],
    related: ['button-group', 'toggle-button', 'floating-icon-button', 'spinner'],
  },
  {
    name: 'ButtonGroup',
    group: 'Actions',
    summary: 'Several buttons joined into one shape, sharing their edges.',
    when: 'Actions that are variations on one thing: previous and next, or a split button. If one of them stays pressed it is a ToggleGroup; if they only sit in the same row, leave them apart.',
    anatomy: [
      {
        element: 'Group',
        required: true,
        description:
          'A <div role="group"> named by label. It draws nothing itself: it squares the inner corners, so the ends of a row keep whatever corner the theme gave the buttons.',
      },
      {
        element: 'Buttons',
        required: true,
        description:
          'Button children, which take variant, size and disabled from the group unless they set their own. One inside a menu trigger or a tooltip counts as a member.',
      },
      {
        element: 'Seam',
        description:
          'Drawn by the group and chosen by variant: a short rule between soft fills, a hair of the page between solid ones, one shared edge between outlines.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Set variant and size on the group and leave the buttons bare. The group defaults to secondary, because a row of primaries is several claims to be the one action the screen wants.',
      },
      {
        kind: 'do',
        text: 'Name the small half of a split button after what its menu holds: "Other ways to merge", not "More".',
      },
      {
        kind: 'dont',
        text: 'Do not join Cancel to Save. A shared edge says the actions are kinds of one thing, and it puts the destructive press one pixel from the safe one.',
      },
      {
        kind: 'dont',
        text: 'Do not expect the group to reach inside a component of your own. Its Button is rendered later and out of sight, so pass variant and size to that component yourself.',
      },
    ],
    accessibility: [
      'label is required: the join is only visible, so the name is how a screen-reader user learns that the buttons belong together.',
      'The focused button is raised above its neighbours, so its focus ring is never half covered.',
      'Every button is its own tab stop. The group is not a toolbar and promises no arrow keys.',
    ],
    keyboard: [
      { keys: ['Tab'], does: 'Reaches each button in turn.' },
      { keys: ['Enter', 'Space'], does: 'Activates the focused button.' },
    ],
    related: ['button', 'toggle-group', 'toolbar', 'dropdown-menu'],
  },
  {
    name: 'ToggleButton',
    group: 'Actions',
    summary: 'One button that stays down.',
    when: 'A single yes or no that acts on the thing in view: pin, mute, wrap lines. A set of options under one name is a ToggleGroup; a setting in a form is a Switch.',
    anatomy: [
      {
        element: 'Control box',
        required: true,
        description:
          'A Button carrying aria-pressed. At rest it wears its variant; pressed, it turns to the solid fill a chosen segment also wears.',
      },
      {
        element: 'Label',
        required: true,
        description:
          'children, or aria-label when iconOnly. It names what is true while the button is down, and it stays the same in both states.',
      },
      {
        element: 'Icon',
        description: 'startIcon, before the label, sized and hidden from assistive tech.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Use pressed with onPressedChange when a server has to agree. The button asks for the new state and does not show it until you do.',
      },
      {
        kind: 'dont',
        text: 'Do not change the label with the state. aria-pressed already says on or off, so "Unmute, pressed" announces the opposite of what is true.',
      },
      {
        kind: 'dont',
        text: 'Do not place a pressed one beside a primary action. Both are the same solid fill, and nothing left on the screen says which is a state and which is the thing to press.',
      },
    ],
    accessibility: [
      'aria-pressed carries the state and is present in both, so it is announced as a toggle button before it is ever pressed.',
      'iconOnly requires aria-label, and warns in development without one.',
    ],
    keyboard: [{ keys: ['Enter', 'Space'], does: 'Presses it, or lets it up.' }],
    related: ['toggle-group', 'switch', 'button'],
  },
  {
    name: 'CloseButton',
    group: 'Actions',
    summary: 'The X, drawn small and pressed at 44px.',
    when: 'Dismissing the thing it sits in: a notice, a panel, a preview. Removing an item from a list is a Tag’s onRemove, or a Button that says Remove.',
    anatomy: [
      {
        element: 'Drawn box',
        required: true,
        description:
          'A real <button type="button">, 28px or 36px across. ghost has no ground until it is pointed at; soft keeps one.',
      },
      {
        element: 'Target',
        required: true,
        description:
          'An unpainted area that carries the pointer target to 44px at both sizes and in both densities. It takes no space in the layout.',
      },
      {
        element: 'Glyph',
        required: true,
        description:
          'The X, hidden from assistive tech. There are no children: a button with another glyph is a Button iconOnly.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Say what closes: "Close filters". Two open panels that both say "Close" leave a screen-reader user to guess.',
      },
      {
        kind: 'do',
        text: 'Move focus when it removes what it sits in. The button leaves the page with the focus still on it, and the next Tab starts from the top of the document. DialogClose and SheetClose do this for you.',
      },
      {
        kind: 'dont',
        text: 'Do not put another control within 8px of the small one. The targets overlap there, and the later element takes a press meant for the earlier.',
      },
    ],
    accessibility: [
      'label is required and is the only name the control has.',
      'The target is 44px whatever is drawn (WCAG 2.5.5).',
    ],
    keyboard: [{ keys: ['Enter', 'Space'], does: 'Closes, through the handler or the primitive it is slotted into.' }],
    related: ['button', 'dialog', 'sheet', 'alert'],
  },
  {
    name: 'FloatingIconButton',
    group: 'Actions',
    summary: 'A round action pinned to a screen corner.',
    when: 'A page-level affordance that must stay reachable while the reader scrolls — back to top, a mobile table of contents.',
    anatomy: [
      {
        element: 'Control box',
        required: true,
        description:
          'A real <button type="button">, 44px square with a pill radius, position: fixed to a bottom corner at --z-drawer. There is no asChild and no href here: it cannot become a link.',
      },
      {
        element: 'Icon',
        required: true,
        description:
          'children, and the only thing in the box. Nothing text-shaped renders, so the control is as wide as the square and no wider.',
      },
      {
        element: 'Ground',
        required: true,
        description:
          'A 90% --raised fill over a backdrop blur, inside a --control-edge border. The White Reset has no elevation ramp, so the blur and the edge are what lift it off the page — not a shadow.',
      },
      {
        element: 'Name',
        required: true,
        description:
          'label, set as aria-label. It never renders, so a screen reader has the name and a sighted reader has the glyph alone.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Spell out position — it is required and has no default, and the values are start and end in reading order. left and right are not among them and do not type-check.',
      },
      {
        kind: 'do',
        text: 'Wrap it in a Tooltip when the glyph is not universal: label is aria-label only, so it names the control for a screen reader and for nobody else — and a tooltip does not open on touch, which is where a floating control is most often the only affordance on screen.',
      },
      {
        kind: 'do',
        text: 'Keep it to two. start is deliberately raised to 5rem while end sits at 1.5rem, which is exactly enough clearance for a pair; a third has nowhere left to go, and the corners already compete with a cookie bar and a chat launcher.',
      },
      {
        kind: 'do',
        text: 'Move it with className when the page has a fixed footer — the classes go through tailwind-merge, so className="bottom-24" REPLACES the corner offset rather than losing to it.',
      },
      {
        kind: 'dont',
        text: 'It is position: fixed, so any ancestor with a transform, filter or backdrop-filter becomes its containing block — put one inside a DialogContent, which centres itself with a translate, and it pins to the panel’s corner instead of the screen’s.',
      },
      {
        kind: 'dont',
        text: 'It sits at --z-drawer, 100, and every rank that can appear over it is higher: a scrim is 200, a modal 210, an anchored panel 220 — --z-dropdown now resolves to --z-anchored, not to this rank. So a menu opening into the same corner covers the button outright rather than tying with it, and a dialog covers it too. Nothing here is settled by document order; move the button with className if it must stay reachable beside something else.',
      },
    ],
    accessibility: [
      'label is the only name the control has; it is required rather than optional.',
      '44px square in every density, which is the pointer-target floor (WCAG 2.5.5).',
    ],
    related: ['button'],
  },
]
