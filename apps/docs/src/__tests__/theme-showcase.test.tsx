import './jsdom-layout'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ThemeShowcase } from '@/components/ThemeShowcase'
import { PRODUCTS, themeShopCopy } from '@/content/theme-shop'

vi.mock('next/navigation', () => ({ usePathname: () => '/themes/' }))

const copy = themeShopCopy('en')
const priceOf = (id: string) => PRODUCTS.find((product) => product.id === id)!.price
const payButton = () => screen.getByRole('button', { name: new RegExp(`^${copy.checkout.submit} `) })

/** The page's argument is that a theme dresses a working screen, so it has to work. */
describe('the shop on the themes page', () => {
  it('changes the whole product when a thumbnail is pressed', () => {
    render(<ThemeShowcase />)
    const picks = within(screen.getByRole('group', { name: copy.product.pick }))
    const speaker = picks.getByRole('button', { name: copy.product.names.speaker })
    fireEvent.click(speaker)
    expect(speaker).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: copy.product.names.speaker })).toBeInTheDocument()
    expect(payButton()).toHaveTextContent(`$${priceOf('speaker')}`)
  })

  it('carries the quantity and the delivery into the total', () => {
    render(<ThemeShowcase />)
    fireEvent.click(screen.getByRole('button', { name: /increase|increment/i }))
    expect(payButton()).toHaveTextContent(`$${priceOf('lamp') * 2}`)
    const standard = payButton().textContent
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(copy.checkout.express) }))
    expect(payButton().textContent).not.toBe(standard)
  })
})
