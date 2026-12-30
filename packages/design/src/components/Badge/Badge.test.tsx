import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Inbox } from '../../icons'
import { Badge, BadgeAnchor } from './Badge'

describe('Badge', () => {
  it('forwards arbitrary attributes to the root element', () => {
    render(
      <Badge data-testid="badge" title="tooltip">
        New
      </Badge>,
    )
    const el = screen.getByTestId('badge')
    expect(el).toHaveTextContent('New')
    expect(el).toHaveAttribute('title', 'tooltip')
  })

  it('merges a caller className with the base classes', () => {
    render(<Badge className="custom-x">New</Badge>)
    expect(screen.getByText('New')).toHaveClass('custom-x')
  })
})

describe('Badge slots', () => {
  it('keeps its dot and its glyph out of what is read', () => {
    const { container } = render(<Badge dot icon={Inbox}>New</Badge>)
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(2)
    expect(container.firstElementChild).toHaveTextContent(/^New$/)
  })

  it('fills the ground when it has to sit on top of something', () => {
    render(<Badge tone="danger" variant="solid">3</Badge>)
    expect(screen.getByText('3')).toHaveClass('bg-(--danger)', 'text-(--paper)')
  })
})

describe('BadgeAnchor', () => {
  it('says what the number means instead of the number', () => {
    render(
      <BadgeAnchor label="3 unread messages" badge={<Badge>3</Badge>}>
        <span>Inbox</span>
      </BadgeAnchor>,
    )
    expect(screen.getByText('3').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('3 unread messages')).toHaveClass('sr-only')
  })

  it('adds nothing when the element already says it', () => {
    const { container } = render(
      <BadgeAnchor label="" badge={<Badge>3</Badge>}>
        <button aria-label="Inbox, 3 unread" />
      </BadgeAnchor>,
    )
    expect(container.querySelector('.sr-only')).toBeNull()
    expect(screen.getByRole('button', { name: 'Inbox, 3 unread' })).toBeInTheDocument()
  })
})
