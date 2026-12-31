# The docs site shows the components working

Date: 2026-12-30

## Problem

Henry asked for the showcase site's overall UI to be measured against HeroUI's,
with a prototype and with animation. Read side by side, the site described more
than it showed:

- The home page opened on a paragraph beside an empty half. The band of
  components under it was inert, cut off at both edges and slid past.
- Ten foundations and 133 components were listed there as words.
- The template gallery was fourteen cards of prose with no picture of a screen.
- The component index was 48,000px tall on a phone, mounted every example at
  once, and drew each one oversized for a frame before shrinking it.
- Every example carried two ink-filled switches, so on the Button page the
  frame was louder than the button.
- Nothing moved between pages, and several controls changed state in one frame.

## Options

1. **Take HeroUI's look**: soft shadows, a blue accent, glass. It breaks the
   system's own laws, and the accent was already turned down in
   `2026-11-19-docs-site-layout.md`.
2. **Restyle the cards and leave the content.** Cheap, and the pages would still
   be prose about components.
3. **Keep round four's frame and put live components in it.** Chosen.

## Decision

- The home page opens on controls that answer. One of them turns the site's own
  theme axes, which is the claim the page makes.
- Every gallery card is a picture first: examples for components, whole screens
  for templates, a drawing in the page's own tokens for foundations. One
  `ScaledPreview` draws them all, mounts them near the window, and shows them
  only once they are measured.
- The component index filters, and is two to a row on a phone.
- The example frame goes quiet. Its switches use the segment ground.
- Component pages lead with examples, and end with the next component.

## Motion

It uses the package's one curve and three durations; nothing here adds a fourth.

- Following a link brings the page in. The first load does not animate.
- A block below the fold arrives once, on the first scroll to it. The markup
  ships visible, so script only ever hides what it is about to show.
- The masthead's capsule slides to the section just opened.
- In the package: a tick is drawn, a radio's dot and a typed digit grow in, a
  measured bar fills, a portrait fades in, an outbound arrow lifts.
- Reduced motion removes all of it.

## Prototype

The clickable prototype is a build of these same views with a hash router in
place of Next's, not a separate mock, so it cannot promise something the site
does not do.
