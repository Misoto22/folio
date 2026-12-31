import { ToggleButton } from '@misoto22/folio'
import { RiMicOffLine, RiClosedCaptioningLine, RiVideoOffLine } from '@remixicon/react'

const CONTROLS = [
  { label: 'Mute microphone', icon: RiMicOffLine },
  { label: 'Turn camera off', icon: RiVideoOffLine },
  { label: 'Captions', icon: RiClosedCaptioningLine },
]

/**
 * Independent switches on one call, each a yes or no of its own. The aria-label
 * names what is true while the button is down, and stays as it is. Options that
 * are values under one name, bold and italic say, are a ToggleGroup instead,
 * which gives them one tab stop and the arrow keys.
 */
export function Example() {
  return (
    <div className="flex items-center gap-2">
      {CONTROLS.map(({ label, icon: Icon }, index) => (
        <ToggleButton key={label} iconOnly aria-label={label} defaultPressed={index === 0}>
          <Icon size={16} aria-hidden />
        </ToggleButton>
      ))}
    </div>
  )
}
