import { Avatar, AvatarGroup, Button } from '@misoto22/folio'

const TEAM = [
  { name: 'Henry Chen', initials: 'HC' },
  { name: 'Rui Wang', initials: 'RW' },
  { name: 'Mia Ito', initials: 'MI' },
]

/**
 * The gap between circles is cut out of the circle underneath, so the ground
 * shows through whatever it is. The group is not a control: to let a reader see
 * everyone, put it inside a button that says so, with the avatars unnamed.
 */
export function Example() {
  const avatars = TEAM.map((person) => <Avatar key={person.name} alt="" fallback={person.initials} />)

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-(--radius) bg-(--stone) p-5">
      <AvatarGroup label="On call: Henry, Rui and Mia">{avatars}</AvatarGroup>
      <Button variant="outline">
        <AvatarGroup label="Team" size="sm" aria-hidden>
          {avatars}
        </AvatarGroup>
        See all three
      </Button>
    </div>
  )
}
