import { CloseButton } from '@misoto22/folio'

/**
 * Two drawn sizes and two grounds, over one 44px target. Choose the size by the
 * corner it sits in and not by the thumb, because the thumb is covered either
 * way. soft keeps its ground where a bare glyph would get lost.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <CloseButton label="Close filters" />
      <CloseButton label="Close details" size="sm" />
      <CloseButton label="Close preview" variant="soft" />
      <CloseButton label="Close map" variant="soft" size="sm" />
      <CloseButton label="Close, unavailable" disabled />
    </div>
  )
}
