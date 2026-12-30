'use client'

import { Checkbox } from '@misoto22/folio'
import { useState } from 'react'

const JOBS = ['Ship on merge', 'Notify the channel', 'Run the smoke tests']

/**
 * A select-all header over the rows it summarises, wired by hand. Some but not
 * all is the indeterminate state, and a plain unticked box there would report
 * the opposite of the truth. The state means “some of the things under this
 * one”, so it only belongs on a header: a leaf that draws a dash is claiming a
 * state its own value cannot hold. When the rows are the options of one
 * question, CheckboxGroup does all of this; write it out like this when they
 * are something else, such as the rows of a table.
 */
export function Example() {
  const [checked, setChecked] = useState<string[]>([JOBS[0]!])

  // "Some, but not all" is the indeterminate state — the one a plain unchecked
  // box would report as the opposite of the truth.
  const all = checked.length === JOBS.length
  const some = checked.length > 0 && !all

  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        checked={some ? 'indeterminate' : all}
        onCheckedChange={(next) => setChecked(next === true ? JOBS : [])}
      >
        Select all
      </Checkbox>

      <div className="ms-2 flex flex-col gap-3 border-s border-(--rule-2) ps-5">
        {JOBS.map((job) => (
          <Checkbox
            key={job}
            checked={checked.includes(job)}
            onCheckedChange={(next) =>
              setChecked((previous) =>
                next === true ? [...previous, job] : previous.filter((item) => item !== job),
              )
            }
          >
            {job}
          </Checkbox>
        ))}
      </div>

      <Checkbox disabled>Requires admin</Checkbox>
    </div>
  )
}
