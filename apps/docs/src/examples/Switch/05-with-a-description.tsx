import { Switch } from '@misoto22/folio'

/**
 * The words and the line under them belong to the control, so the whole row
 * flips it, and the second line is announced after the state rather than inside
 * the name. For a settings page, with the words first and the switch at the far
 * end, use Field with its row layout instead.
 */
export function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-5">
      <Switch defaultChecked description="Anyone with the link can read it.">
        Public page
      </Switch>
      <Switch description="Search engines are asked to leave it out.">Hide from search</Switch>
      <Switch disabled description="Needs a verified domain.">
        Custom address
      </Switch>
    </div>
  )
}
