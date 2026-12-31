import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { swapTheme, toggleMode } from './mode'
import { STORAGE_KEYS } from './storage-keys'

const root = document.documentElement

const setMotion = (isReduced: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: isReduced }) as MediaQueryList)

beforeEach(() => {
  setMotion(false)
  root.dataset.mode = 'light'
  localStorage.clear()
})
afterEach(() => {
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'startViewTransition')
  delete root.dataset.swapping
})

describe('changing the theme', () => {
  it('turns the mode over and remembers it', () => {
    toggleMode()
    expect(root.dataset.mode).toBe('dark')
    expect(localStorage.getItem(STORAGE_KEYS.mode)).toBe('dark')
    toggleMode()
    expect(root.dataset.mode).toBe('light')
  })

  // What made the switch stall: every colour on the page animating by itself.
  it('stills the page before the tokens change, and lets it go after', async () => {
    let wasStill = false
    swapTheme(() => (wasStill = root.dataset.swapping !== undefined))
    expect(wasStill).toBe(true)
    await vi.waitFor(() => expect(root.dataset.swapping).toBeUndefined())
  })

  it('lands inside one picture where the browser can draw one', async () => {
    const start = vi.fn((land: () => void) => {
      land()
      return { ready: Promise.resolve(), finished: Promise.resolve() }
    })
    Object.assign(document, { startViewTransition: start })
    toggleMode()
    expect(start).toHaveBeenCalledOnce()
    expect(root.dataset.mode).toBe('dark')
    await vi.waitFor(() => expect(root.dataset.swapping).toBeUndefined())
  })

  it('draws no picture for a reader who asked for less motion', () => {
    setMotion(true)
    const start = vi.fn()
    Object.assign(document, { startViewTransition: start })
    toggleMode()
    expect(start).not.toHaveBeenCalled()
    expect(root.dataset.mode).toBe('dark')
  })
})
