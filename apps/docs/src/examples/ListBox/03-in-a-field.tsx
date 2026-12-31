import { Field, ListBox, ListBoxItem } from '@misoto22/folio'
import { Briefcase, Camera, Settings } from '@misoto22/folio/icons'

/**
 * Inside a Field the label, the requirement and the error all reach the list
 * itself. The words above it name the list and do not click through to it, as
 * with any control that is not a native one. The icons are decoration: take
 * them away and every option still says what it is.
 */
export function Example() {
  return (
    <Field label="Workspace" required error="Choose a workspace." className="w-full max-w-sm">
      <ListBox label="Workspace" name="workspace">
        <ListBoxItem value="studio" icon={Camera}>
          Studio
        </ListBoxItem>
        <ListBoxItem value="office" icon={Briefcase}>
          Back office
        </ListBoxItem>
        <ListBoxItem value="ops" icon={Settings}>
          Operations
        </ListBoxItem>
      </ListBox>
    </Field>
  )
}
