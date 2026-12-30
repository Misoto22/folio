import { Avatar, Badge, BadgeAnchor, Button, StatusDot } from '@misoto22/folio'
import { Inbox } from '@misoto22/folio/icons'

/**
 * A count on a button and a state on a person. The number itself is hidden from
 * a screen reader, because three on its own says nothing: label says it in
 * full. On a button label is empty instead and the button's own name carries
 * the count, since that name is what a reader hears on reaching it. shape
 * circle moves the mark in to where the round edge is.
 */
export function Example() {
  return (
    <div className="flex items-center gap-8">
      <BadgeAnchor label="" badge={<Badge size="sm" variant="solid">3</Badge>}>
        <Button iconOnly variant="secondary" aria-label="Inbox, 3 unread">
          <Inbox size={18} aria-hidden />
        </Button>
      </BadgeAnchor>
      <BadgeAnchor
        label="Online"
        shape="circle"
        placement="bottom-end"
        badge={<StatusDot pulse={false} />}
      >
        <Avatar size="lg" alt="Henry Chen" fallback="HC" />
      </BadgeAnchor>
      <BadgeAnchor
        label="12 failed checks"
        badge={<Badge size="sm" variant="solid" tone="danger">12</Badge>}
      >
        <Button variant="outline">Checks</Button>
      </BadgeAnchor>
    </div>
  )
}
