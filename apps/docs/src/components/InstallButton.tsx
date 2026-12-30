'use client'

import { Button } from '@misoto22/folio'
import { RiCheckLine, RiFileCopyLine } from '@remixicon/react'
import { useEffect, useState } from 'react'
import { useMessages } from '@/i18n/useLocale'
import { IconSwap } from './IconSwap'

/** The install line as the button that copies it. */
export function InstallButton({ command }: { command: string }) {
  const [isCopied, setIsCopied] = useState(false)
  const t = useMessages()

  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [isCopied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setIsCopied(true)
    } catch {
      // Refused in some embedded contexts. The command is still on the button to read.
    }
  }

  return (
    <Button size="lg" variant="secondary" onClick={copy} aria-label={`${isCopied ? t.playground.copied : t.commandCopy}: ${command}`}>
      <code className="font-mono text-meta font-normal">{command}</code>
      <IconSwap name={isCopied ? 'done' : 'copy'}>
        {isCopied ? <RiCheckLine size={16} /> : <RiFileCopyLine size={16} />}
      </IconSwap>
    </Button>
  )
}
