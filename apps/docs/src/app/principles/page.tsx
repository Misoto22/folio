import type { Metadata } from 'next'
import { Principles } from '@/views/Principles'

export const metadata: Metadata = {
  title: 'Principles',
  description: 'The eight rules Soft Light is built on, and what each one rules out.',
}

export default function Page() {
  return <Principles locale="en" />
}
