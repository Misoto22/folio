import { Button, ButtonGroup } from '@misoto22/folio'
import { RiAddLine, RiFocus3Line, RiMore2Line, RiSubtractLine } from '@remixicon/react'

/**
 * The two shapes a row does not cover. orientation vertical stacks the buttons,
 * for a rail beside a canvas. fullWidth fills the container and shares it
 * between the labelled buttons, while an icon button stays square.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-md items-start gap-8">
      <ButtonGroup label="Zoom" orientation="vertical" variant="outline">
        <Button iconOnly aria-label="Zoom in">
          <RiAddLine size={16} aria-hidden />
        </Button>
        <Button iconOnly aria-label="Fit to screen">
          <RiFocus3Line size={16} aria-hidden />
        </Button>
        <Button iconOnly aria-label="Zoom out">
          <RiSubtractLine size={16} aria-hidden />
        </Button>
      </ButtonGroup>
      <ButtonGroup label="Reply" fullWidth>
        <Button>Reply</Button>
        <Button>Forward</Button>
        <Button iconOnly aria-label="More replies">
          <RiMore2Line size={16} aria-hidden />
        </Button>
      </ButtonGroup>
    </div>
  )
}
