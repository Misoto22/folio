import { useId, type ReactNode } from 'react'
import type { IconComponent } from '../icons'
import { Kbd } from '../components/Kbd/Kbd'
import { cn } from './cn'
import { leadingIcon } from './icon-slot'
import { SURFACE_PANEL } from './surface'

/**
 * What `DropdownMenu` and `ContextMenu` have in common, which is everything a
 * reader sees. Radix ships them as two primitives; the panel, the row, its
 * slots and its highlight are one design, and two copies of it had already
 * started to need every fix twice.
 */

/**
 * The panel. Its height is capped by the room Radix measured (each component
 * names its own variable), so a menu longer than the screen scrolls instead of
 * putting its last rows where nothing can reach them. The rank stays in each
 * component too, where `stacking.test.ts` reads it.
 */
export const MENU_PANEL = cn(
  'min-w-44 overflow-x-hidden overflow-y-auto overscroll-contain scroll-slim rounded-(--radius-lg) border p-1.5',
  SURFACE_PANEL,
  'data-[state=open]:animate-[folio-pop-in_var(--duration-base)_var(--ease-enter)] data-[state=closed]:animate-[folio-pop-out_var(--duration-exit)_var(--ease-exit)_forwards] origin-(--radix-popper-transform-origin)',
)

/**
 * A row's classes. Highlight is Radix's `data-highlighted`, which covers hover
 * and keyboard both; a coarse pointer gets the 44px target.
 */
export function menuRow({ destructive = false, described = false } = {}): string {
  return cn(
    'flex cursor-pointer items-center gap-2.5 rounded-(--radius-row) px-2.5 py-2 text-sm outline-none transition-colors duration-(--duration-fast) data-[disabled]:pointer-events-none data-[disabled]:opacity-(--disabled-opacity) pointer-coarse:min-h-11',
    described && 'items-start',
    destructive
      ? 'text-(--danger-ink) data-[highlighted]:bg-(--danger-soft)'
      : 'text-(--ink-2) data-[highlighted]:bg-(--control-fill) data-[highlighted]:text-(--ink) data-[state=open]:bg-(--control-fill) data-[state=open]:text-(--ink)',
  )
}

/** The fixed box a check or a dot is drawn in, so labels align whether or not it is on. */
export const MENU_INDICATOR = 'grid size-4 shrink-0 place-items-center text-(--ink)'

export const MENU_SEPARATOR = 'my-1 h-px bg-(--rule)'
export const MENU_LABEL = 'px-2.5 py-1.5 eyebrow text-(--ink-3-aa)'

interface MenuRowParts {
  icon?: IconComponent | ReactNode
  description?: ReactNode
  shortcut?: string
  children?: ReactNode
  /** Set when the row renders the caller's own element, which must stay an only child. */
  asChild?: boolean
}

/**
 * A row's contents and the ARIA that goes on the row around them.
 *
 * Without the wiring a described row is NAMED by everything inside it, so a
 * reader hears "Archive Hide it from the list ⌘E" as one label. Here the label
 * is the name and the rest is the description, read after a pause.
 */
export function useMenuRow({ icon, description, shortcut, children, asChild }: MenuRowParts) {
  const id = useId()
  const detailed = !asChild && (description !== undefined || shortcut !== undefined)

  if (!detailed) {
    return {
      aria: {},
      content: (
        <>
          {leadingIcon(icon)}
          {children}
        </>
      ),
    }
  }

  const describedBy = [
    description !== undefined && `${id}-description`,
    shortcut !== undefined && `${id}-shortcut`,
  ].filter(Boolean)

  return {
    aria: { 'aria-labelledby': `${id}-label`, 'aria-describedby': describedBy.join(' ') },
    content: (
      <>
        {icon && (
          <span className={cn('shrink-0', description !== undefined && 'pt-0.5')}>
            {leadingIcon(icon)}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span id={`${id}-label`}>{children}</span>
          {description !== undefined && (
            <span id={`${id}-description`} className="text-xs leading-snug text-(--ink-3-aa)">
              {description}
            </span>
          )}
        </span>
        {shortcut !== undefined && (
          <Kbd id={`${id}-shortcut`} className="ms-3 shrink-0 self-center">
            {shortcut}
          </Kbd>
        )}
      </>
    ),
  }
}
