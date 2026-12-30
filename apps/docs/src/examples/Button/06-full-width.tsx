import { Button } from '@misoto22/folio'

/**
 * fullWidth, for the actions of a narrow column: a phone form, a sheet, a small
 * card. A hugging button there leaves the target smaller than the space already
 * given to it. On a wide page leave it off, or one button becomes a banner.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Button fullWidth>Create account</Button>
      <Button fullWidth variant="secondary">
        Use a passkey
      </Button>
    </div>
  )
}
