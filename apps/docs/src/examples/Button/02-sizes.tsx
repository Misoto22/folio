import { Button } from '@misoto22/folio'
import { RiUploadLine } from '@remixicon/react'

/**
 * The three sizes on one variant, so the box is the only thing changing. Reach
 * for md nearly always. sm is 32px and suits a dense row; on a touch screen all
 * three grow to 44 or more.
 * lg is for the one action a page is actually about.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm" variant="secondary" startIcon={<RiUploadLine />}>Small</Button>
      <Button size="md" variant="secondary" startIcon={<RiUploadLine />}>Medium</Button>
      <Button size="lg" variant="secondary" startIcon={<RiUploadLine />}>Large</Button>
    </div>
  )
}
