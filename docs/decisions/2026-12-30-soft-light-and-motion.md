# Folio's default look is Soft Light, with one set of motion rules

Date: 2026-12-30

## Problem

Henry called the overall UI ugly and asked for directions drawn from HeroUI and
other well-designed sites. After choosing one he said its details were still
poor, that the animation did not work, that the pages could use more icons, and
that the package should work directly in his AGENTIC101 app.

Three faults were measurable:

- The White Reset separated everything with the same thin line, so a field, a
  card and a menu all had the same weight.
- Movement had three durations and one curve, used for everything from a press
  to a sheet. Panels closed as slowly as they opened.
- The switch never slid. Tailwind 4 writes `translate-x-*` to the `translate`
  property, and the component transitioned `transform`.

## Options

1. **A, Soft Light**: a pale grey ground, white rounded surfaces, soft shadows,
   one accent an app can replace.
2. **B, Night**: dark first, with glowing edges.
3. **C, Poster**: large type and flat blocks of colour.

Henry chose A from a clickable prototype of the three.

## Decision

- Soft Light is the default. The White Reset stays as the `reset` theme.
- Three shadows carry height: resting, raised by a hover, and floating.
- A field is known by its white fill and a fine line, not by a 3:1 outline. Its label, its text and
  its focus ring meet contrast; the fill alone does not. The `reset` theme
  still draws the outline.
- Status words use `--danger-ink`, separate from the fill, so a host with a
  light red still gets readable text.
- Icons lead navigation, section headings and examples, in one colour. The
  multicolour icon tiles from an earlier round were turned down.

## Motion

| Moment | Token | Value |
| --- | --- | --- |
| Press | `--press` | 90ms, scale .97 |
| Colour, hover | `--fast` | 150ms |
| Leave | `--exit` | 140ms, accelerating |
| Arrive | `--mid` | 260ms, decelerating |
| Travel (sheet) | `--slow` | 420ms |
| Slide and settle | `--settle` | 500ms, spring |

HeroUI's published styles were the yardstick: menus enter in 150ms and leave in
100ms, dialogs enter in 250ms, buttons take 250ms to press. Folio presses faster
and releases slower, because the press answers a finger and the release does not.
Reduced motion removes the movement and keeps the state change.

A test reads every component for a hand-written transition that leaves out the
property the element moves by.

## Glass

Henry then pointed out that the 3D picture had glass in it and the interface had
none. Glass now belongs to what floats or is operated, never to what is read:

- Menus, popovers, dialogs, sheets and the masthead let 10 to 20% of the page
  through a blur, with a lit top edge. Buttons, switches and slider thumbs carry
  the same highlight. Cards, tables and body text stay solid.
- It is a handful of depth tokens (`--panel-bg`, `--panel-filter`,
  `--panel-lift`, `--control-sheen`), so an app gets it by upgrading and a flat
  theme turns it off in one place.
- `prefers-reduced-transparency`, and a browser without `backdrop-filter`, get
  solid panels. A test measures text contrast on the glass over the lightest and
  darkest page behind it.

## A menu matches its field

A Select is as wide as its longest option, its panel is exactly as wide as the
field, and its rows are the field's height, at every size. Before, a 78px field
opened an 86px panel with taller rows.

## Controls in one row

- A field is the lightest thing on the page, white inside a fine line, and in
  the dark a well inside a light one. It was grey on grey beside a grey button.
- A field, a button and a segmented strip share one 10px corner, and a card has
  16px. Buttons began as capsules; beside a field, a tab and a card they made a
  fourth shape in every row. `data-controls="pill"` still draws them.
- Both are one height, on a phone too: the 16px text a phone needs sits on the
  same 20px line. `e2e/rows.spec.ts` measures it on the pages that put fields
  and buttons together, at two widths and in every theme.
- A scroll box has a four-pixel thumb that shows under the pointer. A platform
  scrollbar took eleven pixels off one side of every list and menu.
- A tick keeps a corner of 6px at most (`--radius-tick`). At the roundest
  setting its box had become a circle, which is a radio.

## The home page

`lite.ego.app` was Henry's reference. Practices came from it, and none of its
assets, copy or colours: one large light behind the first screen, a masthead that
sits on that light, and grids that share their lines. The light is the accent,
and the switch in the headline turns it off.

The 3D picture is the ground of the first screen rather than a card on it: it is
blended into the light and masked into the page. It is an eight-second film laid
over the still it starts from, so the first paint waits for no video; its two
floating sheets are separate and follow the pointer. A phone and a reader under
reduced motion get the still alone. The film stops off screen and with the
headline's switch.

The renders and films in `apps/docs/public/home/` were made for this project in
Blender from original models, lit by Poly Haven's CC0 studio HDRI, with numerals
in Inter (OFL).

The lists of component names below the picture are gone; eleven groups of working
components replace them, and each links to its section.

## Layout

Henry called the pages still rough and asked for every detail and the layout to
be redone, with the layout, the content and the style all open. The first
version of this section (three panes in the masthead, a dock of group icons, a
stage behind each title) is gone.

- One frame. The brand stands over the rail, the sections over the content and
  the tools over its far edge, on every page, so no page shifts when another
  opens.
- Four sizes carry the pages: title, lede, section heading, body. Section
  numbers, icon tiles and coloured heading words are gone.
- The component rail is a menu of groups over a list that stays open. A
  component page describes an example, shows it, and opens its code beneath the
  running preview rather than in place of it.
- The Themes page is one working shop in the chosen look: three products to
  switch, a checkout whose total follows them, orders to search. Its product
  pictures are Blender renders made for this project, lit by the same CC0 HDRI.
  A look is taken home as one copied block of attributes.
- A gallery card lays each example out at the width that example needs and only
  then shrinks it. Drawing all 133 also exposed a fault in `Card`: an
  interactive one took over the position of any control inside it.

Every function of the earlier layout stays.

## Every page opens on a picture

The home page had a scene and every other page had a title, a paragraph and a
white box. Restyling the boxes did not change that, so the pages were laid out
again, each kind around a picture of its own subject.

- One table, fifteen corners of it. The scenes in `public/scenes/` are Blender
  renders in neutral grey, multiplied over the accent's light, so one file
  serves every accent, both modes and every turn of hue. A page turns the hue
  with `--hue`; `home-light.test.ts` holds white text at AA at every turn.
- The rail is a sheet of glass over that scene. The contents list is a column
  of ticks that opens when it is pointed at.
- A foundation page opens on a stage that runs on the tokens it documents:
  the curves are sampled from the browser's own animation engine, the colour
  bands repaint the site, the layers come apart.
- A law is shown kept and then broken on the same card.
- The catalogue is a chapter per group; an overlay is shown open, over a small
  shop, instead of as the button that would open it.
- Templates stand behind their page's title as live screens. The changelog is
  its latest version, a bar for every release, and the releases by month.

Rejected: a colour image per accent (eight times the files, and a reader's own
accent would have none), and a WebGL scene (the pictures do not need to move,
and it would have cost more than the rest of the page).

## Corners

A box inside a box takes the outer corner less the gap between them, down to
square, everywhere: a panel in its frame, a plate in its track, a row in its
menu. `apps/docs/e2e/corners.spec.ts` measures it on the live pages.

## Everything a page opens

The theme panel scrolled sideways and left an option outside its own track while
every check passed, because only resting pages were measured. Its second tab now
shows each axis as its name, its current value and a row of pictures.
`apps/docs/e2e/open-states.spec.ts` opens every menu, panel, dialog and tab on
every page, in English at a desktop's width and Chinese at a phone's, and fails
on words that are cut, controls outside their box and boxes that scroll sideways.

On the Chinese pages the examples and templates are Chinese too, and the words
the package supplies itself are passed as the props a Chinese app would pass.

## Switching light and dark

The switch was slow because hundreds of elements each ran their own colour
transition. Those transitions are off for the one frame in which the mode
changes, and the browser crosses between two pictures of the page. With the CPU slowed four times, the longest frame went from 534 to
about 150ms on the home page and from 1018 to about 175ms on the component index.

## Inside a HeroUI app

Both systems declare `--background`, `--accent` and fourteen more names, so
loading `tokens.css` there would recolour the app. `heroui.css` is built from the
same sources, leaves those names to the app, and sits in a cascade layer the
app's own rules win over. Checked on a local copy of AGENTIC101: three of its
pages, in light and dark, kept every computed style.

A second look at both apps found two leaks. The rule that stops motion for a
reader who asks for less named `*`, and reached 872 elements of AGENTIC101 that
are not this package's. An `@theme` block opened Tailwind's theme outside the
layer the app expects, and the shared names `--radius-xs` and `--radius-sm` gave
folio's checkbox the app's corner. The entry now stops only its own motion,
declares no theme, and reads `--radius-mark` and `--radius-inner`. A test compiles
an app with and without it and requires the app's own CSS to come out unchanged.

## The capsule look

Taking the app's colours is enough to put a folio component beside a HeroUI one.
It is not enough to put it in its place: AGENTIC101 and the EOI calculator are
moving their whole interface to folio, and their readers should not see it
happen.

Three ways were open. A second set of components would be a second system to
keep. Classes at every call would leave each app with its own copy of the
measures. The third is what is here: a component reads a measure from a custom
property with its own value as the fallback, and `data-look="capsule"` on the
root, in `look-capsule.css`, declares those properties. Without the attribute no
property is declared, and every component stays as it was. Tests hold both
halves: the look has no rule that reaches a page without the attribute, and sets
no value that nothing reads.

The values were measured, not copied from a picture: HeroUI's own components and
these stood on two pages with the same markup, and a script compared the box, the
colours, the type and the place of the words, in light and dark and at a phone's
width. What still differs is deliberate: a control that was reached by the
keyboard always shows its focus ring.

What those apps had and folio had not became props any app may use: a tertiary
Button, an accent Badge, quiet fields, steppers at both ends of a NumberField, a
joined single choice, a panel Tooltip, a shimmer on a Skeleton, a Select's own
value and end content, and `Autocomplete`, a field that is its own filter.
