'use client'

import { Button, Checkbox, CheckboxGroup, Text } from '@misoto22/folio'
import { useState } from 'react'

/**
 * HTML can require one box and cannot require one of several, so the check
 * happens on submit and the message goes to the group. Press Save with nothing
 * ticked: the error is announced with the question, and every box is marked,
 * since any of them would put it right. Ticking one clears it at once rather
 * than waiting for the next attempt.
 */
export function Example() {
  const [days, setDays] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'empty' | 'saved'>('idle')

  return (
    <form
      noValidate
      className="flex flex-col items-start gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        setStatus(days.length > 0 ? 'saved' : 'empty')
      }}
    >
      <CheckboxGroup
        label="Delivery days"
        orientation="horizontal"
        required
        value={days}
        onValueChange={(next) => {
          setDays(next)
          setStatus('idle')
        }}
        error={status === 'empty' ? 'Pick at least one day.' : undefined}
      >
        <Checkbox value="tuesday">Tuesday</Checkbox>
        <Checkbox value="thursday">Thursday</Checkbox>
        <Checkbox value="saturday">Saturday</Checkbox>
      </CheckboxGroup>
      <div className="flex items-center gap-4">
        <Button type="submit">Save</Button>
        <Text as="span" size="sm" tone="muted" role="status">
          {status === 'saved' ? 'Saved.' : ''}
        </Text>
      </div>
    </form>
  )
}
