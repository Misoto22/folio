import { Checkbox, CheckboxGroup } from '@misoto22/folio'

/**
 * One question, three answers that do not exclude each other, one array of
 * strings. Each box is written with a value and its words and nothing else: the
 * group owns the state, the name and the message. Every box is its own tab stop,
 * because arrows moving between them would announce a RadioGroup.
 */
export function Example() {
  return (
    <CheckboxGroup
      label="Notify me about"
      description="By email, at most once an hour."
      defaultValue={['replies', 'mentions']}
      name="notify"
    >
      <Checkbox value="replies" description="Someone answers a comment of yours.">
        Replies
      </Checkbox>
      <Checkbox value="mentions" description="Someone writes your name.">
        Mentions
      </Checkbox>
      <Checkbox value="releases" description="A new version is published.">
        Releases
      </Checkbox>
    </CheckboxGroup>
  )
}
