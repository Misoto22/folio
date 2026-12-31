import { Field, Textarea } from '@misoto22/folio'

/**
 * autoGrow starts at rows and follows the text to maxRows, then scrolls, so a
 * long answer can be read back whole. showCount prints the length inside the
 * edge and against maxLength. It is part of the description, heard on focus,
 * and announced again only once nine tenths of the limit are used.
 */
export function Example() {
  return (
    <Field label="Bio" hint="Shown on your public profile." className="w-full max-w-sm">
      <Textarea
        autoGrow
        rows={2}
        maxRows={8}
        maxLength={160}
        showCount
        defaultValue="Photographs quiet buildings, mostly early in the morning."
      />
    </Field>
  )
}
