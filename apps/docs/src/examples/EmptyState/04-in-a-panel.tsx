import { Button, Card, EmptyState } from '@misoto22/folio'
import { Inbox } from '@misoto22/folio/icons'

/**
 * size sm, for a card. At the default size the same words sit in 160px of
 * padding made for a whole page, and the card reads as a box with a hole in it.
 * The level is 3 because a card sits under the section's own heading. Two
 * actions share the row and wrap when it is narrow.
 */
export function Example() {
  return (
    <Card className="w-full max-w-md">
      <EmptyState
        size="sm"
        level={3}
        icon={Inbox}
        title="No comments yet"
        description="Comments from reviewers will appear here."
        action={
          <>
            <Button size="sm">Add a comment</Button>
            <Button size="sm" variant="ghost">Invite a reviewer</Button>
          </>
        }
      />
    </Card>
  )
}
