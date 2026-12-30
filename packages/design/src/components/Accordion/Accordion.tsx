'use client'

import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import { Plus, type IconComponent } from '../../icons'
import { cn } from '../../lib/cn'

export type AccordionVariant = 'ruled' | 'contained' | 'separated'

/** Read by the rows, so one prop on the set dresses all of them. */
const VariantContext = createContext<AccordionVariant>('ruled')

export type AccordionProps = ComponentProps<typeof AccordionPrimitive.Root> & {
  /**
   * What holds the rows together. `ruled` draws a hairline under each and
   * belongs to the page's own column. `contained` puts the set in one box, for
   * an accordion beside other cards. `separated` gives every row its own box,
   * for rows that are unrelated to each other.
   */
  variant?: AccordionVariant
}

const SET: Record<AccordionVariant, string> = {
  ruled: '',
  contained: 'rounded-(--radius-lg) border border-(--rule-2) bg-(--raised)',
  separated: 'flex flex-col gap-2',
}

/**
 * A set of rows that open in place.
 *
 * Radix's root with a look on it, so its props are Radix's: pass
 * `type="single" collapsible` for an FAQ and `type="multiple"` for a settings
 * stack, and `value` is typed to match.
 *
 * @example
 * <Accordion type="multiple" variant="separated">…</Accordion>
 */
export function Accordion({ variant = 'ruled', className, ...rest }: AccordionProps) {
  return (
    <VariantContext value={variant}>
      <AccordionPrimitive.Root className={cn(SET[variant], className)} {...rest} />
    </VariantContext>
  )
}

export interface AccordionItemProps
  extends Omit<ComponentProps<typeof AccordionPrimitive.Item>, 'children' | 'title'> {
  /** The row's summary — what the reader clicks. Named `title` rather than
   *  inherited from the DOM attribute of the same name, which is a tooltip. */
  title: ReactNode
  children: ReactNode
  /** A quiet line under the title that stays visible while the row is closed. */
  description?: ReactNode
  /** A glyph before the title, hidden from assistive tech. */
  icon?: IconComponent
  /**
   * The heading level each row opens. 3 by default, which is right under an
   * `h2`; pass the level below the heading the accordion actually sits under.
   */
  level?: 2 | 3 | 4 | 5 | 6
}

const ITEM: Record<AccordionVariant, string> = {
  ruled: 'border-b border-(--rule)',
  contained: 'border-b border-(--rule) last:border-b-0',
  separated: 'rounded-(--radius-lg) border border-(--rule-2) bg-(--raised)',
}

/** A boxed row holds its text off the box; a ruled one lines up with the page. */
const INSET: Record<AccordionVariant, string> = {
  ruled: '',
  contained: 'px-5',
  separated: 'px-5',
}

/**
 * One disclosure row: a hairline-ruled trigger and its panel.
 *
 * The marker is a plus that rotates into a minus, not a chevron. A chevron says
 * "there is more below"; a plus says "this opens" — and in a stack of rows the
 * difference decides whether the reader expects navigation or expansion.
 *
 * The panel animates on Radix's own `--radix-accordion-content-height`, so it
 * opens to its real height without measuring anything at the call site.
 *
 * @example
 * <Accordion type="single" collapsible>
 *   <AccordionItem value="ship" title="How do I ship it?">Push to main.</AccordionItem>
 * </Accordion>
 */
export function AccordionItem({
  title,
  children,
  description,
  icon: Icon,
  level = 3,
  className,
  ...rest
}: AccordionItemProps) {
  const variant = useContext(VariantContext)
  const Title = `h${level}` as const

  return (
    <AccordionPrimitive.Item
      className={cn(ITEM[variant], className)}
      {...rest}
    >
      <AccordionPrimitive.Header asChild>
        <Title className="m-0">
          <AccordionPrimitive.Trigger
            className={cn(
              'group flex w-full items-center gap-4 rounded-[inherit] py-4 text-start font-sans text-sm font-medium text-(--ink) transition-colors duration-(--duration-fast) hover:text-(--ink-2) disabled:pointer-events-none disabled:opacity-(--disabled-opacity)',
              INSET[variant],
            )}
          >
            {Icon && <Icon size={18} aria-hidden className="shrink-0 text-(--ink-3-aa)" />}
            <span className="min-w-0 flex-1">
              {title}
              {description !== undefined && (
                <span className="mt-1 block font-normal text-(--ink-3-aa)">{description}</span>
              )}
            </span>
            <Plus
              size={16}
              aria-hidden
              className="shrink-0 text-(--ink-3-aa) transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-data-[state=open]:rotate-45"
            />
          </AccordionPrimitive.Trigger>
        </Title>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content
        data-folio-animated
        className="overflow-hidden text-sm leading-relaxed text-(--ink-2) data-[state=closed]:animate-[folio-accordion-up_var(--duration-base)_var(--ease)] data-[state=open]:animate-[folio-accordion-down_var(--duration-base)_var(--ease)]"
      >
        <div className={cn('pb-4', INSET[variant], variant === 'ruled' ? 'pe-8' : 'pe-12')}>{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}

export default Accordion
