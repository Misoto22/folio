import { ListBox, ListBoxItem, ListBoxSection } from '@misoto22/folio'

/**
 * One choice from a list that stays in view, in sections the arrow keys walk
 * straight through. Moving does not choose: walk down it, then press Space or
 * Enter. Typing jumps, so “f” reaches Frankfurt without passing the rest. The
 * second line is read out with the name on every step, which is why it is two
 * or three words and not a sentence.
 */
export function Example() {
  return (
    <ListBox label="Region" defaultValue="syd" className="max-w-sm">
      <ListBoxSection label="Asia Pacific">
        <ListBoxItem value="syd" description="Three zones">
          Sydney
        </ListBoxItem>
        <ListBoxItem value="nrt" description="Two zones">
          Tokyo
        </ListBoxItem>
      </ListBoxSection>
      <ListBoxSection label="Europe">
        <ListBoxItem value="fra" description="Three zones">
          Frankfurt
        </ListBoxItem>
        <ListBoxItem value="lhr" description="Closed to new projects" disabled>
          London
        </ListBoxItem>
      </ListBoxSection>
    </ListBox>
  )
}
