'use client'

import {
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  Field,
  Input,
  Meter,
  NumberField,
  ProgressCircle,
  RadioGroup,
  RadioGroupItem,
  SearchField,
  Select,
  SelectItem,
  Slider,
  StatusPill,
  Switch,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from '@misoto22/folio'
import { AreaChart } from '@misoto22/folio/charts'
import { RiCheckLine, RiHeartFill, RiHeartLine, RiSendPlaneLine, RiShoppingBagLine, RiUserAddLine } from '@remixicon/react'
import { useState, type ReactNode } from 'react'
import {
  DELIVERY,
  ORDERS,
  PRODUCTS,
  SALES,
  themeShopCopy,
  type Delivery,
  type OrderState,
  type ProductId,
  type ThemeShopCopy,
} from '@/content/theme-shop'
import { calendarLanguage } from '@/i18n/calendar'
import { useLocale } from '@/i18n/useLocale'
import { ProductImage } from './ProductImage'

const dollars = (value: number) => `$${value.toLocaleString('en-US')}`
const priceOf = (id: ProductId) => PRODUCTS.find((product) => product.id === id)!.price
const initials = (name: string) => name.split(' ').map((word) => word[0]).join('')

/**
 * One shop, in whichever theme is on.
 *
 * It stands on the page itself rather than in a frame: the theme already
 * covers the whole site, so a box round this would only say "picture". Twelve
 * columns, and every card's edge falls on one of them. Everything works, and
 * everything is the package's own: nothing here is styled per theme.
 */
export function ThemeShowcase() {
  const copy = themeShopCopy(useLocale())
  const [product, setProduct] = useState<ProductId>('lamp')
  const [quantity, setQuantity] = useState(1)
  return (
    <section aria-label={copy.label} className="@container">
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-12">
        <Product copy={copy.product} product={product} onProduct={setProduct} quantity={quantity} onQuantity={setQuantity} className="@2xl:col-span-2 @5xl:col-span-8" />
        <Checkout copy={copy.checkout} subtotal={priceOf(product) * quantity} className="@5xl:col-span-4" />
        <Sales copy={copy.sales} className="@2xl:col-span-2 @5xl:col-span-8 @5xl:order-none" />
        <Goal copy={copy.goal} className="@5xl:col-span-4" />
        <Orders copy={copy.orders} className="@2xl:col-span-2 @5xl:col-span-8" />
        <PickUp copy={copy.calendar} className="@5xl:col-span-4" />
        <Team copy={copy.team} className="@5xl:col-span-4" />
        <Settings copy={copy.settings} className="@5xl:col-span-4" />
        <Chat copy={copy.chat} className="@5xl:col-span-4" />
      </div>
    </section>
  )
}

function Tile({ title, note, end, className, children }: { title: string; note?: string; end?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Card className={cn('flex min-w-0 flex-col gap-5 p-5', className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h3 className="m-0 font-heading text-body leading-snug font-semibold text-(--ink)">{title}</h3>
          {note && <p className="m-0 text-meta text-(--ink-3-aa)">{note}</p>}
        </div>
        {end}
      </div>
      {children}
    </Card>
  )
}

/** The picture runs to the card's edge, and the buying stands beside it. */
function Product({
  copy,
  product,
  onProduct,
  quantity,
  onQuantity,
  className,
}: {
  copy: ThemeShopCopy['product']
  product: ProductId
  onProduct: (next: ProductId) => void
  quantity: number
  onQuantity: (next: number) => void
  className?: string
}) {
  const [saved, setSaved] = useState<ProductId[]>([])
  const [isAdded, setIsAdded] = useState(false)
  const isSaved = saved.includes(product)
  return (
    <Card className={cn('grid min-w-0 @2xl:grid-cols-2', className)}>
      <div className="relative flex min-h-80 items-center justify-center overflow-hidden bg-(--control-fill)">
        <div key={product} className="absolute inset-0 motion-safe:animate-[folio-fade-in_var(--duration-slow)_var(--ease)]">
          <ProductImage id={product} className="size-full" />
        </div>
        <Badge className="absolute start-5 top-5">{copy.badge}</Badge>
      </div>
      <div className="flex flex-col justify-between gap-8 p-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="m-0 font-heading text-title leading-tight font-(--heading-weight) tracking-tight text-balance text-(--ink)">{copy.names[product]}</h3>
            <Button
              iconOnly
              variant="ghost"
              aria-label={copy.save}
              aria-pressed={isSaved}
              onClick={() => setSaved(isSaved ? saved.filter((id) => id !== product) : [...saved, product])}
              className="-me-2 shrink-0"
            >
              {isSaved ? <RiHeartFill size={18} className="text-(--accent)" /> : <RiHeartLine size={18} />}
            </Button>
          </div>
          <p className="m-0 text-section font-medium text-(--ink)">{dollars(priceOf(product))}</p>
          <p className="m-0 min-h-14 text-body text-pretty text-(--ink-2)">{copy.pitches[product]}</p>
        </div>

        <div className="flex flex-col gap-5">
          <div role="group" aria-label={copy.pick} className="grid grid-cols-3 gap-3">
            {PRODUCTS.map(({ id }) => (
              <button
                key={id}
                type="button"
                aria-label={copy.names[id]}
                aria-pressed={product === id}
                onClick={() => {
                  onProduct(id)
                  setIsAdded(false)
                }}
                className="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-(--radius) bg-(--control-fill) outline-2 -outline-offset-1 outline-transparent transition-[outline-color] duration-(--duration-fast) hover:outline-(--rule-2) aria-pressed:outline-(--accent)"
              >
                <ProductImage id={id} isSmall className="size-24" />
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <NumberField steppers aria-label={copy.quantity} min={1} max={9} value={quantity} onValueChange={onQuantity} className="w-32 shrink-0" />
            <Button className="flex-1" startIcon={isAdded ? <RiCheckLine /> : <RiShoppingBagLine />} onClick={() => setIsAdded(true)}>
              {isAdded ? copy.added : copy.add}
            </Button>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-meta text-(--ink-3-aa)">
            {copy.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-1.5">
                <RiCheckLine size={14} aria-hidden className="text-(--ok)" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}

function Checkout({ copy, subtotal, className }: { copy: ThemeShopCopy['checkout']; subtotal: number; className?: string }) {
  const [delivery, setDelivery] = useState<Delivery>('standard')
  const total = dollars(subtotal + DELIVERY[delivery])
  return (
    <Tile title={copy.title} className={className}>
      <Tabs defaultValue="card">
        <TabsList variant="segmented" aria-label={copy.pay} className="grid w-full grid-cols-2">
          <TabsTrigger value="card">{copy.card}</TabsTrigger>
          <TabsTrigger value="wallet">{copy.wallet}</TabsTrigger>
        </TabsList>
        <TabsContent value="card" className="flex flex-col gap-4">
          <Field label={copy.number}>
            <Input inputMode="numeric" autoComplete="off" defaultValue="4242 4242 4242 4242" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={copy.expiry}>
              <Input autoComplete="off" defaultValue="04 / 29" />
            </Field>
            <Field label={copy.code}>
              <Input inputMode="numeric" autoComplete="off" defaultValue="314" />
            </Field>
          </div>
        </TabsContent>
        <TabsContent value="wallet">
          <p className="m-0 text-sm text-(--ink-3-aa)">{copy.walletNote}</p>
        </TabsContent>
      </Tabs>
      <Field label={copy.delivery}>
        <RadioGroup value={delivery} onValueChange={(next) => setDelivery(next as Delivery)}>
          {(['standard', 'express'] as const).map((speed) => (
            <RadioGroupItem key={speed} value={speed}>
              {`${copy[speed]} · ${DELIVERY[speed] ? dollars(DELIVERY[speed]) : copy.free}`}
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </Field>
      <div className="mt-auto flex flex-col gap-4 border-t border-(--rule) pt-4">
        <p className="m-0 flex items-baseline justify-between gap-3">
          <span className="text-sm text-(--ink-3-aa)">{copy.total}</span>
          <span aria-live="polite" className="text-section font-semibold text-(--ink)">{total}</span>
        </p>
        <Button size="lg" className="w-full">{`${copy.submit} ${total}`}</Button>
      </div>
    </Tile>
  )
}

function Sales({ copy, className }: { copy: ThemeShopCopy['sales']; className?: string }) {
  const locale = useLocale()
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const rows = SALES.map((row, index) => ({ month: month.format(Date.UTC(2026, index + 1, 1)), ...row }))
  const total = SALES.reduce((sum, row) => sum + row.online + row.shop, 0)
  return (
    <Tile
      title={copy.title}
      note={copy.note}
      className={className}
      end={
        <p className="m-0 flex flex-col items-end">
          <span className="text-section leading-snug font-semibold text-(--ink)">{dollars(total)}</span>
          <span className="text-meta text-(--ink-3-aa)">{copy.change}</span>
        </p>
      }
    >
      <AreaChart title={copy.title} className="[&_[data-slot=chart]]:max-h-72" config={{ online: { label: copy.online }, shop: { label: copy.shop } }} data={rows} xDataKey="month" curveType="monotone">
        <AreaChart.Grid />
        <AreaChart.XAxis dataKey="month" />
        <AreaChart.YAxis tickFormatter={(value: number) => (value ? `$${value / 1000}k` : '0')} />
        <AreaChart.Legend />
        <AreaChart.Tooltip />
        <AreaChart.Area dataKey="online" variant="gradient" strokeVariant="solid" />
        <AreaChart.Area dataKey="shop" variant="gradient" strokeVariant="dashed" />
      </AreaChart>
    </Tile>
  )
}

const GOAL = [
  { id: 'lamp', value: 92 },
  { id: 'speaker', value: 74 },
  { id: 'carafe', value: 48 },
] as const

function Goal({ copy, className }: { copy: ThemeShopCopy['goal']; className?: string }) {
  return (
    <Tile title={copy.title} note={copy.note} className={className}>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
        <ProgressCircle value={81} label={copy.title} size="xl" showValue />
        <p className="m-0 text-sm text-(--ink-3-aa) tabular-nums">{copy.of}</p>
      </div>
      <div className="flex flex-col gap-4">
        {GOAL.map(({ id, value }) => (
          <Meter key={id} label={copy.rows[id]} value={value} />
        ))}
      </div>
    </Tile>
  )
}

const STATE_TONE: Record<OrderState, 'neutral' | 'success' | 'warning'> = { packed: 'neutral', sent: 'success', late: 'warning' }

function Orders({ copy, className }: { copy: ThemeShopCopy['orders']; className?: string }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const rows = ORDERS.filter((order) => `${order.id} ${order.buyer} ${copy.items[order.item]}`.toLowerCase().includes(needle))
  return (
    <Tile
      title={copy.title}
      className={className}
      end={<SearchField aria-label={copy.search} placeholder={copy.search} clearLabel={copy.clear} value={query} onValueChange={setQuery} className="w-52 min-w-0" />}
    >
      <Table caption={copy.title} className="border-0">
        <THead>
          <TR>
            <TH>{copy.columns.order}</TH>
            <TH>{copy.columns.buyer}</TH>
            <TH className="@max-2xl:hidden">{copy.columns.item}</TH>
            <TH>{copy.columns.state}</TH>
            <TH align="end">{copy.columns.total}</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((order) => (
            <TR key={order.id} className="[&>td]:align-middle">
              <TD className="text-(--ink-3-aa) tabular-nums">{order.id}</TD>
              <TD className="font-medium text-(--ink)">{order.buyer}</TD>
              <TD className="@max-2xl:hidden">{copy.items[order.item]}</TD>
              <TD>
                <StatusPill tone={STATE_TONE[order.state]}>{copy.states[order.state]}</StatusPill>
              </TD>
              <TD align="end" className="text-(--ink) tabular-nums">{dollars(order.total)}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
      {rows.length === 0 && <p className="m-0 text-sm text-(--ink-3-aa)">{copy.empty}</p>}
    </Tile>
  )
}

function PickUp({ copy, className }: { copy: ThemeShopCopy['calendar']; className?: string }) {
  const locale = useLocale()
  const [day, setDay] = useState<Date | undefined>(() => new Date(2026, 6, 23))
  return (
    <Tile title={copy.title} className={className}>
      <div className="flex flex-1 items-center justify-center">
        <Calendar
          mode="single"
          className="border-0 bg-transparent p-3 shadow-none"
          selected={day}
          onSelect={setDay}
          defaultMonth={new Date(2026, 6, 1)}
          {...calendarLanguage(locale, copy.nav)}
        />
      </div>
    </Tile>
  )
}

const TEAM = [
  { name: 'Ada Lin', role: 'owner' },
  { name: 'Grace Ho', role: 'editor' },
  { name: 'Leo Park', role: 'editor' },
  { name: 'Mina Hart', role: 'viewer' },
] as const

function Team({ copy, className }: { copy: ThemeShopCopy['team']; className?: string }) {
  return (
    <Tile title={copy.title} className={className} end={<Button size="sm" variant="secondary" startIcon={<RiUserAddLine />}>{copy.invite}</Button>}>
      <ul className="m-0 flex flex-1 list-none flex-col justify-between gap-3 p-0">
        {TEAM.map((person) => (
          <li key={person.name} className="flex items-center gap-3">
            <Avatar alt="" fallback={initials(person.name)} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-(--ink)">{person.name}</span>
            <Select size="sm" label={`${copy.role}, ${person.name}`} defaultValue={person.role} disabled={person.role === 'owner'} className="w-28 shrink-0">
              {(['owner', 'editor', 'viewer'] as const).map((role) => (
                <SelectItem key={role} value={role} disabled={role === 'owner'}>
                  {copy.roles[role]}
                </SelectItem>
              ))}
            </Select>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

function Settings({ copy, className }: { copy: ThemeShopCopy['settings']; className?: string }) {
  const [volume, setVolume] = useState(60)
  return (
    <Tile title={copy.title} className={className}>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {copy.rows.map((row, index) => (
          <li key={row.name} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium text-(--ink)">{row.name}</span>
              <span className="text-meta text-(--ink-3-aa)">{row.note}</span>
            </span>
            <Switch aria-label={row.name} defaultChecked={index < 2} />
          </li>
        ))}
      </ul>
      <div className="mt-auto border-t border-(--rule) pt-4">
        <Slider label={copy.volume} value={[volume]} onValueChange={([next]) => setVolume(next!)} showValue format={(value) => `${value}%`} />
      </div>
    </Tile>
  )
}

function Chat({ copy, className }: { copy: ThemeShopCopy['chat']; className?: string }) {
  const [messages, setMessages] = useState<string[]>(copy.messages)
  const [draft, setDraft] = useState('')
  return (
    <Tile title={copy.title} note={copy.note} className={className} end={<Avatar alt="" fallback={initials(copy.title)} />}>
      <div role="log" aria-label={copy.log} tabIndex={0} className="flex max-h-56 flex-1 flex-col gap-2 overflow-y-auto scroll-slim">
        {messages.map((message, index) => (
          <p
            key={index}
            className={cn(
              'm-0 max-w-[85%] rounded-(--radius-lg) px-3 py-2 text-sm text-pretty',
              index % 2 === 0 && index < copy.messages.length
                ? 'self-start bg-(--control-fill) text-(--ink)'
                : 'self-end bg-(--action) text-(--action-foreground)',
            )}
          >
            {message}
          </p>
        ))}
      </div>
      <form
        className="mt-auto flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!draft.trim()) return
          setMessages([...messages, draft.trim()])
          setDraft('')
        }}
      >
        <Input aria-label={copy.write} placeholder={copy.write} value={draft} onChange={(event) => setDraft(event.target.value)} className="min-w-0 flex-1" />
        <Button type="submit" iconOnly variant="secondary" aria-label={copy.send}>
          <RiSendPlaneLine size={16} />
        </Button>
      </form>
    </Tile>
  )
}
