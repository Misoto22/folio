import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Avatar } from '../Avatar/Avatar'
import { AvatarGroup } from './AvatarGroup'

const PEOPLE = ['Henry Chen', 'Rui Wang', 'Mia Ito', 'Sam Okafor']
const avatars = PEOPLE.map((name) => <Avatar key={name} alt={name} fallback={name[0]} />)

describe('AvatarGroup', () => {
  it('names the set and keeps every person in it', () => {
    render(<AvatarGroup label="Reviewers">{avatars}</AvatarGroup>)
    expect(screen.getByRole('group', { name: 'Reviewers' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(4)
    expect(screen.queryByText(/more/)).not.toBeInTheDocument()
  })

  it('counts the people past max, in words as well as in figures', () => {
    render(<AvatarGroup label="Reviewers" max={2}>{avatars}</AvatarGroup>)
    expect(screen.getAllByRole('img')).toHaveLength(2)
    expect(screen.getByText('+2')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('2 more')).toBeInTheDocument()
  })

  it('counts against total when the server sent only some of them', () => {
    render(
      <AvatarGroup label="Watching" max={3} total={200} overflowLabel={(count) => `另外 ${count} 人`}>
        {avatars}
      </AvatarGroup>,
    )
    expect(screen.getByText('另外 197 人')).toBeInTheDocument()
  })

  it('never counts below zero when total is smaller than what it was given', () => {
    render(<AvatarGroup label="Watching" total={1}>{avatars}</AvatarGroup>)
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
  })

  it('decides the size of every circle, whatever each one asked for', () => {
    render(
      <AvatarGroup label="Reviewers" size="sm">
        <Avatar alt="Henry Chen" fallback="HC" size="lg" />
      </AvatarGroup>,
    )
    expect(screen.getByRole('img', { name: 'Henry Chen' })).toHaveClass('size-7')
  })
})
