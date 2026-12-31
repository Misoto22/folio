import { Switch } from '@misoto22/folio'
import { Check, Moon, Sun, X } from '@misoto22/folio/icons'

/**
 * Three sizes, and a glyph on the thumb for a pair of states worth picturing.
 * The small one is for a row in a dense table, the large one for a screen with a
 * single thing to decide. The icons are decoration: “on” and “off” are announced
 * by the role, and what is being switched is said by the words beside it.
 */
export function Example() {
  return (
    <div className="flex flex-col gap-5">
      <Switch size="sm" defaultChecked>
        Small
      </Switch>
      <Switch size="md" defaultChecked>
        Medium
      </Switch>
      <Switch size="lg" defaultChecked>
        Large
      </Switch>
      <Switch onIcon={Moon} offIcon={Sun} defaultChecked>
        Dark appearance
      </Switch>
      <Switch size="lg" onIcon={Check} offIcon={X}>
        Accept new orders
      </Switch>
    </div>
  )
}
