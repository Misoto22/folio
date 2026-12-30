/**
 * Changes an input's value the way a keystroke would.
 *
 * Assigning `input.value` is invisible to React, which has already recorded the
 * assignment by the time an event arrives and swallows it. Going through the
 * prototype's setter leaves that record alone, so the `input` event below
 * reaches `onChange` — and a controlled parent, an uncontrolled field and a
 * form library all hear about it through the one path they already listen on.
 */
export function setInputValue(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input) as object, 'value')?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
