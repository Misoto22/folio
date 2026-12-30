/**
 * The Forms entries, and nothing else.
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
export const FORMS = [
  {
    name: 'Field',
    group: 'Forms',
    summary: 'A labelled form row: label, control, and the one message below it — and, in row layout, the settings row.',
    when: 'Any labelled control. layout="row" is the settings row — label and description at the inline start, control at the inline end — which is a layout here rather than a second component, because the label wiring, the required marker and the message slot are the same three things either way.',
    anatomy: [
      {
        element: 'Label',
        description:
          'label, rendered as a Radix <Label> carrying htmlFor and an id. The id is what a trigger names itself from, alongside its own value, and what a group points back at — neither of which htmlFor can do.',
      },
      {
        element: 'Required mark',
        description:
          'The --danger asterisk after the label when required. aria-hidden, but still inside the label’s text, so the accessible name ends “Email *”.',
      },
      {
        element: 'Control slot',
        required: true,
        description:
          'children — ONE element, which the field clones to add id, aria-describedby, aria-required and aria-invalid, and which each control forwards to whatever element carries its role: the trigger for Select, Combobox and DatePicker, the root for a group, the thumb for a Slider. This is the whole contract; everything else is layout.',
      },
      {
        element: 'Description',
        description:
          'description, a second line under the LABEL explaining what the setting does — as distinct from hint, which sits under the control and belongs to the input. It has its own id and joins aria-describedby ahead of the message, so a row with both announces both.',
      },
      {
        element: 'Message',
        description:
          'A single <p> below the control: error if there is one, hint otherwise, never both. It owns the id that aria-describedby points at, and it is --danger or --ink-3-aa accordingly.',
      },
      {
        element: 'Row layout',
        description:
          'layout="row": the label and description in a column at the inline start, the control at the inline end, the message underneath both. The two columns are TOP-aligned — items-start on the block axis, not items-center — so a two-line description does not drag the switch down to the middle of the paragraph, and a column of settings rows keeps every control on the same line as the words that name it.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Make children the control itself, not a layout wrapper around it: the wiring is a cloneElement on the single child, so a <div> in between takes the id and the aria-describedby and the label ends up naming a box.',
      },
      {
        kind: 'do',
        text: 'Let error carry the invalid state. false and an empty string count as no error, so error={touched && message} can be passed as it is. The field sets aria-invalid on the control, and Input, Textarea, NativeSelect, Select and Combobox all read either spelling through isInvalid, so passing invalid as well states the same fact twice from two places that can disagree.',
      },
      {
        kind: 'do',
        text: 'Pass htmlFor, and the same id on the control, whenever something outside the row has to address it — a form library, a scroll-to-first-error, a test. The generated id is a useId value nothing else can predict.',
      },
      {
        kind: 'dont',
        text: 'required here is aria-required and an asterisk, and nothing else: it never reaches the control’s own required attribute, so the browser will not block the submit and the row stays unmarked until you pass error yourself.',
      },
      {
        kind: 'dont',
        text: 'The words above a RadioGroup or a ToggleGroup name it but do not click through. Both roots are <div role="radiogroup">, which htmlFor does not bind to, so the label is pointed AT by the group instead — a reader who clicks it the way they click "Email" gets nothing, exactly as with a <legend>.',
      },
      {
        kind: 'do',
        text: 'Build a settings screen out of layout="row" with description, not out of three hand-rolled divs. The label still reaches the control through the same wiring, so the switch on the far side of the row is named by the words on the near side.',
      },
      {
        kind: 'dont',
        text: 'Do not reach for description as a second hint. It explains the SETTING and sits under the label; hint explains the INPUT and sits under the control. A row that uses one for the other reads correctly and lands in the wrong place.',
      },
      {
        kind: 'dont',
        text: 'required is announced on every control here except DatePicker, whose trigger is a plain <button> — a role with nowhere to put aria-required. There the asterisk is the whole of the marking, and a screen reader meets an ordinary optional field.',
      },
    ],
    accessibility: [
      'Generates an id when none is given, so the label always points at something.',
      'Wires aria-describedby, aria-required and aria-invalid onto the control, so validation is announced and not merely drawn.',
      'hint and error are one slot: when a field is wrong, the thing to read is what is wrong with it.',
      'description joins aria-describedby ahead of the message, so a settings row announces what the setting does and then what is wrong with it.',
      'Every control forwards the wiring to the element that carries its role, so the hint under a Select or a Slider is announced and not merely drawn.',
      'The row layout moves the label to the other side of the row and changes nothing about the association, so a settings row with a Switch or a Select in it is named by the words on the near side. Slider is the exception, and the layout cannot fix it: role="slider" is on the THUMB while the field’s label points at the roleless root, so there the label prop on the Slider is still the only name a reader hears.',
    ],
    related: ['input', 'select', 'switch'],
  },
  {
    name: 'Input',
    group: 'Forms',
    summary: 'A single line of text entry.',
    anatomy: [
      {
        element: 'Control box',
        required: true,
        description:
          'The <input>, on the CONTROL_BASE it shares with Textarea and the Select trigger. Its padding is --field-px / --field-py, so a subtree marked data-density="compact" tightens the fields along with the buttons.',
      },
      {
        element: 'Placeholder',
        description:
          'placeholder, in --ink-3-aa inside the box — the same slot the value occupies, which is why it cannot also be the name.',
      },
      {
        element: 'Focus border',
        description:
          'focus:border-(--ink) on the border already there, not an added ring. The box does not gain a pixel on focus, so nothing in the row shifts.',
      },
      {
        element: 'Danger border',
        description:
          'What invalid — or an aria-invalid set by a Field with an error — swaps in. It changes the border colour and nothing else, so the reason has to come from the message below.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Spell out type and inputMode. An <Input> with no type is type="text", so an email field that never says so gets a phone keyboard with no @ on it and no browser validation at all.',
      },
      {
        kind: 'do',
        text: 'Name the field to the browser with autoComplete: a password field without current-password or new-password is one a manager fills with the wrong value and one no browser offers to save.',
      },
      {
        kind: 'do',
        text: 'Reach for readOnly rather than disabled when the value is real but not editable — a disabled input is skipped by Tab AND left out of the submitted form data, so the server hears nothing about a field the reader can plainly see.',
      },
      {
        kind: 'dont',
        text: 'Do not leave readOnly to explain itself. The field trades its raised ground for a flat fill, which says “not here” and not why, so put the reason in the hint.',
      },
      {
        kind: 'dont',
        text: 'type="number" is for quantities, not for digits. A phone number, a card number or a postcode loses its leading zeros, and a scroll wheel over the focused control changes the value without a keystroke.',
      },
      {
        kind: 'dont',
        text: 'A Tooltip on a disabled input never opens — disabled:pointer-events-none means the control receives no hover — so the explanation for why it is disabled has to live in the Field’s hint instead.',
      },
    ],
    accessibility: [
      'A placeholder is not a label — it disappears the moment anyone types. Pair with Field.',
    ],
    related: ['field', 'textarea'],
  },
  {
    name: 'InputGroup',
    group: 'Forms',
    summary: 'An input with fixed text, an icon or a button inside its edge.',
    when: 'Part of the value is fixed, or a button acts on it. A search is a SearchField; a number with a range and a unit is a NumberField.',
    anatomy: [
      {
        element: 'Group',
        required: true,
        description:
          'The box that draws the edge, the focus ring and the invalid border, and the element className lands on. The input inside has no edge of its own.',
      },
      {
        element: 'Input',
        required: true,
        description:
          'A real <input> that takes every other prop, including the id and the aria attributes a Field hands down. It fills the group.',
      },
      {
        element: 'Prefix and suffix',
        description:
          'prefix and suffix, in --ink-3-aa on either side of the value. Text joins aria-describedby; an element is only drawn. Pressing one puts the caret in the field.',
      },
      {
        element: 'Action',
        description:
          'action, the slot for a button at the inline end. It is inset the same distance from three edges, its corner is concentric with the group’s, and it takes the field’s height whatever its own. A tab stop of its own: focus on it rings the button and not the field.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Put in the prefix what the reader would otherwise type and get wrong: the scheme, the currency, the country code. Then say in the hint what is left to type.',
      },
      {
        kind: 'do',
        text: 'Give every action the same variant, ghost by default, and let an icon say which one it is. The slot sets the inset and the corner, so two fields side by side match.',
      },
      {
        kind: 'dont',
        text: 'Do not expect the prefix in the submitted value. The form receives “example”, not “https://example”, so join them where the value is read.',
      },
      {
        kind: 'dont',
        text: 'Do not put a second field in a slot. Two values are two Fields: the label here names one input, and the other would have no name.',
      },
    ],
    accessibility: [
      'Text in prefix and suffix is announced after the hint, so a price is heard with its currency.',
      'An icon is not announced. Give it aria-hidden and let the label carry the meaning.',
    ],
    related: ['input', 'search-field', 'number-field'],
  },
  {
    name: 'SearchField',
    group: 'Forms',
    summary: 'A search input that is as easy to empty as it is to fill.',
    when: 'Filtering a list or searching a page in place. For results in a panel use Command; for picking one value from a list use Combobox.',
    anatomy: [
      {
        element: 'Field',
        required: true,
        description:
          'An InputGroup around an <input type="search">, so it has the searchbox role and the search key on a phone. The browser’s own cancel mark is hidden.',
      },
      {
        element: 'Search icon',
        required: true,
        description: 'The leading glyph. aria-hidden, because the role already says what the field is.',
      },
      {
        element: 'Clear button',
        required: true,
        description:
          'Present only while there is text. Whether there is text is read in CSS, so it is right before hydration and after a form reset. clearLabel names it.',
      },
      {
        element: 'Suffix',
        description: 'suffix, before the clear button: a Kbd with the shortcut that focuses the field, or a Spinner while results load.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Name it by what is searched: “Search projects”, not “Search”. Use a Field when the label should be seen and aria-label when the place already says it.',
      },
      {
        kind: 'do',
        text: 'Use onValueChange for a list already on the page and onSubmit for a request that costs something. onSubmit runs on Enter and keeps an enclosing form from submitting.',
      },
      {
        kind: 'do',
        text: 'Say how many results there are, in a live region beside the list. The field announces what was typed and cannot know what it found.',
      },
      {
        kind: 'dont',
        text: 'Do not count on Escape inside a Dialog. The dialog hears the key first and closes, so there the button is the way to empty the field.',
      },
    ],
    accessibility: [
      'Enter and Escape are ignored while an input method is composing, so accepting a word in Chinese or Japanese does not run the search.',
      'Clearing leaves focus in the field, from the button as well as from the keyboard.',
      'The clear button is hidden from assistive technology while there is nothing to clear.',
    ],
    keyboard: [
      { keys: ['Enter'], does: 'Runs onSubmit, or submits the form when there is none.' },
      { keys: ['Escape'], does: 'Empties the field. Does nothing when it is already empty.' },
    ],
    related: ['input-group', 'command', 'combobox'],
  },
  {
    name: 'InputOTP',
    group: 'Forms',
    summary: 'A one-time code, one character to a slot, over one real input.',
    when: 'A short code sent by message, mail or authenticator app. A password, a card number or a coupon is an Input.',
    anatomy: [
      {
        element: 'Input',
        required: true,
        description:
          'One transparent <input autocomplete="one-time-code"> laid over the whole row. It holds the value, the name and every aria attribute.',
      },
      {
        element: 'Slot',
        required: true,
        description:
          'A drawn box per character, length of them, aria-hidden. The one the next keystroke goes to has the focus ring. They shrink together on a narrow phone.',
      },
      {
        element: 'Group dash',
        description: 'groupSize puts a short dash after every so many slots. It is drawn only and is never part of the value.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Verify from onComplete. The code arrives whole from a paste or from the phone, and asking for a button press after that is a step nobody needs.',
      },
      {
        kind: 'do',
        text: 'On a wrong code, set the Field’s error, empty the value and leave focus where it is, so the next attempt starts with a keystroke.',
      },
      {
        kind: 'do',
        text: 'Offer a way to get another code beside the field, and say where this one was sent. Most failures here are a code that never came.',
      },
      {
        kind: 'dont',
        text: 'Do not build it from several inputs. A phone fills the first box only, a paste lands one digit, and a screen reader gets six fields for one answer.',
      },
      {
        kind: 'dont',
        text: 'Do not use characters="alphanumeric" for a numeric code. It brings up the full keyboard, and letters typed by mistake stay.',
      },
    ],
    accessibility: [
      'One field with one name, announced as a text field with the whole code as its value. The slots are drawn and not announced.',
      'A phone offers the code from the message, because the input says one-time-code and is visible to it.',
      'Anything the code cannot contain is dropped rather than refused, so a code copied with its dash or spaces still pastes.',
      'The row reads left to right on a right-to-left page, as the code was sent.',
    ],
    keyboard: [
      { keys: ['←', '→'], does: 'Moves between slots. Typing then replaces the character there.' },
      { keys: ['Home', 'End'], does: 'Moves to the first slot, or to the next empty one.' },
      { keys: ['Backspace'], does: 'Deletes the character in the slot, or the last one.' },
    ],
    related: ['input', 'field'],
  },
  {
    name: 'NumberField',
    group: 'Forms',
    summary: 'A number: typed, swept to, or stepped with a button.',
    when: 'The number has a range and a sensible increment. A bare quantity is an Input with type="number"; a value judged by WHERE it sits on a track is a Slider.',
    anatomy: [
      {
        element: 'Field',
        required: true,
        description:
          'A native number input wearing CONTROL_BASE, so it is the same box as Input, Textarea and Select — same padding, same focus, same disabled opacity. The native spinner buttons are hidden: they are three different controls in three browsers and none of them is this system’s.',
      },
      {
        element: 'Scrub grip',
        description:
          'A horizontal-arrows glyph at the inline start, on unless scrub is false or steppers is set. Dragging it changes the value by one step every 4px, ten steps with Shift held, and it follows the reading direction — in an RTL page, more is to the left. Pointer only and aria-hidden, because the keyboard already has the arrow keys.',
      },
      {
        element: 'Steppers',
        description:
          'steppers, a minus and a plus at the inline end, each as wide as the field is tall. Held down, they repeat; at the end of the range the one that can do nothing is disabled.',
      },
      {
        element: 'Unit',
        description:
          'unit, drawn inside the end of the box and announced through aria-describedby. The slot is a fixed 3rem, so a unit longer than about four characters runs under a long number.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Reach for it when a value is TUNED rather than entered — a duration, a line height, an offset. The grip is the whole argument for this over an Input: a reader finds those by sweeping past the neighbouring values, not by typing candidates one at a time.',
      },
      {
        kind: 'do',
        text: 'Wrap it in a Field. The root is a div and the id lands on the input inside it, so the label binds and clicks through exactly as it does for an Input — but only if there is a Field to do it.',
      },
      {
        kind: 'do',
        text: 'Pass min, max and step. They are what the arrows step by, what one notch of a scrub is worth, and what the value is reconciled with when the field is left; without them the control is an Input with a grip on it.',
      },
      {
        kind: 'dont',
        text: 'Do not expect the range to hold mid-keystroke. Clamping happens on blur, not on every character, because a minimum of 10 otherwise makes 50 unreachable — the 5 is clamped up before the 0 arrives. onValueChange can report a number outside the range; the value that SETTLES is always inside it.',
      },
      {
        kind: 'dont',
        text: 'Do not write scrub={false} and stop there: it leaves a pointer with typing and nothing else. For a quantity that is chosen rather than swept to — seats, guests, copies — set steppers, which takes the grip’s place.',
      },
      {
        kind: 'dont',
        text: 'Do not put the unit in the box and nowhere else past about four characters. The slot is fixed, so “requests” runs under the number; a long unit belongs in the Field’s label, where it is read rather than clipped.',
      },
    ],
    accessibility: [
      'It is a real <input type="number">, so the platform supplies the spinbutton role, the value, and the range it is announced against.',
      'unit reaches assistive tech through aria-describedby, so “300” is not announced as a number with no dimension.',
      'The grip is aria-hidden and not focusable: it commits nothing a keyboard cannot already reach, and announcing it would offer a reader a control that does nothing when they press it.',
      'The steppers are named “Increase Seats”, with the Field’s label after the verb, and stay out of the tab order: the arrow keys do the same from the field.',
      'invalid and aria-invalid are read together, so a form library setting either one paints the same border.',
    ],
    keyboard: [
      { keys: ['↑', '↓'], does: 'Steps by one step, honouring min and max.' },
      { keys: ['Page Up', 'Page Down'], does: 'Moves by ten steps.' },
      { keys: ['Enter'], does: 'Reconciles what has been typed with the range and the step.' },
      { keys: ['Escape'], does: 'Abandons the edit and restores the last settled value.' },
    ],
    related: ['input', 'slider', 'field'],
  },
  {
    name: 'Textarea',
    group: 'Forms',
    summary: 'Multi-line text entry, resizable vertically only.',
    anatomy: [
      {
        element: 'Control box',
        required: true,
        description:
          'The <textarea>, on the same CONTROL_BASE as Input plus a min-h-24 floor. That floor is under rows, not over it: rows={2} still renders six rems tall.',
      },
      {
        element: 'Resize grip',
        description:
          'The browser’s own corner handle, constrained to resize-y — a reader can lengthen the box but cannot drag it past the measure or out of the page’s gutter. autoGrow takes it away, because the text sets the height then.',
      },
      {
        element: 'Count',
        description:
          'showCount, at the bottom inline end inside the edge: “12/280” with a maxLength, the number alone without. The edge then belongs to a frame around the text and the count, and className goes to that frame.',
      },
      {
        element: 'Danger border',
        description:
          'The same pair isInvalid reads on Input: the invalid prop or an aria-invalid, including the one a Field sets when it has an error.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Set rows to the answer you expect. It is the only thing that raises the resting height above the six-rem floor, and the size of the box is the clearest thing on the page about how long an answer should be.',
      },
      {
        kind: 'do',
        text: 'If there is a length limit, set maxLength AND showCount: maxLength swallows the keystroke without explaining, and a paste one character too long is silently truncated.',
      },
      {
        kind: 'do',
        text: 'Keep Enter meaning newline. A textarea that submits on Enter has taken the one key the control exists to accept, and the reader loses the paragraph they were halfway through.',
      },
      {
        kind: 'do',
        text: 'Set autoGrow where a long answer will be reviewed before it is sent, and give it maxRows inside a dialog or a chat bar, where a box that grows without end pushes the button off the screen.',
      },
      {
        kind: 'dont',
        text: 'Do not put a required format in the Field’s hint and nothing else: hint and error share one slot, so the format vanishes the instant the field is wrong — which is the only moment anyone needed it.',
      },
    ],
    accessibility: [
      'The count is part of the field’s description, so it is heard on focus. It is announced again only once nine tenths of maxLength are used.',
    ],
    related: ['input', 'field'],
  },
  {
    name: 'Select',
    group: 'Forms',
    summary: 'A choice from a list, styled the whole way down.',
    when: 'Up to roughly a dozen options. Past that a Combobox wins, because a list nobody can filter is slower to scan than one you can type into.',
    anatomy: [
      {
        element: 'Trigger',
        required: true,
        description:
          'A <button role="combobox"> on CONTROL_BASE, so it matches the Input beside it exactly. It is named by the label and by its own value together, and carries the chevron that turns over while the panel is open.',
      },
      {
        element: 'Value',
        description:
          'The chosen item’s text, or placeholder in --ink-3-aa when nothing is chosen. It truncates, and it is the half of the accessible name that says what was picked.',
      },
      {
        element: 'Panel',
        description:
          'Portalled, at least as wide as the trigger and at most 18rem tall, with a scroll chevron appearing at each end once the list is longer than that.',
      },
      {
        element: 'Item',
        description:
          'One option. The 3.5 tick box is always drawn and only the tick inside it appears, so choosing does not shunt every label sideways; data-highlighted is the fill, the tick is the chosen one. description adds a second line that stays in the panel.',
      },
      {
        element: 'Group heading',
        description:
          'SelectLabel — a mono eyebrow inside a SelectGroup. It is a heading, not an option, which is the difference between it and a disabled item used as a divider.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Pass name when the value has to survive a submit. The trigger is a <button>; Radix renders the hidden native <select> that carries the value only when the control is inside a <form>, and only a named one sends anything.',
      },
      {
        kind: 'do',
        text: 'Pick one spelling of invalid. The trigger reads the invalid prop and aria-invalid alike, including the one a Field sets from error, so setting both is two sources of truth for one border.',
      },
      {
        kind: 'do',
        text: 'Divide long lists with SelectGroup and SelectLabel rather than a disabled item used as a heading: a disabled item is still an option, so a screen reader counts it and announces the list as one longer than it is.',
      },
      {
        kind: 'dont',
        text: 'Inside a Field with a label, the label prop here is not announced — the field’s words name the trigger — so a label that disagrees with the one above it is dead text nobody will ever hear.',
      },
      {
        kind: 'dont',
        text: 'Do not write a price or a limit into the option’s own text. Everything in children is copied to the trigger and matched by typeahead; description is where it belongs.',
      },
      {
        kind: 'dont',
        text: 'Do not lean on the closed trigger to show a long option: it truncates to keep the field’s height, so the end of the value is only readable with the panel open.',
      },
      {
        kind: 'dont',
        text: 'Do not point contentClassName at the trigger. className is the trigger; contentClassName is the panel, and confusing them is how a select gets a 18rem-wide dropdown over the thing it is choosing for.',
      },
    ],
    accessibility: [
      'Inside a bounded frame — a device preview, an embedded console — wrap the subtree in `<OverlayContainer container={el}>`. The panel then renders into that element and collides with its edges instead of the viewport’s, and inherits the `dir` and `data-density` set there.',
      'The option list is ours, so it does not change typeface, spacing and selection colour the moment it opens — which is what a native select does.',
      "The keyboard contract is the platform's: typeahead, arrows, Home and End, Escape to close without choosing.",
      'label is required, and it is announced WITH the value: the trigger reads "Region, Australia", because a value is not a name and a name without the value is not the answer. Inside a Field the FIELD’s label supplies the name half — the trigger’s aria-labelledby points at that label and at the value — and the label prop here is neither rendered nor announced, so one that disagrees with the words above it is text nobody will hear.',
    ],
    keyboard: [
      { keys: ['Enter', 'Space', '↓'], does: 'Opens the list.' },
      { keys: ['↑', '↓'], does: 'Moves between options.' },
      { keys: ['a–z'], does: 'Typeahead — jumps to the next option starting with that letter.' },
      { keys: ['Home', 'End'], does: 'Jumps to the first or last option.' },
      { keys: ['Escape'], does: 'Closes without choosing.' },
    ],
    related: ['combobox', 'native-select', 'field'],
  },
  {
    name: 'NativeSelect',
    group: 'Forms',
    summary: 'The platform’s own picker, restyled where it can be.',
    when: 'The escape hatch, not the default. Reach for it where the platform genuinely wins: a very long list on a phone, a form that must work without JavaScript, a page counting its last kilobyte.',
    anatomy: [
      {
        element: 'Wrapper',
        required: true,
        description:
          'A relative <div> around the pair, and the element className lands on. It is the only control in this group where className does not go to the field itself, because the chevron is pinned to this box: a width set anywhere else strands the arrow at the far edge of the row.',
      },
      {
        element: 'Control box',
        required: true,
        description:
          'The <select> on CONTROL_BASE, appearance-none so the platform’s own arrow is gone, with pe-9 of end padding so the longest option clears the drawn one. It fills the wrapper, so the wrapper’s width is the field’s width.',
      },
      {
        element: 'Chevron',
        required: true,
        description:
          'A pointer-events-none icon pinned to the wrapper’s end edge. It is ours, not the platform’s, so it does not flip or move when the picker opens.',
      },
      {
        element: 'Option list',
        description:
          'children, drawn by the operating system on open. <option> and <optgroup> are the only things in it, and neither takes these tokens.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Give it an explicit empty first option, or a defaultValue. A <select> nobody touches has its first option selected, so an untouched form submits the top of the list as though someone chose it.',
      },
      {
        kind: 'do',
        text: 'Group with <optgroup>: it is the one piece of structure the OS picker actually renders, and there is no styled equivalent to fall back on the way SelectLabel gives Select one.',
      },
      {
        kind: 'do',
        text: 'Set the width with className. It lands on the wrapper the chevron is pinned to and the select fills it, so the arrow travels with the edge of the field rather than staying where the row ends.',
      },
      {
        kind: 'dont',
        text: 'multiple and size do not survive the styling: appearance-none plus a chevron pinned to the middle of the wrapper turns a list box into a scrolling column with an arrow drawn across it. Use checkboxes, or a multiple Combobox.',
      },
      {
        kind: 'dont',
        text: 'Do not use the first option as the label. “Select a country” is announced as a choosable value and it is the value an untouched form submits — put the name in a Field and give that option value="" and disabled.',
      },
      {
        kind: 'dont',
        text: 'Do not send the control’s own ink or border through className: it dresses the wrapper, and the <select> inside keeps CONTROL_BASE whatever the box around it says.',
      },
    ],
    accessibility: [
      'Typeahead and the mobile wheel come free, from the browser.',
      'What it cannot do is look like the rest of the system once open — the option list is drawn by the operating system and carries none of these tokens.',
    ],
    keyboard: [
      { keys: ['Space', '↓'], does: 'Opens the platform picker.' },
      { keys: ['a–z'], does: 'Typeahead, from the browser’s own implementation.' },
    ],
    related: ['select', 'field'],
  },
  {
    name: 'Checkbox',
    group: 'Forms',
    summary: 'A choice that takes effect when the form is submitted.',
    when: 'A setting that applies immediately is a Switch.',
    anatomy: [
      {
        element: 'Box',
        required: true,
        description:
          'An 18px <button role="checkbox"> on --radius-tick. It fills with --accent for BOTH checked and indeterminate, so the fill says “not off” rather than “on”.',
      },
      {
        element: 'Tick',
        description: 'The check glyph, aria-hidden — Radix shows the indicator, the state is carried by the role.',
      },
      {
        element: 'Dash',
        description:
          'The minus that replaces the tick, chosen from the state the box is actually in — controlled or not, so defaultChecked="indeterminate" draws the dash it promised rather than a tick.',
      },
      {
        element: 'Label',
        description:
          'children, inside a <label> round the whole row, so the words are part of the click target. Leave them out and only the box is rendered, for a table row or a layout of your own; naming it is then the call site’s job.',
      },
      {
        element: 'Description',
        description:
          'description, a second line under the words. It is inside the click target and outside the name: announced after the state, through aria-describedby.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Pass the words as children. A Checkbox without them has no accessible name and an 18px box for a click target, so then it needs a <label> round it, a Field, or an aria-label.',
      },
      {
        kind: 'do',
        text: 'Hold an indeterminate box on controlled state. It is a report about OTHER rows, and clicking it hands you true — a “select all” header that keeps its own answer stops describing the list underneath it on the first click.',
      },
      {
        kind: 'do',
        text: 'Default the value on the server. An unticked box sends no entry at all in a form submission, so the field a reader deliberately cleared and a field that was never rendered arrive identically as undefined.',
      },
      {
        kind: 'dont',
        text: 'checked without onCheckedChange gives a box that never moves: Radix treats the prop as the source of truth, so the reader clicks a control that is neither broken nor working and gets no feedback either way.',
      },
      {
        kind: 'dont',
        text: 'There is no readOnly on a Radix checkbox. disabled is the only lock and it drops the box out of the tab order and out of the form, so a value that must be shown but not changed is better drawn as text.',
      },
      {
        kind: 'dont',
        text: 'Do not put the indeterminate state on a leaf. It means “some of the things under this one”, so a box with nothing under it that draws a dash is reporting a state its own value cannot hold.',
      },
    ],
    accessibility: [
      'Supports the indeterminate state, which is what a “select all” header needs when only some rows are selected.',
      'The name is the words alone. The description is announced after the state, so a list of boxes is not read out with its small print in front.',
      'invalid, or an error on the Field around it, sets aria-invalid and draws the edge in --danger. The colour is never the only sign as long as a message goes with it.',
    ],
    keyboard: [
      { keys: ['Space'], does: 'Toggles it.' },
    ],
    related: ['checkbox-group', 'switch', 'radio-group'],
  },
  {
    name: 'CheckboxGroup',
    group: 'Forms',
    summary: 'Several boxes that answer one question, held as one array.',
    when: 'More than one answer can be true. If only one can, it is a RadioGroup; if the list is long enough to need its own scroll, a ListBox with multiple.',
    anatomy: [
      {
        element: 'Group',
        required: true,
        description:
          'A <div role="group"> named by its label, or by the label of the Field around it.',
      },
      {
        element: 'Label and description',
        description:
          'The question, and a line under it. Both are announced once, on entering the group, rather than with every box.',
      },
      {
        element: 'Box',
        required: true,
        description:
          'A Checkbox with a value. It takes its state, its name and its disabled and invalid states from the group, so nothing but the value and the words is written on it.',
      },
      {
        element: 'Select-all row',
        description:
          'CheckboxGroupAll, given the values it stands for. It draws the dash when only some of them are ticked, holds no value of its own and submits nothing.',
      },
      {
        element: 'Error',
        description: 'error, under the boxes in --danger. It marks every box invalid as well.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Read the submission with getAll. A name is sent once per ticked box, and get returns only the first of them.',
      },
      {
        kind: 'do',
        text: 'Check a required group yourself, on submit, and pass error. required draws the asterisk and stops there: HTML has no “at least one of these”, and role="group" has nowhere to announce it.',
      },
      {
        kind: 'dont',
        text: 'Do not put a disabled option in the values of a select-all row. The row would then change an answer the reader is not allowed to change, and could never look complete without it.',
      },
      {
        kind: 'dont',
        text: 'Do not forget the value on a box. Without one it stands for nothing in the array, keeps its own state, and the group never hears about it.',
      },
    ],
    accessibility: [
      'Every box is its own tab stop, which is the pattern for check boxes. Arrow keys belong to a RadioGroup, where the answers exclude each other.',
      'The dash of the select-all row is worked out while rendering, so it is right in the server’s HTML before anything has hydrated.',
    ],
    keyboard: [
      { keys: ['Tab'], does: 'Moves to the next box.' },
      { keys: ['Space'], does: 'Toggles the focused box, or all of them on the select-all row.' },
    ],
    related: ['checkbox', 'list-box', 'fieldset'],
  },
  {
    name: 'RadioGroup',
    group: 'Forms',
    summary: 'A set of mutually exclusive choices.',
    anatomy: [
      {
        element: 'Group',
        required: true,
        description:
          'A <div role="radiogroup"> stacking its options. Being a div is why the label above it names the group by being pointed AT — aria-labelledby, not htmlFor — and why the words do not click through.',
      },
      {
        element: 'Row',
        required: true,
        description:
          'The <label> RadioGroupItem wraps around control and words. It is the click target — a bare 18px circle is below every pointer-target guideline — and it is the only source of the option’s accessible name.',
      },
      {
        element: 'Description',
        description:
          'description on an item: the price or the limit, on a second line. Inside the click target, announced after the name rather than as part of it.',
      },
      {
        element: 'Card',
        description:
          'variant="card" puts each row on a --raised box. The chosen one takes a 2px --ink edge and no fill, so it stays as readable as the ones it is compared with.',
      },
      {
        element: 'Circle',
        required: true,
        description: 'The 18px control itself, drawn at --control-edge and filling with --accent when chosen.',
      },
      {
        element: 'Dot',
        description: 'The 8px --accent-foreground dot in the filled circle, present only on the chosen option.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Name the group. Inside a Field its label does it, through aria-labelledby; standing alone it needs its own aria-label, and without either the group is announced as three unlabelled radios.',
      },
      {
        kind: 'do',
        text: 'Use orientation="horizontal" for two or three short options, and leave longer ones stacked: a column is read down one edge, a wrapped row has to be searched.',
      },
      {
        kind: 'do',
        text: 'Set defaultValue or value. Selection follows focus here, so a group that starts empty commits an answer the moment anybody arrows into it — including a reader who was only passing through on the way to the next field.',
      },
      {
        kind: 'do',
        text: 'Add an explicit “None” or “Any” option when the answer is genuinely optional: there is no way back to nothing once a radio is chosen, neither by clicking it again nor from the keyboard.',
      },
      {
        kind: 'dont',
        text: 'Do not hang an expensive effect on onValueChange. Every arrow press commits, so a group whose options fetch or navigate fires once per key on the way past the ones nobody wanted.',
      },
      {
        kind: 'dont',
        text: 'Do not reach past RadioGroupItem to the Radix primitive or hand-roll the row: selection-follows-focus is implemented in this item’s own focus handler, not upstream, so a hand-rolled one moves the outline and selects nothing.',
      },
      {
        kind: 'dont',
        text: 'Do not disable one option to mean “not available here”: the roving focus skips it entirely, so a keyboard reader never learns the option exists. Say why in the Field’s hint and leave the option out.',
      },
    ],
    accessibility: [
      'One tab stop for the whole group; the arrow keys move between options, per the ARIA radiogroup pattern.',
      'The label is inside the <label>, so the whole row is the click target.',
      'All four arrow keys work in both orientations, because a row that wraps has an up and a down.',
    ],
    keyboard: [
      { keys: ['Tab'], does: 'Moves into the group, and out of it — the whole group is one stop.' },
      { keys: ['↑', '↓', '←', '→'], does: 'Moves between options AND selects as it goes.' },
    ],
    related: ['checkbox', 'select', 'list-box'],
  },
  {
    name: 'ListBox',
    group: 'Forms',
    summary: 'A list of options that stays on the page, for choosing one or several.',
    when: 'The choosing is the job of the panel, so the options should all be in view. Use Select where space matters more than the choices, RadioGroup for four or five, and Combobox when the reader already knows the name of what they want.',
    anatomy: [
      {
        element: 'List',
        required: true,
        description:
          'A role="listbox" on --raised with a --control-edge border. It has no height of its own: give it one with className and it scrolls.',
      },
      {
        element: 'Section',
        description: 'ListBoxSection: a role="group" named by its eyebrow. The arrow keys walk straight through it.',
      },
      {
        element: 'Option',
        required: true,
        description:
          'ListBoxItem, the whole row being the target. Its children and its description are read out together as its name, so keep the description to a clause; icon is decorative.',
      },
      {
        element: 'Mark',
        description:
          'A bare tick for a single choice, a box for several, so the list says how many answers it takes before anyone has given one.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Pass textValue when the visible name does not begin with the word a reader would type, such as an option that starts with a code or a symbol.',
      },
      {
        kind: 'do',
        text: 'Put it in a Field for a visible label, a hint and an error. The label prop is still required: it names the list wherever there is no Field.',
      },
      {
        kind: 'dont',
        text: 'Do not put a button, a link or a switch inside an option. The option itself takes focus, so nothing within it can be reached by keyboard; rows with actions are a Table.',
      },
      {
        kind: 'dont',
        text: 'Do not use it for actions. An option is an answer that stays chosen; a list of things to do is a DropdownMenu.',
      },
      {
        kind: 'dont',
        text: 'Do not count on a single list to be cleared. Pressing the chosen option again leaves it chosen, as a radio does, so add a “None” where none is a real answer.',
      },
    ],
    accessibility: [
      'One tab stop. It enters on the chosen option, or on the first enabled one.',
      'Moving does not choose, unlike a RadioGroup: a long list is read by walking down it.',
      'Focus is real focus on the option rather than aria-activedescendant, so it scrolls into view and a touch screen reader follows it.',
      'A disabled option is skipped by the arrows and by typing, so say elsewhere why it is not on offer.',
    ],
    keyboard: [
      { keys: ['↑', '↓'], does: 'Moves between options, and stops at the ends.' },
      { keys: ['Home', 'End'], does: 'Jumps to the first or last option.' },
      { keys: ['Enter', 'Space'], does: 'Chooses the focused option, or toggles it in a multiple list.' },
      { keys: ['A–Z'], does: 'Jumps to the option that starts with what is typed; the same letter again moves to the next match.' },
      { keys: ['Ctrl', 'A'], does: 'In a multiple list, chooses every enabled option, or clears them if all are chosen.' },
    ],
    related: ['select', 'combobox', 'checkbox-group'],
  },
  {
    name: 'Fieldset',
    group: 'Forms',
    summary: 'Several fields that answer one question, named and switched off together.',
    when: 'Fields of different kinds belong together, like the lines of an address. A set of boxes is a CheckboxGroup and a set of radios is a RadioGroup; both already name themselves.',
    anatomy: [
      {
        element: 'Fieldset',
        required: true,
        description:
          'A real <fieldset>, without the browser’s border and without its min-content width, which lets one long select push a form wider than its column.',
      },
      {
        element: 'Legend',
        required: true,
        description:
          'legend, in a real <legend>. That pair is the only one announced on ENTERING the group, whichever field the reader enters by.',
      },
      {
        element: 'Description',
        description: 'A line under the legend, for what every field below has in common.',
      },
      {
        element: 'Error',
        description:
          'error, under the fields, for what is wrong with them taken together. It is announced with the group and marks no single field.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Turn a section off with disabled here rather than on each field. The browser switches off every control inside, and leaves all of their values out of the submission.',
      },
      {
        kind: 'dont',
        text: 'Do not use disabled to hide fields that do not apply yet. A reader meets a block of dimmed fields with no reason given; leave them out until they do.',
      },
      {
        kind: 'dont',
        text: 'Do not wrap a whole form in one. The legend is read out on entering, so a group that is the entire page adds a line and separates nothing.',
      },
    ],
    accessibility: [
      'The name comes from the legend and the description and error from aria-describedby, so all three are announced once, on entering the group.',
      'disabled reaches Slider and ListBox through context, because neither has a native control for the browser to switch off.',
    ],
    related: ['field', 'checkbox-group', 'radio-group'],
  },
  {
    name: 'Switch',
    group: 'Forms',
    summary: 'A setting that takes effect immediately.',
    when: 'Inside a form with a Save button, a switch is a lie about when the change happened. Use a Checkbox.',
    anatomy: [
      {
        element: 'Track',
        required: true,
        description:
          'A <button role="switch"> on a pill radius, 36×20, 44×24 or 52×28 by size, filled --control-edge when off and --accent when on. Filled rather than outlined, so it still reads as a control on a white page.',
      },
      {
        element: 'Thumb',
        required: true,
        description:
          'A white capsule, wider than it is tall, with the short shadow every moving part has. It stretches by 4px while pressed and settles as it lands; motion-reduce drops that entirely.',
      },
      {
        element: 'Icon',
        description:
          'onIcon and offIcon, on the thumb. Decorative and aria-hidden: they repeat the state for the eye, they do not carry it.',
      },
      {
        element: 'Label',
        description:
          'children, inside a <label> round the whole row, with description on a second line. Without children only the track is rendered; its root is a <button>, which a <label for> does bind to, so a Field’s label really does click through to it.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Handle the failure at the control. The flip has already claimed the change happened, so an onCheckedChange whose request fails must put the thumb back and say why, or the page is showing a setting the server does not have.',
      },
      {
        kind: 'do',
        text: 'Name it for the state, not the action: the accessible name is read together with “on” or “off”, so “Email notifications, on” is a sentence and “Turn on email notifications, on” is two contradictory ones.',
      },
      {
        kind: 'do',
        text: 'Keep the flip instant to the eye even when the write is not — an optimistic thumb with a quiet undo beats a spinner on a control whose whole claim is that it already took effect.',
      },
      {
        kind: 'dont',
        text: 'A switch has two states and no third. “Inherit from the workspace” cannot be a switch, because the only way to draw it is unchecked, which announces “off” — that is a RadioGroup or a Select.',
      },
      {
        kind: 'dont',
        text: 'There is no readOnly: disabled is the only lock, and it takes the control out of the tab order, so a keyboard reader tabbing the form passes the setting without ever hearing its value.',
      },
      {
        kind: 'dont',
        text: 'Do not add transition-all from a call site. It replaces transition-[translate,width] wholesale, which puts the track’s colour on the thumb’s longer duration and turns a flip into a fade.',
      },
    ],
    keyboard: [
      { keys: ['Space', 'Enter'], does: 'Toggles it, and the change applies immediately.' },
    ],
    related: ['checkbox', 'field'],
  },
  {
    name: 'Autocomplete',
    group: 'Forms',
    summary: 'A field that finds its answer in a list as it is typed.',
    when: 'A long list the reader already knows a word of: an occupation, an airport, a street. The field itself is the filter. Use Combobox for several values, or where the choice should look like a button until it is opened.',
    anatomy: [
      {
        element: 'Field',
        required: true,
        description:
          'An <input role="combobox"> with the look of Input. The focus never leaves it; the highlighted row is named by aria-activedescendant, so the text stays editable while the arrows move.',
      },
      {
        element: 'Clear',
        description: 'Drawn by clearable while there is text. An emptied field then means no choice.',
      },
      {
        element: 'List',
        description:
          'A listbox as wide as the field, open from the focus or from the first key when openOnFocus is off. Neighbours with the same group share a heading.',
      },
      {
        element: 'Row',
        description:
          'The label and its description, or whatever renderOption draws. A row drawn by hand is still announced by its label.',
      },
      {
        element: 'Footer',
        description: 'A line under the list that does not scroll with it: how many more there are, or where to look instead.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Expect the choice, not the text. Words that were typed and not chosen go back to the last choice when the field is left, so onValueChange only ever gives a value from options.',
      },
      {
        kind: 'do',
        text: 'Search a server from onInputValueChange, hand the matches over as options and set shouldFilter={false}. The chosen option may leave the list; its label stays in the field.',
      },
      {
        kind: 'do',
        text: 'Cap a long list and say so in footer: “340 more, keep typing”. Nothing here virtualises, so every option is a row in the page.',
      },
      {
        kind: 'dont',
        text: 'Do not take a new value through it. It has no way to answer with something that is not in the list; use an Input for free text.',
      },
    ],
    keyboard: [
      { keys: ['↓', '↑'], does: 'Opens the list, then moves the highlight and wraps at either end.' },
      { keys: ['Enter'], does: 'Chooses the highlighted row. While the list is open it never submits the form.' },
      { keys: ['Escape'], does: 'Closes the list and puts the last choice back in the field.' },
      { keys: ['Tab'], does: 'Leaves the field, which puts the last choice back.' },
    ],
    related: ['combobox', 'select', 'search-field'],
  },
  {
    name: 'Combobox',
    group: 'Forms',
    summary: 'A select you can type into.',
    when: 'Past roughly a dozen options. Below that a native Select is better: the platform picker on a phone, typeahead for free, no JavaScript.',
    anatomy: [
      {
        element: 'Trigger',
        required: true,
        description:
          'A <button role="combobox"> named by the label and its own summary together, carrying aria-expanded. Its text truncates rather than wrapping, so the field keeps its height whatever is chosen.',
      },
      {
        element: 'Summary',
        description:
          'The trigger’s text: the placeholder, or up to two chosen labels joined by commas, then “n selected”. Counting past two is what stops a multiple picker reflowing the form on every choice. summaryLabel words the count.',
      },
      {
        element: 'Chips',
        description:
          'display="chips" on a multiple one: each choice as a Tag with its own remove button, wrapping onto as many lines as it needs. The rest of the box still opens the panel.',
      },
      {
        element: 'Clear',
        description:
          'A button beside the chevron while something is chosen: on for multiple, and for one value when clearable is set. It is a sibling of the trigger and not inside it, because a button in a button is markup a browser takes apart.',
      },
      {
        element: 'Filter field',
        description:
          'cmdk’s input inside the panel. It is named through the Command wrapper as “label: searchPlaceholder”, because aria-labelledby beats aria-label and naming the input directly did nothing.',
      },
      {
        element: 'Option row',
        description:
          'A tick for single, a fillable box for multiple, then the label and its description. Neighbours with the same group share a heading. emptyMessage takes the list’s place when the filter matches nothing.',
      },
      {
        element: 'Loading line',
        description:
          'loading, a Spinner and loadingMessage above the list. Options already there stay, so a slow search does not blank the panel between keystrokes.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Spell “nothing chosen” as an empty string when the value is controlled. value={undefined} is precisely how this component decides it is UNCONTROLLED, so clearing that way hands it back its own state and it stops following the parent.',
      },
      {
        kind: 'do',
        text: 'Put readable text in label and anything else worth matching in keywords: cmdk scores against the option’s value too, so a list keyed by UUID is being ranked on a string no reader will ever type.',
      },
      {
        kind: 'do',
        text: 'Say what WOULD match in emptyMessage. The default tells a reader the filter ran and nothing about which of the four hundred options they should have typed instead.',
      },
      {
        kind: 'dont',
        text: 'Do not leave a choice that has to be checked as a count. Past two the trigger announces “Tags, 3 selected”, and WHICH three is only in the panel; display="chips" prints them all.',
      },
      {
        kind: 'do',
        text: 'Pass name when the choice goes with a form. Each value is submitted as its own entry, and nothing chosen submits nothing.',
      },
      {
        kind: 'dont',
        text: 'Do not hand it thousands of options. Nothing here virtualises, so the list length is a DOM cost. Search on the server instead: onSearchChange to ask, options for the matches, shouldFilter={false} and loading.',
      },
      {
        kind: 'dont',
        text: 'A disabled option is not a hidden one — it still renders and still matches the filter, so a reader can type its exact name, watch it come up, and be unable to pick it with no reason offered.',
      },
    ],
    accessibility: [
      'The highlight moves through aria-activedescendant while focus stays in the input — the ARIA combobox pattern. Hand-rolled comboboxes move focus into the list, and the typed text stops being editable.',
      'label is required, and it is announced with the summary rather than instead of it: the trigger reads “Tags, 3 selected”. Inside a Field the FIELD’s label supplies the name half and the label prop is neither rendered nor announced on the trigger — it still names the clear control, as “Clear Tags”, so it has to stay truthful even where the trigger no longer says it.',
      'A chosen option carries aria-checked. aria-selected is the highlighted row, which is a different thing.',
      'Removing a chip or clearing the field moves focus to the trigger, because the button that had it is gone.',
    ],
    keyboard: [
      { keys: ['Enter', 'Space', '↓'], does: 'Opens the list.' },
      { keys: ['↑', '↓'], does: 'Moves the highlight while focus stays in the filter.' },
      { keys: ['Enter'], does: 'Chooses the highlighted option; choosing the current one clears it.' },
      { keys: ['Escape'], does: 'Closes without choosing.' },
    ],
    related: ['select', 'command'],
  },
  {
    name: 'DatePicker',
    group: 'Forms',
    summary: 'A date — or a span of them — chosen from a calendar.',
    when: 'The reader is choosing a date, and the days of the week or the days around it matter. Add editable where they may already know it: the trigger becomes a DateField, whose parts are in the reader’s own order, so typing needs no format to be agreed. A date that is only ever known — a birthday, a card’s expiry — is a DateField alone.',
    anatomy: [
      {
        element: 'Trigger',
        required: true,
        description:
          'A <button> printing format(value) or the placeholder, with a calendar glyph pinned at the end. It is named by the label and the printed date together, so the format is heard as well as seen.',
      },
      {
        element: 'Typed parts',
        description:
          'With editable, a DateField in place of the trigger — two of them in one box for a range — and the calendar behind a button at the end of it.',
      },
      {
        element: 'Clear button',
        description:
          'With clearable, an icon button beside the glyph, there only while the control holds something. It hands focus back to the control it emptied.',
      },
      {
        element: 'Panel',
        description:
          'A Popover holding the rail and the grid — side by side from sm up, stacked below it. It scrolls inside itself on a screen too short to hold both.',
      },
      {
        element: 'Preset rail',
        description:
          'A role="group" of plain buttons, present only when presets is set: on by default for DateRangePicker, off by default for DatePicker. A shortcut that lands on a disabledDates day is drawn unavailable and refuses the click, and the one that matches the current value is marked aria-pressed.',
      },
      {
        element: 'Calendar grid',
        description:
          'The shared Calendar, autoFocus on open so the keyboard lands in the month rather than back at the trigger. It opens on the chosen date, or on defaultMonth while there is none. The range picker shows two months at once, from months, and one under sm.',
      },
      {
        element: 'Half-range text',
        description:
          'The range trigger prints “from – …” while only one end is chosen, so a half-answered range says so on the closed control instead of looking finished.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Put the restriction in disabledDates rather than in your own handler. The rail asks it too, so a shortcut on a blocked day is disabled instead of committing a date the grid beside it refuses — a range preset is tested at its ENDS, so one straddling a blocked day is still offered, exactly as the grid still allows it.',
      },
      {
        kind: 'do',
        text: 'Say null when you hold the value and it is empty. undefined still clears a picker that held a date a moment ago, but one that has only ever been given undefined keeps its own value, and a caller who refuses a change will not see it refused.',
      },
      {
        kind: 'do',
        text: 'Validate a range before you use it: half a range is a legal state here — from set, to undefined — so a submit handler that reads value.to without checking gets undefined from a reader who simply closed the panel early.',
      },
      {
        kind: 'dont',
        text: 'A Field’s required does not reach the closed trigger. It is a plain <button>, a role with nowhere to put aria-required, so the asterisk above is the whole of the marking. With editable every part announces it.',
      },
      {
        kind: 'dont',
        text: 'Do not leave a birth date on the defaults. The panel opens on the current month, decades from every answer: pass editable so it can be typed, max so the future is out, and a defaultMonth near the likely year.',
      },
      {
        kind: 'dont',
        text: 'Do not disable it to show a fixed date. disabled takes the trigger out of the tab order and blocks its pointer events, and the trigger is the only place the chosen date is printed at all.',
      },
    ],
    accessibility: [
      'The trigger prints the date in the visitor’s own locale, not a fixed dd/mm/yyyy, and announces it as part of its own name — so format reaches a screen reader too.',
      'DateRangePicker keeps the panel open until both ends are chosen — a range is not a value until it has a second date.',
      'The shortcut rail is plain buttons, not a menu: they set the same value the grid beside them sets, so they belong to one control and Tab in the same pass.',
      'Presets are computed on click, so “today” means today even on a tab left open overnight.',
      'A typed date outside min, max or disabledDates is reported and marked aria-invalid on every part, rather than being moved to a day the reader did not type.',
    ],
    keyboard: [
      { keys: ['Enter', 'Space'], does: 'Opens the calendar.' },
      { keys: ['Escape'], does: 'Closes it without choosing.' },
      { keys: ['Alt ↓'], does: 'Opens the calendar from inside a typed date, with editable.' },
    ],
    related: ['date-field', 'calendar', 'field'],
  },
  {
    name: 'DateField',
    group: 'Forms',
    summary: 'A date, typed part by part.',
    when: 'The reader already knows the date: a birthday, an expiry, the date on a letter. Choosing one is a question about a calendar — which Friday, how far off — and that is DatePicker, or DatePicker with editable when it could be either.',
    anatomy: [
      {
        element: 'Box',
        required: true,
        description:
          'The same ground, edge and height as every other text control. A press anywhere on it lands in the first part still empty.',
      },
      {
        element: 'Parts',
        required: true,
        description:
          'Day, month and year, each an <input role="spinbutton">, in the order the locale writes them. Real inputs, so a phone brings up its number pad.',
      },
      {
        element: 'Separators',
        required: true,
        description: 'The locale’s own, out of Intl.DateTimeFormat, and hidden from a screen reader.',
      },
      {
        element: 'Prefix and suffix',
        description: 'Optional slots at either end of the box, for an icon or a unit.',
      },
      {
        element: 'Hidden input',
        description: 'Present with name: the date as yyyy-mm-dd, empty until all three parts are filled.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Put it straight inside a Field. The label names the group and clicking it starts the date; the hint, the error and required reach the parts.',
      },
      {
        kind: 'do',
        text: 'Pass locale on a server-rendered page that knows the language. A server cannot ask the browser, so the first paint is en-US without it, and the order of the parts may change under the reader.',
      },
      {
        kind: 'do',
        text: 'Say what the limits are in the hint. min and max mark a date invalid and never explain, so “must be 18 or over” is yours to write.',
      },
      {
        kind: 'dont',
        text: 'Do not treat undefined from onValueChange as a cleared field. It also means a date being edited: the reader has emptied the month and is about to type another.',
      },
      {
        kind: 'dont',
        text: 'Do not write the format into the label or a hint. “dd/mm/yyyy” is already in the box as placeholders, in the reader’s language and order, and yours will disagree with it for half of them.',
      },
    ],
    accessibility: [
      'Each part is a spin button named in the reader’s language by Intl.DisplayNames, inside a group named by the label.',
      'A date out of range is marked aria-invalid on every part and reported as typed. Moving it into range would store a day nobody entered.',
      'The 31st survives while the month passes through February, and settles on the last day only when the field is left.',
      'The whole box takes the press, 44px tall under a finger.',
    ],
    keyboard: [
      { keys: ['0–9'], does: 'Fills the part, and moves to the next when it can hold no more.' },
      { keys: ['↑', '↓'], does: 'Steps the part. An empty one starts from today.' },
      { keys: ['Page Up', 'Page Down'], does: 'Steps by a week, two months or five years.' },
      { keys: ['←', '→'], does: 'Moves between parts.' },
      { keys: ['Home', 'End'], does: 'Goes to the first or last day or month.' },
      { keys: ['Backspace'], does: 'Empties the part; on an empty one, goes back a part.' },
    ],
    related: ['date-picker', 'time-field', 'field'],
  },
  {
    name: 'TimeField',
    group: 'Forms',
    summary: 'A time of day, typed part by part.',
    when: 'Any minute is a legal answer: an alarm, a departure, a log entry. When only some times exist — half-hour appointments, opening slots — that is a list, and a Select never offers 10:17.',
    anatomy: [
      {
        element: 'Parts',
        required: true,
        description:
          'Hour, minute and, from granularity, second — the same spin buttons DateField is made of, sharing one engine with it.',
      },
      {
        element: 'Day period',
        description:
          'AM and PM in the locale’s words and on the locale’s side, there only where the locale — or hourCycle — uses a twelve-hour clock.',
      },
      {
        element: 'Prefix and suffix',
        description: 'Optional slots at either end of the box. The end is where a time zone goes.',
      },
      {
        element: 'Hidden input',
        description: 'Present with name: the same twenty-four-hour string onValueChange reports.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Store the string as it comes. It is HH:mm on the twenty-four-hour clock whatever the reader sees, sorts as text, and is what a time column and <input type="time"> both use.',
      },
      {
        kind: 'do',
        text: 'Name the time zone beside it when the time is anyone else’s. The field has none, on purpose, and “9:30” in a meeting invitation is two different times.',
      },
      {
        kind: 'dont',
        text: 'Do not set hourCycle to match a mock-up. The reader’s locale already chose, and a clock they do not use is one they convert in their head. Set it where the convention belongs to the subject: a timetable, a log.',
      },
      {
        kind: 'dont',
        text: 'Do not ask for seconds because the column has them. Every extra part is another stop for every reader.',
      },
    ],
    accessibility: [
      'Each part is a spin button named in the reader’s language, and the day period announces its word rather than a number.',
      'A and P set the day period in every language, since not every keyboard can type the locale’s own word for it.',
      'A max before min is a span across midnight, so a night shift from 22:00 to 06:00 accepts 23:30 and marks noon invalid.',
    ],
    keyboard: [
      { keys: ['0–9'], does: 'Fills the part, and moves to the next when it can hold no more.' },
      { keys: ['A', 'P'], does: 'Sets the day period.' },
      { keys: ['↑', '↓'], does: 'Steps the part, round the clock.' },
      { keys: ['Page Up', 'Page Down'], does: 'Steps by two hours or a quarter of an hour.' },
      { keys: ['←', '→'], does: 'Moves between parts.' },
      { keys: ['Backspace'], does: 'Empties the part; on an empty one, goes back a part.' },
    ],
    related: ['date-field', 'select', 'field'],
  },
  {
    name: 'ColorPicker',
    group: 'Forms',
    summary: 'A colour, chosen or typed.',
    when: 'A person is choosing the colour. A colour that is merely being SHOWN is a swatch, and a set of fixed brand colours is a RadioGroup — a picker offers sixteen million answers to a question with six.',
    anatomy: [
      {
        element: 'Trigger',
        required: true,
        description:
          'The closed control: a swatch, then the value as text, in the same box as Input and Select. Named by its label AND by its own value, so a reader hears “Brand colour, #a78bfa” rather than either half.',
      },
      {
        element: 'Swatch',
        description:
          'The colour over a checkerboard, so a half-transparent value reads as transparent rather than as a paler colour.',
      },
      {
        element: 'Notation strip',
        description:
          'Hex, OKLCH and Display P3, as a single-value ToggleGroup. It changes what onValueChange emits, not what the colour is — and hex and P3 are bounded, so switching to one of them fits the colour to that gamut on the way out.',
      },
      {
        element: 'Field',
        required: true,
        description:
          'The plane: chroma across, lightness up. Each ROW is normalised to the most chroma that exists at that lightness and hue, so the whole surface is reachable instead of a lens of colour inside bands of clipped duplicates. Underneath it are two real sliders rather than key handlers on a canvas, which is what gives it arrows, Home, End and an announced position.',
      },
      {
        element: 'Hue track',
        description:
          'A ramp taken at the lightness and chroma already chosen, not a generic rainbow — so the strip shows the hues of THIS colour rather than of some other one.',
      },
      {
        element: 'Opacity track',
        description: 'Transparent to the current colour, over the same checkerboard as the swatch.',
      },
      {
        element: 'CSS box',
        description:
          'The value as text. Accepts hex, rgb(), hsl(), oklch() and color(display-p3 …) in both syntaxes, and paints itself invalid on anything else.',
      },
      {
        element: 'Presets',
        description:
          'swatches, as a wrapping row of buttons under the CSS box. The one that matches the current colour is ringed rather than ticked, since no tick reads on every colour.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Wrap it in a Field. The trigger is a button, which a label binds to and clicks through — one of the few composites where that works without help.',
      },
      {
        kind: 'do',
        text: 'Pass the notation you want back. The panel emits in whatever notation the value arrived in until somebody changes it in the strip, so a defaultValue of "#a78bfa" keeps a consumer in hex.',
      },
      {
        kind: 'do',
        text: 'Reach for this over <input type="color"> when the colours are being TUNED. The native picker works in HSV, where a row of constant lightness visibly darkens as it saturates — so a reader building a palette is fighting the instrument. OKLCH is the space where two colours at the same height genuinely match.',
      },
      {
        kind: 'dont',
        text: 'Do not pass a named colour. Hex, rgb(), hsl(), oklch() and color(display-p3 …) parse; "rebeccapurple" does not, and the box will show it as invalid. Resolving names needs a table of every CSS keyword or a live DOM, and a picker that takes some names and not others is worse than one that takes none.',
      },
      {
        kind: 'dont',
        text: 'Give a swatch a label as well as a value. A bare string is announced as its own CSS, and “hash nine a three b” does not tell a reader which of six brand colours it is.',
      },
      {
        kind: 'dont',
        text: 'Do not read the emitted string as a fixed notation. It is whatever the strip is set to, so a consumer that slices a "#" off the front breaks the first time a reader picks OKLCH.',
      },
      {
        kind: 'dont',
        text: 'Do not use it to pick text or background colour and call the result accessible. Nothing here measures contrast; a picker that lets a reader choose #eeeeee for body copy is doing exactly what it was asked.',
      },
    ],
    accessibility: [
      'label is required. The trigger shows a value, and a value is not a name.',
      'The plane is a group of two real sliders — Chroma and Lightness — each announced with a percentage, so the 2D surface is operable and reported rather than merely clickable.',
      'The focus ring is drawn on the plane, because the sliders that take the focus are visually hidden and the browser’s own ring is clipped away with them.',
      'Alpha is doubled by a checkerboard everywhere it is shown, so transparency is not carried by lightness alone.',
    ],
    keyboard: [
      { keys: ['Enter', 'Space'], does: 'Opens the panel.' },
      { keys: ['←', '→'], does: 'Moves the focused axis or track by one step.' },
      { keys: ['Home', 'End'], does: 'Jumps that axis or track to its ends.' },
      { keys: ['Escape'], does: 'Closes the panel; focus returns to the trigger.' },
    ],
    related: ['field', 'input', 'popover'],
  },
  {
    name: 'Slider',
    group: 'Forms',
    summary: 'A value chosen along a range.',
    anatomy: [
      {
        element: 'Track',
        required: true,
        description: 'A 6px bar in --control-fill-hover, the same height at rest and under the pointer.',
      },
      {
        element: 'Range',
        description: 'The --accent fill from the minimum to the thumb, or between the two thumbs of a range.',
      },
      {
        element: 'Thumb',
        description:
          'One per entry in the value array — so the number of thumbs comes from the value, not from a prop, and a slider given neither value nor defaultValue falls back to the primitive’s own default of one thumb at the minimum. Each is a capsule 28 by 20 with an invisible 44px hit area from a before pseudo-element.',
      },
      {
        element: 'Marks',
        description:
          'marks: a dot on the track at each value, and a label under it where one is given. They sit where the thumb would stand, which near the ends is not quite the percentage. Pressing a label moves the thumb there.',
      },
      {
        element: 'Value readout',
        description:
          'Only with showValue: a mono row above the track, the names on the start edge and the formatted values on the end, each joined by an en dash and in the thumbs’ own order — so a two-ended range reads “Minimum – Maximum” over “10 – 90”.',
      },
      {
        element: 'Editable readout',
        description:
          'What editable turns those figures into: one box per thumb, showing format’s output at rest and the bare number while it has focus, so a reader still sees “$1,200” and a typist is never asked to type a currency symbol back. Each is named separately from its thumb — two controls announcing “Quality” is one control announced twice.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Pass defaultValue or value whenever there is more than one end to it. The thumb count comes from that array, so a price filter left to the default is a single thumb sitting at the minimum.',
      },
      {
        kind: 'do',
        text: 'Pass an array of two names for a two-thumb range: every thumb after the first falls back to names[0], so both ends of a price filter otherwise announce themselves as “Minimum”.',
      },
      {
        kind: 'do',
        text: 'Turn on editable when the exact number matters. A slider on its own cannot be typed into, and someone who needs 37 rather than roughly 40 is dragging a 20px thumb across a hundred steps to get it — the box in the readout is the way out, and it replaces the second Input this used to ask for.',
      },
      {
        kind: 'dont',
        text: 'Do not expect marks to snap. The thumb still stops at every step, so if only the marked values are allowed, make step the distance between them.',
      },
      {
        kind: 'dont',
        text: 'Do not stand a slider up to save width. orientation="vertical" is for a level that is read by its height, and it needs a parent with a height, or it stays at its 10rem minimum.',
      },
      {
        kind: 'dont',
        text: 'format becomes each thumb’s aria-valuetext, which REPLACES the number rather than decorating it — so a formatter that rounds hard or drops the unit is what a screen reader gets instead of the value.',
      },
      {
        kind: 'dont',
        text: 'editable typing is bounded by the NEIGHBOURING thumb as well as by min and max, and it has to be: 90 typed into the lower end of a range sitting at 70 would otherwise cross the two thumbs over. So a number can be accepted and then land somewhere else, and the box shows where it landed.',
      },
      {
        kind: 'dont',
        text: 'Do not disable a slider to make it read-only: the whole control dims and stops taking the pointer, and Radix drops the thumb out of the tab order, so the value becomes unreachable rather than uneditable.',
      },
      {
        kind: 'dont',
        text: 'Do not pass two names to a one-thumb slider: the heading prints one name per THUMB, so the second is drawn nowhere and announced nowhere.',
      },
      {
        kind: 'dont',
        text: 'A Field’s label above it does not name it and does not click through: the role is on the THUMB and the root is a <span>, so the label prop here is the only name a reader hears. The hint and the error do reach the thumb.',
      },
    ],
    accessibility: [
      'label is required. A thumb that announces "42" and nothing else leaves a screen reader user with a number and no idea what it measures.',
      'A 44px hit area sits invisibly around the thumb.',
      'format is announced as aria-valuetext, so a thumb showing “$1,200” says that rather than 1200.',
      'Arrows step, Page keys jump, Home and End reach the ends.',
    ],
    keyboard: [
      { keys: ['←', '→', '↑', '↓'], does: 'Moves by one step.' },
      { keys: ['Page Up', 'Page Down'], does: 'Moves by a larger step.' },
      { keys: ['Home', 'End'], does: 'Jumps to the minimum or maximum.' },
    ],
    related: ['progress'],
  },
  {
    name: 'ToggleGroup',
    group: 'Forms',
    summary: 'A segmented control: several options, one strip.',
    when: 'It changes a VALUE. Something that switches panels is Tabs.',
    anatomy: [
      {
        element: 'Strip',
        required: true,
        description:
          'With one value, the filled track holding the segments; with several, no box at all, only the joined segments. w-fit as well as inline-flex — without it a flex or grid parent stretches the strip to the widest sibling and leaves dead space after the last segment.',
      },
      {
        element: 'Travelling pill',
        description:
          'The --action block behind the selection, on single-value groups only and only once it has measured a selected segment. It moves rather than cross-fading, so the eye follows one thing.',
      },
      {
        element: 'Segment',
        required: true,
        description:
          'A button, sized by the group so the whole strip is 36, 44 or 48px. In a single group it changes ink only and lets the pill behind it do the filling; in a multiple group it has a ground of its own and fills itself when pressed.',
      },
      {
        element: 'Segment content',
        description:
          'children, in a gap-2 row. iconOnly makes the segment square for a glyph with no words, and then aria-label is its only name.',
      },
    ],
    practices: [
      {
        kind: 'do',
        text: 'Give a single-value group a defaultValue or a value. The pill appears only after it has measured a selected segment, so a group that starts empty is a bare strip with nothing marked in it.',
      },
      {
        kind: 'do',
        text: 'Name the strip. Inside a Field its label does it, through aria-labelledby — the root is a div, so there is nothing for htmlFor to bind to — and standing alone it needs its own aria-label, which with type="single" is what a radiogroup is announced by.',
      },
      {
        kind: 'do',
        text: 'Give an icon-only segment its own aria-label: nothing supplies a name for you, so a strip of three glyphs announces three unnamed buttons.',
      },
      {
        kind: 'dont',
        text: 'type="single" has radio semantics but not radio behaviour: pressing the selected segment deselects it and commits an empty string, so a view switcher built on it can be switched off into no view at all.',
      },
      {
        kind: 'dont',
        text: 'Do not mix sizes in one row of controls. The strip is 36, 44 or 48px over all, the steps a Button and an Input use, so size="sm" beside an md button is eight pixels short of it.',
      },
      {
        kind: 'dont',
        text: 'Do not put six options in it. The strip neither wraps nor scrolls, so past about five segments it simply runs out past its container, and that is a Select or a Combobox anyway.',
      },
      {
        kind: 'dont',
        text: 'A Field’s required marks a single-value strip and leaves a multiple-value one unmarked: that one is a role="toolbar", which takes no aria-required at all, so on type="multiple" the asterisk is the whole of the marking.',
      },
    ],
    accessibility: [
      'type="single" gets radio semantics; type="multiple" gets independent toggles. Choosing wrong tells a screen reader that picking one option unpicks the others.',
    ],
    keyboard: [
      { keys: ['Tab'], does: 'Moves into the strip — one stop for the group.' },
      { keys: ['←', '→'], does: 'Moves between segments. On an orientation="vertical" strip it is ↑ and ↓.' },
      { keys: ['Enter', 'Space'], does: 'Toggles the focused segment.' },
    ],
    related: ['tabs', 'radio-group', 'toggle-button'],
  },
]
