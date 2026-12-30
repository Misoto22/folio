import { Button } from '@misoto22/folio'

/**
 * The three sizes on one variant, so the box is the only thing changing. Reach
 * for md nearly always. sm is drawn at 36px and, on a touch screen only, answers
 * to 44, so it suits a dense row but still needs a little room above and below.
 * lg is for the one action a page is actually about.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm" variant="secondary">Small</Button>
      <Button size="md" variant="secondary">Medium</Button>
      <Button size="lg" variant="secondary">Large</Button>
    </div>
  )
}
