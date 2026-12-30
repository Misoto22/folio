import { Avatar } from '@misoto22/folio'
import { Settings } from '@misoto22/folio/icons'

/**
 * The four sizes — 28, 36, 48 and 64px — with no image behind any of them,
 * which is what most rows of a real list render as. fallback is required for
 * that reason: it is the half that is always there, and the image is the
 * optional one. It takes an icon as well as initials, for a bot or a team with
 * no person to abbreviate.
 */
export function Example() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="sm" alt="" fallback="HC" />
      <Avatar size="md" alt="" fallback="MI" />
      <Avatar size="lg" alt="" fallback="22" />
      <Avatar size="xl" alt="" fallback="MO" />
      <Avatar size="lg" alt="" fallback={<Settings size={20} />} />
    </div>
  )
}
