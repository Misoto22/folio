# Controls you can see: a pass over the components against HeroUI

Status: **implemented, open for review** (2026-12-30)
Scope: `packages/design` look and tokens, plus the documentation that describes it.
Reference: HeroUI v3.2.9 (`@heroui/styles` source and its component pages).

## The problem

Many components looked wrong for one shared reason. Controls drew their edges
with `--rule-2`, the token for dividing lines. Under `data-rules="quiet"`, which
the documentation site uses, that line measures **1.17:1** against the linen
ground. Unchecked checkboxes and radios, empty fields, cards and secondary
buttons all but disappeared. WCAG 2.2 asks 3:1 of an interface part.

Side by side with HeroUI, five more gaps showed:

1. Every resting control was an outline, so a button and a field had the same
   weight and nothing said which one could be pressed.
2. Nothing sat on a ground of its own. Cards and fields were the page colour.
3. Small parts were too small to read: a 14px switch thumb, a 1px slider rail.
4. Card headers and footers were ruled off, cutting small cards into three boxes.
5. There was no compact tab strip, so tabs inside a card ran a full-width rule.

## Options

- **Adopt HeroUI as a dependency.** Rejected. It would replace Radix and every
  public prop, for a look that is mostly token values.
- **Copy its look.** Rejected. HeroUI separates surfaces with blurred shadows
  and a blue accent, and this system has neither.
- **Take the reasoning, keep the system.** Chosen.

## What changed

- New tokens `--control-edge`, `--control-fill`, `--control-fill-hover`,
  `--raised`, `--segment` and `--radius-chip`. The rules axis can no longer
  reach a control edge, and `control-contrast.test.ts` holds 3:1 on every
  surface in both modes.
- `Button`: `secondary` is a fill. New `outline` and `danger-soft`.
- `TabsList`: new `variant="segmented"`.
- Switch, Checkbox, RadioGroup, Slider and Progress are larger or solid where
  they were hairlines.
- Card, Table, Metric and FigureBand sit on `--raised`. Card drops its internal
  rules.
- Combobox and DatePicker share the field base, so DatePicker now shows an
  invalid state on its edge.

No prop was removed or renamed. Still monochrome, still no blurred shadow.

## What a consumer will notice

- Secondary buttons are filled. Use `outline` where the box itself matters.
- Buttons are a little narrower: horizontal padding drops by 2px to 4px a side.
- Cards have no line under the header or over the footer.
- Fields and unchecked controls have a visibly darker edge.

## Not in this pass

Components HeroUI has and this package does not: InputGroup (prefix and
suffix), ButtonGroup, SearchField, InputOTP, TimeField, AlertDialog,
CheckboxGroup, AvatarGroup, Meter and ProgressCircle.
