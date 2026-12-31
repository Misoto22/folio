'use client'

import { Button, Card, CardBody, Checkbox, Field, Input, Tabs, TabsContent, TabsList, TabsTrigger } from '@misoto22/folio'
import { RiArrowRightLine } from '@remixicon/react'
import Link from 'next/link'
import { useState } from 'react'
import { CodeBlock } from '@/components/CodeBlock'
import type { HighlightedCode } from '@/lib/docs'

export interface StartPath {
  id: string
  label: string
  note: string
  code: HighlightedCode
  href: string
}

/**
 * The first five minutes: pick what the project already runs on, copy, and see
 * what the copied code draws.
 *
 * It was three sections of code one under the other, and a reader needs one of
 * them. The reasons and the edge cases are in the guide each path links to.
 */
export function HomeStart({
  paths,
  label,
  more,
  result,
}: {
  paths: StartPath[]
  label: string
  more: string
  result: { label: string; email: string; keep: string; go: string }
}) {
  const [value, setValue] = useState(paths[0]!.id)
  const current = paths.find((path) => path.id === value)!
  return (
    <Tabs value={value} onValueChange={setValue} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <TabsList variant="segmented" aria-label={label} className="max-w-full overflow-x-auto [scrollbar-width:none]">
          {paths.map((path) => (
            <TabsTrigger key={path.id} value={path.id}>{path.label}</TabsTrigger>
          ))}
        </TabsList>
        <p aria-live="polite" className="m-0 text-body text-(--ink-3-aa)">{current.note}</p>
        <Button asChild size="sm" variant="secondary" className="ms-auto">
          <Link href={current.href}>
            {more}
            <RiArrowRightLine size={14} aria-hidden className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {paths.map((path) => (
          <TabsContent key={path.id} value={path.id} className="flex min-w-0 flex-col pt-0">
            <CodeBlock {...path.code} label={path.label} className="flex-1" />
          </TabsContent>
        ))}
        <Card className="max-lg:order-first" role="group" aria-label={result.label}>
          <CardBody className="flex h-full flex-col justify-center gap-4 p-6 sm:p-8">
            <Field label={result.email} required>
              <Input type="email" placeholder="maya@example.com" />
            </Field>
            <Checkbox defaultChecked>{result.keep}</Checkbox>
            <Button fullWidth>{result.go}</Button>
          </CardBody>
        </Card>
      </div>
    </Tabs>
  )
}
