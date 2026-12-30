import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { CountUp } from '@/components/CountUp'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([true, false])('lands on the value, and says it once (reduced motion: %s)', async (matches) => {
  vi.stubGlobal('matchMedia', () => ({ matches }))
  const { container, rerender } = render(<CountUp value={8.1} digits={1} />)
  const [spoken, drawn] = container.children
  rerender(<CountUp value={12.4} digits={1} />)
  expect(spoken).toHaveProperty('textContent', '12.4')
  await waitFor(() => expect(drawn).toHaveProperty('textContent', '12.4'), { timeout: 2000 })
})
