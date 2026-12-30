/**
 * Stops a list from scrolling the page it stands on.
 *
 * cmdk highlights the first row as soon as it mounts and calls
 * `scrollIntoView` on it and on its group's heading, which scrolls every
 * scrollable ancestor. In a dialog that is invisible; a list set into a page
 * pulled the page down to itself the moment it loaded. A row only has to be
 * brought into view for somebody moving through the list, so the call is let
 * through while focus is in the palette and dropped otherwise.
 */
export function keepPageStill(node: HTMLElement | null): void {
  if (!node || Object.hasOwn(node, 'scrollIntoView')) return
  node.scrollIntoView = (options) => {
    if (!node.closest('[cmdk-root]')?.contains(document.activeElement)) return
    Element.prototype.scrollIntoView?.call(node, options)
  }
}
