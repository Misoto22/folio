import { Article, Markdown } from '@misoto22/folio'

const GUIDE = `## Washing it

The glaze is food safe and does not mind a dishwasher. The cork does.

1. Take the cork out and rinse it by hand
2. Wash the carafe on the top shelf
3. Leave both to dry before you close it

## If it stains

Tea leaves a ring. Fill the carafe with warm water and a spoon of baking soda,
wait an hour, and it wipes away. **Never use bleach**: it dulls the glaze for good.
`

/**
 * Prose written here, then a string that came from somewhere else, in one
 * column. Markdown renders a fragment rather than a wrapper, which is what
 * makes this work: anything between the two would cost every block its spacing.
 * It is also the safe half of the pair. Markdown parses to components, where
 * Article’s html prop sets innerHTML and is for trusted markup only.
 * headingLevelStart is 2, so its own ## falls one under the column's heading.
 */
export function Example() {
  return (
    <Article>
      <h2>Looking after your carafe</h2>
      <p className="lead">Stoneware is tougher than it looks. The cork is not.</p>
      <Markdown headingLevelStart={2} idPrefix="care">
        {GUIDE}
      </Markdown>
    </Article>
  )
}
