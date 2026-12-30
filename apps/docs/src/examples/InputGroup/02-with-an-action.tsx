'use client'

import { Avatar, AvatarGroup, Button, Field, Heading, InputGroup, Text } from '@misoto22/folio'
import { Check, Copy, Eye, EyeOff } from '@misoto22/folio/icons'
import { useEffect, useState } from 'react'

/**
 * A button that acts on the value belongs in action and not in suffix, because
 * a suffix sends its press to the field. The slot gives every action the same
 * inset and a corner that follows the field’s, so give them one look too: these
 * two are ghosts, and the glyph says what each one does. Each is a tab stop of
 * its own.
 */
export function Example() {
  const [isShown, setIsShown] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [isCopied])

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Heading level={3} size="item">Share “Spring catalogue”</Heading>
          <Text size="sm" tone="muted" className="m-0 mt-1">3 people can open it</Text>
        </div>
        <AvatarGroup label="People with access">
          <Avatar alt="Ines Roy" fallback="IR" />
          <Avatar alt="Kai Jones" fallback="KJ" />
          <Avatar alt="Mina Hart" fallback="MH" />
        </AvatarGroup>
      </div>
      <Field label="Link" hint="Stops working on 14 March.">
        <InputGroup
          readOnly
          value="halden.folio.shop/s/7f3k2"
          action={
            <Button
              size="sm"
              variant="ghost"
              startIcon={isCopied ? <Check key="check" className="text-(--success) animate-[folio-tick-in_var(--duration-settle)_var(--ease)]" /> : <Copy key="copy" />}
              onClick={() => setIsCopied(true)}
            >
              {isCopied ? 'Copied' : 'Copy'}
            </Button>
          }
        />
      </Field>
      <Field label="Password to open it">
        <InputGroup
          type={isShown ? 'text' : 'password'}
          autoComplete="off"
          defaultValue="linen-and-clay"
          action={
            <Button
              size="sm"
              variant="ghost"
              aria-pressed={isShown}
              startIcon={isShown ? <EyeOff /> : <Eye />}
              onClick={() => setIsShown(!isShown)}
            >
              {isShown ? 'Hide' : 'Show'}
            </Button>
          }
        />
      </Field>
    </div>
  )
}
