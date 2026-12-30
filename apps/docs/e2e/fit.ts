import type { Page } from '@playwright/test'

/**
 * What is wrong with the fit of everything inside `selector` right now.
 *
 * Read off the live layout, so it works on whatever state the page is in: a
 * panel that has just opened, a tab that has just been switched to. Five faults,
 * each of which has reached a reader because only resting pages were looked at:
 *
 * - `scrolls sideways`: a box scrolls across that nothing marked as meant to.
 * - `text cut`: words run past the edge of the box that clips them, with no
 *   ellipsis to say so.
 * - `outside its box`: a control stands beyond the painted box it belongs to.
 * - `panel cut`: the opened panel stands beyond the card or window that shows it.
 * - `squeezed`: a control narrower than the word it holds.
 */
export function misfits(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((within) => {
    const CONTROL =
      'button, a[href], input, select, textarea, [role="option"], [role="radio"], [role="tab"], [role^="menuitem"], [role="checkbox"]'
    // Places that scroll across by design, or that draw at a scale of their own.
    const SIDEWAYS =
      'pre, code, table, [data-scroll-x], [tabindex="0"], [role="region"], [role="tablist"], [role="toolbar"], [role="application"], .recharts-wrapper, [data-folio-diagram]'
    const found = new Set<string>()
    const name = (el: Element) => {
      const words = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ')
      return `<${el.tagName.toLowerCase()}${el.getAttribute('role') ? ` role=${el.getAttribute('role')}` : ''}> "${words.slice(0, 48)}"`
    }
    const isShown = (el: Element) => {
      if (el.closest('[inert], .sr-only, [data-state="inactive"]')) return false
      const box = el.getBoundingClientRect()
      return box.width > 2 && box.height > 2 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    }
    const isPainted = (style: CSSStyleDeclaration) =>
      !/^(transparent|rgba\(.*, 0\)|.*\/ 0\))$/.test(style.backgroundColor) || parseFloat(style.borderInlineStartWidth) > 0

    for (const root of document.querySelectorAll(within)) {
      if (!isShown(root)) continue
      // The panel itself against whatever clips it: the card it opened in, the window.
      const whole = root.getBoundingClientRect()
      for (let frame = root.parentElement; frame; frame = frame.parentElement) {
        if (frame !== document.documentElement && getComputedStyle(frame).overflowX === 'visible') continue
        const edge = frame.getBoundingClientRect()
        const off = Math.max(edge.left - whole.left, whole.right - edge.right)
        if (off > 2) found.add(`panel cut by ${Math.round(off)}px: ${name(root)}`)
        break
      }
      for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
        if (!(el instanceof HTMLElement) || !isShown(el)) continue
        const style = getComputedStyle(el)
        const spill = el.scrollWidth - el.clientWidth

        if (/auto|scroll/.test(style.overflowX) && spill > 1 && !el.closest(SIDEWAYS)) {
          found.add(`scrolls sideways by ${spill}px: ${name(el)}`)
        }

        // Words, measured as printed, against every box that clips them.
        const words = [...el.childNodes].filter((node) => node.nodeType === 3 && node.textContent?.trim())
        if (words.length && !el.closest(SIDEWAYS)) {
          const range = document.createRange()
          range.setStartBefore(words[0]!)
          range.setEndAfter(words.at(-1)!)
          const text = range.getBoundingClientRect()
          // A control's word past the control: it prints over its neighbour.
          const control = el.closest(CONTROL)
          if (control && style.textOverflow !== 'ellipsis' && style.overflowX === 'visible') {
            const edge = control.getBoundingClientRect()
            const over = Math.max(edge.left - text.left, text.right - edge.right)
            if (over > 1.5) found.add(`squeezed by ${Math.round(over)}px: ${name(control)}`)
          }
          for (let box: HTMLElement | null = el; box; box = box === root ? null : box.parentElement) {
            const clip = getComputedStyle(box)
            if (clip.textOverflow === 'ellipsis' || clip.webkitLineClamp !== 'none' || clip.maskImage !== 'none') break
            if (clip.overflowX === 'visible') continue
            const edge = box.getBoundingClientRect()
            const cut = Math.max(edge.left - text.left, text.right - edge.right)
            // All of it outside is something parked out of sight, not cut.
            if (cut > 1.5 && text.right > edge.left && text.left < edge.right) {
              found.add(`text cut by ${Math.round(cut)}px: ${name(el)}`)
            }
            break
          }
        }

        if (!el.matches(CONTROL)) continue
        if (/absolute|fixed|sticky/.test(style.position)) continue
        const box = el.getBoundingClientRect()
        for (let host = el.parentElement; host && root.contains(host); host = host.parentElement) {
          const paint = getComputedStyle(host)
          if (/auto|scroll/.test(paint.overflowX)) break
          if (paint.position === 'absolute' && !isPainted(paint)) break
          if (!isPainted(paint) || paint.display === 'contents' || paint.display === 'inline') continue
          const edge = host.getBoundingClientRect()
          const past = Math.max(edge.left - box.left, box.right - edge.right)
          if (past > 2) found.add(`outside its box by ${Math.round(past)}px: ${name(el)}`)
          break
        }
      }
    }
    return [...found]
  }, selector)
}

/** Every panel that is open over the page, whichever primitive drew it. */
export const OPEN_PANELS =
  '[data-radix-popper-content-wrapper], [role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"]'
