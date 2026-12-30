import { Link, Text } from '@misoto22/folio'

/**
 * Links inside prose, underlined. There is no link colour in this system, so
 * the line is all that says a word can be followed. The link takes its size and
 * weight from the words around it, which is why one component is right in both
 * lines here.
 */
export function Example() {
  return (
    <div className="flex max-w-md flex-col gap-3">
      <Text>
        Tokens are plain custom properties. Read <Link href="/tokens">how they are named</Link>, or see{' '}
        <Link href="/themes">what a theme may change</Link>.
      </Text>
      <Text size="xs" tone="muted">
        By installing you accept the <Link href="/licence" tone="inherit">licence</Link>.
      </Text>
    </div>
  )
}
