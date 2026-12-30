'use client'

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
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

/** Radix DropdownMenu root + trigger, re-exported as typed passthroughs. */
export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

export type DropdownMenuContentProps = ComponentProps<typeof DropdownMenuPrimitive.Content>

/**
 * A menu surface.
 *
 * A menu is a list of ACTIONS. If the items navigate somewhere, they belong in
 * a nav; if they set a value, that is a `Select` or a `RadioGroup`. The
 * checkbox and radio rows are for a setting that lives beside actions — sort
 * order in a view menu — and carry the checked state a plain row would lose.
 *
 * It scrolls once it is taller than the room there is.
 *
 * @example
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild><Button variant="secondary">Menu</Button></DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuGroup label="Account">
 *       <DropdownMenuItem icon={Settings}>Settings</DropdownMenuItem>
 *     </DropdownMenuGroup>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem icon={LogOut}>Sign out</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
export function DropdownMenuContent({
  className,
  sideOffset = 6,
  children,
  ...rest
}: DropdownMenuContentProps) {
  const container = useOverlayContainer()

  return (
    <DropdownMenuPrimitive.Portal container={container ?? undefined}>
      <DropdownMenuPrimitive.Content
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
        sideOffset={sideOffset}
        data-folio-animated
        data-folio-menu
        className={cn('z-(--z-dropdown)', MENU_PANEL, 'max-h-(--radix-dropdown-menu-content-available-height)', className)}
        {...rest}
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

export interface DropdownMenuItemProps extends ComponentProps<typeof DropdownMenuPrimitive.Item> {
  /**
   * Optional leading icon, rendered before the label.
   *
   * Either spelling: `icon={Settings}` passes the component and this sizes it,
   * `icon={<Settings size={16} />}` passes the element and this places it. The
   * two used to mean opposite things one import apart — `CommandItem.icon` took
   * the element while this took the component — and the wrong one did not fail
   * a type check into anything actionable, it failed at render.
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

/**
 * A menu row.
 *
 * Highlight is driven by Radix's `data-highlighted`, which covers both pointer
 * hover and keyboard focus — styling `:hover` alone leaves the keyboard user
 * unable to see where they are.
 */
export function DropdownMenuItem({
  icon,
  destructive = false,
  description,
  shortcut,
  closeOnSelect = true,
  onSelect,
  className,
  children,
  ...rest
}: DropdownMenuItemProps) {
  const row = useMenuRow({ icon, description, shortcut, children, asChild: rest.asChild })

  return (
    <DropdownMenuPrimitive.Item
      className={cn(menuRow({ destructive, described: description !== undefined }), className)}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
      {...row.aria}
      {...rest}
    >
      {row.content}
    </DropdownMenuPrimitive.Item>
  )
}

/** Hairline divider between menu groups. */
export function DropdownMenuSeparator({
  className,
  ...rest
}: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn(MENU_SEPARATOR, className)}
      {...rest}
    />
  )
}

/**
 * Mono eyebrow heading, on its own.
 *
 * Visual only: Radix renders it as a bare `<div>` with no role, so it segments
 * the menu for a reader who can see it and for nobody else. Reach for
 * `DropdownMenuGroup` when the eyebrow is a HEADING over rows; this is right
 * for a line that heads nothing — the signed-in address at the top of an
 * account menu.
 */
export function DropdownMenuLabel({
  className,
  ...rest
}: ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn(MENU_LABEL, className)}
      {...rest}
    />
  )
}

export interface DropdownMenuGroupProps
  extends ComponentProps<typeof DropdownMenuPrimitive.Group> {
  /** The eyebrow over the rows, and the group's accessible name. */
  label?: ReactNode
}

/**
 * A named section of a menu.
 *
 * The eyebrow alone was a picture of a heading. Radix's `MenuLabel` carries no
 * role and no `aria-labelledby` wiring, and `MenuGroup` — which does carry
 * `role="group"` — was not re-exported by this package at all, so a sighted
 * reader saw three labelled sections and a screen-reader user got one
 * undifferentiated list. This renders the group, renders the label inside it,
 * and points the one at the other, which is the whole of the fix and not
 * something a caller should have to remember.
 *
 * @example
 * <DropdownMenuGroup label="Account">
 *   <DropdownMenuItem icon={Settings}>Settings</DropdownMenuItem>
 * </DropdownMenuGroup>
 */
export function DropdownMenuGroup({ label, children, ...rest }: DropdownMenuGroupProps) {
  const id = useId()

  return (
    <DropdownMenuPrimitive.Group
      aria-labelledby={label === undefined ? undefined : id}
      {...rest}
    >
      {label !== undefined && <DropdownMenuLabel id={id}>{label}</DropdownMenuLabel>}
      {children}
    </DropdownMenuPrimitive.Group>
  )
}

export interface DropdownMenuCheckboxItemProps
  extends Omit<ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>, 'asChild'> {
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
 * <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</DropdownMenuCheckboxItem>
 */
export function DropdownMenuCheckboxItem({
  description,
  shortcut,
  closeOnSelect = false,
  onSelect,
  className,
  children,
  ...rest
}: DropdownMenuCheckboxItemProps) {
  const row = useMenuRow({ description, shortcut, children })

  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(menuRow({ described: description !== undefined }), className)}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
      {...row.aria}
      {...rest}
    >
      <span className={MENU_INDICATOR}>
        <DropdownMenuPrimitive.ItemIndicator>
          <Check size={14} aria-hidden />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {row.content}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export interface DropdownMenuRadioGroupProps
  extends ComponentProps<typeof DropdownMenuPrimitive.RadioGroup> {
  /** The eyebrow over the rows, and the group's accessible name. */
  label?: ReactNode
}

/**
 * Rows of which exactly one is chosen: a sort order, a density.
 *
 * Only inside a menu that is already there for its actions. A choice that
 * stands alone is a `Select`, which shows its value while it is shut.
 */
export function DropdownMenuRadioGroup({ label, children, ...rest }: DropdownMenuRadioGroupProps) {
  const id = useId()

  return (
    <DropdownMenuPrimitive.RadioGroup aria-labelledby={label === undefined ? undefined : id} {...rest}>
      {label !== undefined && <DropdownMenuLabel id={id}>{label}</DropdownMenuLabel>}
      {children}
    </DropdownMenuPrimitive.RadioGroup>
  )
}

export interface DropdownMenuRadioItemProps
  extends Omit<ComponentProps<typeof DropdownMenuPrimitive.RadioItem>, 'asChild'> {
  /** A quiet second line: what choosing this means. */
  description?: ReactNode
  /** A key that does the same thing, printed at the end of the row. */
  shortcut?: string
}

/** One choice in a `DropdownMenuRadioGroup`, marked with a dot when it is the current one. */
export function DropdownMenuRadioItem({
  description,
  shortcut,
  className,
  children,
  ...rest
}: DropdownMenuRadioItemProps) {
  const row = useMenuRow({ description, shortcut, children })

  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(menuRow({ described: description !== undefined }), className)}
      {...row.aria}
      {...rest}
    >
      <span className={MENU_INDICATOR}>
        <DropdownMenuPrimitive.ItemIndicator className="size-1.5 rounded-(--radius-pill) bg-current" />
      </span>
      {row.content}
    </DropdownMenuPrimitive.RadioItem>
  )
}

/** Holds a nested menu: its trigger row and its panel. One level, not two. */
export const DropdownMenuSub = DropdownMenuPrimitive.Sub

export interface DropdownMenuSubTriggerProps
  extends Omit<ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>, 'asChild'> {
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
export function DropdownMenuSubTrigger({
  icon,
  className,
  children,
  ...rest
}: DropdownMenuSubTriggerProps) {
  return (
    <DropdownMenuPrimitive.SubTrigger className={cn(menuRow(), className)} {...rest}>
      {leadingIcon(icon)}
      {children}
      <ChevronRight
        size={14}
        aria-hidden
        className="ms-auto shrink-0 text-(--ink-3-aa) [[role=menu][dir=rtl]_&]:-scale-x-100"
      />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

/** The nested panel, beside the row that opened it. */
export function DropdownMenuSubContent({
  className,
  sideOffset = 4,
  ...rest
}: ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const container = useOverlayContainer()

  return (
    <DropdownMenuPrimitive.Portal container={container ?? undefined}>
      <DropdownMenuPrimitive.SubContent
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
        sideOffset={sideOffset}
        data-folio-animated
        className={cn('z-(--z-dropdown)', MENU_PANEL, 'max-h-(--radix-dropdown-menu-content-available-height)', className)}
        {...rest}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

export default DropdownMenu
