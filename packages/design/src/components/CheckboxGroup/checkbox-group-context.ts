'use client'

import { createContext, useContext } from 'react'

/** What a `CheckboxGroup` tells the boxes inside it. */
export interface CheckboxGroupState {
  /** The values that are ticked. */
  value: readonly string[]
  /** Submitted with every box that has a value. */
  name?: string
  disabled: boolean
  invalid: boolean
  /** Ticks or clears some values and leaves the rest alone. */
  setValues: (values: readonly string[], isChecked: boolean) => void
}

const CheckboxGroupContext = createContext<CheckboxGroupState | null>(null)

export const CheckboxGroupProvider = CheckboxGroupContext.Provider

/** The enclosing group, or null for a box standing on its own. */
export function useCheckboxGroup(): CheckboxGroupState | null {
  return useContext(CheckboxGroupContext)
}
