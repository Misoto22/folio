import { Avatar, AvatarGroup, Text } from '@misoto22/folio'

const REVIEWERS = [
  { name: 'Henry Chen', initials: 'HC' },
  { name: 'Rui Wang', initials: 'RW' },
  { name: 'Mia Ito', initials: 'MI' },
  { name: 'Sam Okafor', initials: 'SO' },
]

/**
 * The same four people at three sizes. The size goes on the group and not on
 * each avatar, because circles of two sizes cannot overlap evenly. label names
 * what the people have in common, which a row of faces never says on its own.
 */
export function Example() {
  return (
    <div className="flex flex-col gap-5">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-4">
          <AvatarGroup label={`Reviewers, ${size}`} size={size}>
            {REVIEWERS.map((person) => (
              <Avatar key={person.name} alt={person.name} fallback={person.initials} />
            ))}
          </AvatarGroup>
          <Text as="span" size="sm" tone="muted">
            {size}
          </Text>
        </div>
      ))}
    </div>
  )
}
