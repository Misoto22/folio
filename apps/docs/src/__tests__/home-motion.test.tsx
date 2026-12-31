import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HomeMotion } from '@/components/HomeMotion'
import { PAGE_ZH } from '@/i18n/content'

const copy = PAGE_ZH.home.motion
let enter: (isIntersecting: boolean) => void

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))
}

beforeEach(() => {
  vi.useFakeTimers()
  stubReducedMotion(false)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        enter = (isIntersecting) => act(() => callback([{ isIntersecting }]))
      }
      observe() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const row = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('the motion tour', () => {
  it('waits until it is on screen, then moves on by itself', () => {
    render(<HomeMotion copy={copy} />)
    wait(20000)
    expect(row(copy.moves.press.name).getAttribute('aria-pressed')).toBe('true')
    enter(true)
    wait(6000)
    expect(row(copy.moves.slide.name).getAttribute('aria-pressed')).toBe('true')
  })

  it('hands over to the reader who picks a move', () => {
    render(<HomeMotion copy={copy} />)
    enter(true)
    fireEvent.click(row(copy.moves.open.name))
    wait(20000)
    expect(row(copy.moves.open.name).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: copy.play })).toBeTruthy()
  })

  it('stops for the pause button', () => {
    render(<HomeMotion copy={copy} />)
    enter(true)
    fireEvent.click(screen.getByRole('button', { name: copy.pause }))
    wait(20000)
    expect(row(copy.moves.press.name).getAttribute('aria-pressed')).toBe('true')
  })

  it('never starts under reduced motion', () => {
    stubReducedMotion(true)
    render(<HomeMotion copy={copy} />)
    enter(true)
    wait(20000)
    expect(row(copy.moves.press.name).getAttribute('aria-pressed')).toBe('true')
  })
})
