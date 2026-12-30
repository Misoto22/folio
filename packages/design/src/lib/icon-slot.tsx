import { isValidElement, type ReactNode } from 'react'
import type { IconComponent } from '../icons'

/**
 * True for a component type — `icon={Settings}` — rather than a rendered element.
 *
 * Everything a `ReactNode` can be is an element, a primitive, an array, another
 * iterable or a promise; an icon component is none of those, it is a plain
 * function component. So both spellings are tellable apart at runtime, which is
 * what lets one prop take either — and it has to, because this prop once meant
 * opposite things one import apart and the wrong spelling failed at render, not
 * at the type.
 */
function isIconComponent(icon: IconComponent | ReactNode): icon is IconComponent {
  if (isValidElement(icon)) return false
  if (typeof icon === 'function') return true
  if (typeof icon !== 'object' || icon === null) return false
  return !Array.isArray(icon) && !(Symbol.iterator in icon) && !('then' in icon)
}

/** The glyph itself, sized here when it was handed over as a component. */
export function iconGlyph(icon: IconComponent | ReactNode, size = 16): ReactNode {
  if (!isIconComponent(icon)) return icon
  const Icon = icon
  return <Icon size={size} aria-hidden />
}

/** The leading glyph of a menu row, in the 16px box every row reserves for it. */
export function leadingIcon(icon: IconComponent | ReactNode): ReactNode {
  if (icon === undefined || icon === null || icon === false) return null
  return (
    <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
      {iconGlyph(icon)}
    </span>
  )
}
