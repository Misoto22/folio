'use client'

import { createContext, useContext } from 'react'

const FieldsetDisabledContext = createContext(false)

export const FieldsetDisabledProvider = FieldsetDisabledContext.Provider

/**
 * Whether an enclosing `Fieldset` is disabled.
 *
 * The browser already does this for every button and input, which is most of
 * this package. The two it cannot reach are the ones with no native control in
 * them, a slider's thumb and a listbox, and those read it from here.
 */
export function useFieldsetDisabled(): boolean {
  return useContext(FieldsetDisabledContext)
}
