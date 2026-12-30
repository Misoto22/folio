import { Children, Fragment, cloneElement, isValidElement, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { JOINED_BASE, JOINED_DIVIDER, JOINED_SHAPE, type JoinedOrientation } from '../../lib/joined'
import { warnBlankName } from '../../lib/warn'
import { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from '../Button/Button'

export type ButtonGroupOrientation = JoinedOrientation

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Names the group for a screen reader: "Merge options", "Page". Required,
   * because the join is only visible. Without a name, a reader who cannot see
   * it hears loose buttons and never learns that they belong together.
   */
  label: string
  /**
   * The look every button takes unless it names its own. It defaults to
   * `secondary`, not to `primary` as a lone `Button` does: three primaries side
   * by side are three claims to be the one thing the screen wants.
   */
  variant?: ButtonVariant
  /** The size every button takes unless it names its own, so one edge stays one height. */
  size?: ButtonSize
  /** `vertical` stacks the buttons at one width, for a rail beside a canvas. */
  orientation?: ButtonGroupOrientation
  /**
   * Fills the container and gives every labelled button an equal share. An
   * `iconOnly` button stays square, so a split button keeps its small half small.
   */
  fullWidth?: boolean
  /** Turns the whole group off at once. A button's own `disabled={false}` still wins. */
  disabled?: boolean
  children: ReactNode
}

/**
 * What divides two neighbours depends on what they are made of. A solid fill
 * shows a hair of the page between them, a soft one needs a rule of its own,
 * and an outline already has an edge, so one of the two is dropped.
 */
const SEAM: Record<ButtonVariant, Record<JoinedOrientation, string>> = {
  primary: { horizontal: 'gap-px', vertical: 'gap-px' },
  danger: { horizontal: 'gap-px', vertical: 'gap-px' },
  secondary: JOINED_DIVIDER,
  tertiary: JOINED_DIVIDER,
  ghost: JOINED_DIVIDER,
  'danger-soft': JOINED_DIVIDER,
  outline: {
    horizontal: '*:not-first:border-s-0 *:hover:border-(--control-edge)!',
    vertical: '*:not-first:border-t-0 *:hover:border-(--control-edge)!',
  },
}

/** What the group settles for its members. */
interface Shared {
  variant: ButtonVariant
  size: ButtonSize
  disabled?: boolean
  className?: string
}

/** A `Button`'s props as one shape, because the walk cannot know which of the two it holds. */
type MemberProps = ButtonProps & { disabled?: boolean }

/** A link has no `disabled`, so it is switched off the way `Button` switches one off itself. */
function offProps(own: MemberProps, isOff: boolean | undefined) {
  if (isOff === undefined || own.disabled !== undefined) return {}
  return own.href !== undefined || own.asChild ? { 'aria-disabled': isOff || undefined } : { disabled: isOff }
}

/**
 * Hands the shared props to the buttons that ARE the group's members.
 *
 * Cloned rather than published through context, because a context would make
 * `Button` a client component, and every static page would then ship the script
 * for its buttons.
 *
 * A member may be wrapped: a menu trigger, a tooltip. So the walk goes through
 * `asChild` wrappers and through ONE component around them, and stops there. A
 * dialog's own footer buttons sit two components deep, and they are not part of
 * the strip that opened it.
 */
function passDown(nodes: ReactNode, shared: Shared, isWrapped = false): ReactNode {
  // A render prop is the wrapper's own business.
  if (typeof nodes === 'function') return nodes

  const members = Children.map(nodes, (child) => {
    if (!isValidElement<MemberProps>(child)) return child
    if (child.type === Button) {
      const own = child.props
      return cloneElement(child, {
        variant: own.variant ?? shared.variant,
        size: own.size ?? shared.size,
        className: own.iconOnly ? own.className : cn(shared.className, own.className),
        ...offProps(own, shared.disabled),
      })
    }
    const isTransparent = child.type === Fragment || child.props.asChild === true
    if ((isWrapped && !isTransparent) || child.props.children == null) return child
    return cloneElement(child, undefined, passDown(child.props.children, shared, isWrapped || !isTransparent))
  })
  // One child goes back as one child: a slot refuses an array, even of one.
  return members?.length === 1 ? members[0] : members
}

/**
 * Several buttons joined into one shape, sharing their edges.
 *
 * For actions that are variations on one thing: previous and next, a split
 * button whose second half opens the other ways to do the first. Joining is a
 * claim that the actions belong together, so Cancel and Save stay apart.
 *
 * It does not choose a VALUE. Buttons where one stays pressed are a
 * `ToggleGroup`, which owns the arrow keys and the announcement; here every
 * button is its own tab stop, because each one simply does something.
 *
 * `variant`, `size` and `disabled` reach the buttons directly inside, and those
 * inside a menu trigger or a tooltip. A component of your own that renders a
 * `Button` internally is opaque from here: pass those props to it yourself.
 *
 * @example
 * <ButtonGroup label="Page">
 *   <Button startIcon={<ChevronLeft />}>Previous</Button>
 *   <Button endIcon={<ChevronRight />}>Next</Button>
 * </ButtonGroup>
 * @example
 * <ButtonGroup label="Merge" variant="primary">
 *   <Button>Merge</Button>
 *   <DropdownMenu>
 *     <DropdownMenuTrigger asChild>
 *       <Button iconOnly aria-label="Other ways to merge"><ChevronDown size={16} /></Button>
 *     </DropdownMenuTrigger>
 *     …
 *   </DropdownMenu>
 * </ButtonGroup>
 */
export function ButtonGroup({
  label,
  variant = 'secondary',
  size = 'md',
  orientation = 'horizontal',
  fullWidth = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonGroupProps) {
  warnBlankName('ButtonGroup', 'label', label, 'the group is announced as "group" and nothing else')
  return (
    <div
      role="group"
      aria-label={label}
      data-orientation={orientation}
      className={cn(
        'inline-flex w-fit items-stretch',
        JOINED_BASE,
        JOINED_SHAPE[orientation],
        SEAM[variant][orientation],
        fullWidth && 'flex w-full',
        className,
      )}
      {...rest}
    >
      {passDown(children, {
        variant,
        size,
        disabled,
        className: fullWidth && orientation === 'horizontal' ? 'min-w-0 flex-1' : undefined,
      })}
    </div>
  )
}

export default ButtonGroup
