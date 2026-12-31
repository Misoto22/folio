'use client'

import { Autocomplete, Field, type ComboboxOption } from '@misoto22/folio'
import { useEffect, useRef, useState } from 'react'

const STREETS: ComboboxOption[] = ['Albion Street', 'Bourke Street', 'Crown Street', 'Foveaux Street', 'Oxford Street', 'Riley Street']
  .map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }))

/** Stands in for the request: the matches, a moment later. */
const findStreets = (text: string) =>
  STREETS.filter((street) => street.label.toLowerCase().includes(text.toLowerCase()))

/**
 * Matches that arrive by request. onInputValueChange starts the search and
 * shouldFilter={false} shows the answer as it came. loading says that more is
 * on its way without taking away the rows already there. openOnFocus is off, so
 * the list waits for the first key instead of showing an answer to no question.
 */
export function Example() {
  const [options, setOptions] = useState<ComboboxOption[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const search = (text: string) => {
    clearTimeout(timer.current)
    setIsLoading(true)
    timer.current = setTimeout(() => {
      setOptions(findStreets(text))
      setIsLoading(false)
    }, 600)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <Field label="Street name" className="w-full max-w-xs">
      <Autocomplete
        label="Street name"
        options={options}
        placeholder="Two letters are enough"
        openOnFocus={false}
        shouldFilter={false}
        loading={isLoading}
        loadingMessage="Searching streets…"
        onInputValueChange={search}
        emptyMessage="No street by that name."
      />
    </Field>
  )
}
