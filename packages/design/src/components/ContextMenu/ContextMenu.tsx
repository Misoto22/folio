'use client'

import * as ContextMenuPrimitive from '@radix-ui/react-context-menu'
import { Check, ChevronRight, type IconComponent } from '../../icons'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { leadingIcon } from '../../lib/icon-slot'
import {
  MENU_INDICATOR,
  MENU_LABEL,
  MENU_PANEL,
  MENU_SEPARATOR,
  menuRow,
  useMenuRow,
} from '../../lib/menu'
import { useOverlayContainer } from '../../lib/overlay-container'

/** Radix ContextMenu root and trigger, as typed passthroughs. */
export const ContextMenu = ContextMenuPrimitive.Root
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger

/**
 * The menu a right-click opens.
 *
 * Never the only way to reach an action. A context menu is opened by a
 * secondary pointer button or a keyboard's own menu key, and a meaningful share
 * of readers have neither — a touch user, someone on a trackpad they have not
 * configured, anyone driving the page by keyboard alone. Whatever is in here
 * belongs somewhere reachable too: a row's overflow button, a toolbar.
 *
 * @example
 * <ContextMenu>
 *   <ContextMenuTrigger asChild><Card>Right-click me</Card></ContextMenuTrigger>
 *   <ContextMenuContent>
 *     <ContextMenuItem icon={Copy}>Copy</ContextMenuItem>
 *   </ContextMenuContent>
 * </ContextMenu>
 */
export function ContextMenuContent({
  className,
  ...rest
}: ComponentProps<typeof ContextMenuPrimitive.Content>) {
  const container = useOverlayContainer()

  return (
    <ContextMenuPrimitive.Portal container={container ?? undefined}>
      <ContextMenuPrimitive.Content
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
        data-folio-animated
        className={cn('z-(--z-dropdown)', MENU_PANEL, 'max-h-(--radix-context-menu-content-available-height)', className)}
        {...rest}
      />
    </ContextMenuPrimitive.Portal>
  )
}

export interface ContextMenuItemProps
  extends ComponentProps<typeof ContextMenuPrimitive.Item> {
  /**
   * Optional leading icon. Either spelling — `icon={Copy}` passes the component
   * and this sizes it, `icon={<Copy size={16} />}` passes the element and this
   * places it.
   */
  icon?: IconComponent | ReactNode
  /** Paints the row as destructive. Use for delete, revoke, disconnect. */
  destructive?: boolean
  /** A quiet second line, for a row whose verb does not say what it will do. */
  description?: ReactNode
  /** A key that does the same thing, printed at the end of the row. Bind it yourself. */
  shortcut?: string
  /** Close the menu when the row is chosen (default true). */
  closeOnSelect?: boolean
}

/** A row. Highlight follows `data-highlighted`, which covers hover and keyboard. */
export function ContextMenuItem({
  icon,
  destructive = false,
  description,
  shortcut,
  closeOnSelect = true,
  onSelect,
  className,
  children,
  ...rest
}: ContextMenuItemProps) {
  const row = useMenuRow({ icon, description, shortcut, children, asChild: rest.asChild })

  return (
    <ContextMenuPrimitive.Item
      className={cn(menuRow({ destructive, described: description !== undefined }), className)}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
      {...row.aria}
      {...rest}
    >
      {row.content}
    </ContextMenuPrimitive.Item>
  )
}

/** Hairline divider between groups. */
export function ContextMenuSeparator({
  className,
  ...rest
}: ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator className={cn(MENU_SEPARATOR, className)} {...rest} />
  )
}

/**
 * Mono eyebrow heading, on its own.
 *
 * Visual only: Radix renders it as a bare `<div>` with no role. Reach for
 * `ContextMenuGroup` when the eyebrow is a HEADING over rows; this is right for
 * a line that heads nothing.
 */
export function ContextMenuLabel({
  className,
  ...rest
}: ComponentProps<typeof ContextMenuPrimitive.Label>) {
  return (
    <ContextMenuPrimitive.Label
      className={cn(MENU_LABEL, className)}
      {...rest}
    />
  )
}

export interface ContextMenuGroupProps
  extends ComponentProps<typeof ContextMenuPrimitive.Group> {
  /** The eyebrow over the rows, and the group's accessible name. */
  label?: ReactNode
}

/**
 * A named section of a menu.
 *
 * The eyebrow alone was a picture of a heading: Radix's `MenuLabel` carries no
 * role and no `aria-labelledby` wiring, so a sighted reader saw sections and a
 * screen-reader user got one undifferentiated list. This renders the group,
 * renders the label inside it, and points the one at the other.
 */
export function ContextMenuGroup({ label, children, ...rest }: ContextMenuGroupProps) {
  const id = useId()

  return (
    <ContextMenuPrimitive.Group
      aria-labelledby={label === undefined ? undefined : id}
      {...rest}
    >
      {label !== undefined && <ContextMenuLabel id={id}>{label}</ContextMenuLabel>}
      {children}
    </ContextMenuPrimitive.Group>
  )
}

export interface ContextMenuCheckboxItemProps
  extends Omit<ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>, 'asChild'> {
  /** A quiet second line: what turning this on does. */
  description?: ReactNode
  /** A key that does the same thing, printed at the end of the row. */
  shortcut?: string
  /**
   * Close the menu when the row is chosen. Off by default: someone choosing
   * which columns to show is about to choose another.
   */
  closeOnSelect?: boolean
}

/**
 * A row that is on or off, with the check a screen reader hears as well.
 *
 * For settings that belong to a menu: visible columns, which panels are open.
 * The check sits in a box that is always there, so labels stay in line and
 * nothing shifts as rows turn on.
 *
 * @example
 * <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</ContextMenuCheckboxItem>
 */
export function ContextMenuCheckboxItem({
  description,
  shortcut,
  closeOnSelect = false,
  onSelect,
  className,
  children,
  ...rest
}: ContextMenuCheckboxItemProps) {
  const row = useMenuRow({ description, shortcut, children })

  return (
    <ContextMenuPrimitive.CheckboxItem
      className={cn(menuRow({ described: description !== undefined }), className)}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
      {...row.aria}
      {...rest}
    >
      <span className={MENU_INDICATOR}>
        <ContextMenuPrimitive.ItemIndicator>
          <Check size={14} aria-hidden />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {row.content}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export interface ContextMenuRadioGroupProps
  extends ComponentProps<typeof ContextMenuPrimitive.RadioGroup> {
  /** The eyebrow over the rows, and the group's accessible name. */
  label?: ReactNode
}

/**
 * Rows of which exactly one is chosen: a sort order, a density.
 *
 * Only inside a menu that is already there for its actions. A choice that
 * stands alone is a `Select`, which shows its value while it is shut.
 */
export function ContextMenuRadioGroup({ label, children, ...rest }: ContextMenuRadioGroupProps) {
  const id = useId()

  return (
    <ContextMenuPrimitive.RadioGroup aria-labelledby={label === undefined ? undefined : id} {...rest}>
      {label !== undefined && <ContextMenuLabel id={id}>{label}</ContextMenuLabel>}
      {children}
    </ContextMenuPrimitive.RadioGroup>
  )
}

export interface ContextMenuRadioItemProps
  extends Omit<ComponentProps<typeof ContextMenuPrimitive.RadioItem>, 'asChild'> {
  /** A quiet second line: what choosing this means. */
  description?: ReactNode
  /** A key that does the same thing, printed at the end of the row. */
  shortcut?: string
}

/** One choice in a `ContextMenuRadioGroup`, marked with a dot when it is the current one. */
export function ContextMenuRadioItem({
  description,
  shortcut,
  className,
  children,
  ...rest
}: ContextMenuRadioItemProps) {
  const row = useMenuRow({ description, shortcut, children })

  return (
    <ContextMenuPrimitive.RadioItem
      className={cn(menuRow({ described: description !== undefined }), className)}
      {...row.aria}
      {...rest}
    >
      <span className={MENU_INDICATOR}>
        <ContextMenuPrimitive.ItemIndicator className="size-1.5 rounded-(--radius-pill) bg-current" />
      </span>
      {row.content}
    </ContextMenuPrimitive.RadioItem>
  )
}

/** Holds a nested menu: its trigger row and its panel. One level, not two. */
export const ContextMenuSub = ContextMenuPrimitive.Sub

export interface ContextMenuSubTriggerProps
  extends Omit<ComponentProps<typeof ContextMenuPrimitive.SubTrigger>, 'asChild'> {
  /** Optional leading icon, in either spelling. */
  icon?: IconComponent | ReactNode
}

/**
 * The row that opens a nested menu, with a chevron pointing the way it opens.
 *
 * Every level is a target the pointer has to travel to without slipping, so
 * reach for it when a handful of rows would otherwise repeat one verb: Move to,
 * Export as. A long list wants `SearchableMenu`.
 */
export function ContextMenuSubTrigger({
  icon,
  className,
  children,
  ...rest
}: ContextMenuSubTriggerProps) {
  return (
    <ContextMenuPrimitive.SubTrigger className={cn(menuRow(), className)} {...rest}>
      {leadingIcon(icon)}
      {children}
      <ChevronRight
        size={14}
        aria-hidden
        className="ms-auto shrink-0 text-(--ink-3-aa) [[role=menu][dir=rtl]_&]:-scale-x-100"
      />
    </ContextMenuPrimitive.SubTrigger>
  )
}

/** The nested panel, beside the row that opened it. */
export function ContextMenuSubContent({
  className,
  sideOffset = 4,
  ...rest
}: ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  const container = useOverlayContainer()

  return (
    <ContextMenuPrimitive.Portal container={container ?? undefined}>
      <ContextMenuPrimitive.SubContent
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
        sideOffset={sideOffset}
        data-folio-animated
        className={cn('z-(--z-dropdown)', MENU_PANEL, 'max-h-(--radix-context-menu-content-available-height)', className)}
        {...rest}
      />
    </ContextMenuPrimitive.Portal>
  )
}

export default ContextMenu
