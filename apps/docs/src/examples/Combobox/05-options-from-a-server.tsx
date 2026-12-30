'use client'

import { Combobox, Field, type ComboboxOption } from '@misoto22/folio'
import { useEffect, useRef, useState } from 'react'

const STATIONS: ComboboxOption[] = ['Central', 'Redfern', 'Town Hall', 'Wynyard', 'Circular Quay', 'Newtown', 'Macdonaldtown']
  .map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }))

/** Stands in for the request: the matches, a moment later. */
const findStations = (search: string) =>
  STATIONS.filter((station) => station.label.toLowerCase().includes(search.toLowerCase()))

/**
 * Options that arrive by request. onSearchChange starts the search,
 * shouldFilter={false} keeps the matches from being filtered twice, and loading
 * says so while the last answer stays on screen. The station chosen keeps its
 * name on the trigger even after a new search has replaced the list it came
 * from. clearable is on because no station is a real answer.
 */
export function Example() {
  const [options, setOptions] = useState(() => findStations('').slice(0, 4))
  const [isLoading, setIsLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const search = (text: string) => {
    clearTimeout(timer.current)
    setIsLoading(true)
    timer.current = setTimeout(() => {
      setOptions(findStations(text).slice(0, 4))
      setIsLoading(false)
    }, 600)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <Field label="Nearest station" className="w-full max-w-xs">
      <Combobox
        label="Nearest station"
        options={options}
        defaultValue="redfern"
        clearable
        loading={isLoading}
        loadingMessage="Searching stations…"
        shouldFilter={false}
        onSearchChange={search}
        emptyMessage="No station by that name. Try the suburb."
      />
    </Field>
  )
}
