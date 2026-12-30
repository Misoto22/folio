import { Avatar, AvatarGroup } from '@misoto22/folio'

const WATCHERS = [
  { name: 'Henry Chen', initials: 'HC' },
  { name: 'Rui Wang', initials: 'RW' },
  { name: 'Mia Ito', initials: 'MI' },
  { name: 'Sam Okafor', initials: 'SO' },
  { name: 'Lena Voss', initials: 'LV' },
]

/**
 * max draws that many and counts the rest. total is for a server that sends
 * five people out of two hundred: the count is worked out from it, not from the
 * avatars on the page. A screen reader hears the count in words, and
 * overflowLabel is where you write them.
 */
export function Example() {
  return (
    <div className="flex flex-col items-start gap-5">
      <AvatarGroup label="Reviewers" max={3}>
        {WATCHERS.map((person) => (
          <Avatar key={person.name} alt={person.name} fallback={person.initials} />
        ))}
      </AvatarGroup>
      <AvatarGroup
        label="Watching this project"
        max={3}
        total={204}
        overflowLabel={(count) => `and ${count} others`}
      >
        {WATCHERS.map((person) => (
          <Avatar key={person.name} alt={person.name} fallback={person.initials} />
        ))}
      </AvatarGroup>
    </div>
  )
}
