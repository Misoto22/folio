'use client'

import { Field, Fieldset, Input, Slider, Switch } from '@misoto22/folio'
import { useState } from 'react'

/**
 * One disabled on the fieldset, and every control inside goes with it: out of
 * the tab order, out of the submission, and back again with its value intact.
 * The switch that decides sits outside the group it controls, or turning it off
 * would switch off the only way to turn it on again.
 */
export function Example() {
  const [isOn, setIsOn] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Switch checked={isOn} onCheckedChange={setIsOn}>
        Send through our own mail server
      </Switch>
      <Fieldset legend="Mail server" disabled={!isOn}>
        <Field label="Host">
          <Input name="host" defaultValue="smtp.example.com" />
        </Field>
        <Slider label="Retries" name="retries" defaultValue={[3]} max={10} showValue />
      </Fieldset>
    </div>
  )
}
