import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SceneFilm } from '@/components/SceneFilm'
import { setHomeLight } from '@/lib/home-light'

let see: (isIntersecting: boolean) => void
const play = vi.fn(() => Promise.resolve())
const pause = vi.fn()

beforeEach(() => {
  document.documentElement.dataset.mode = 'light'
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {}
    },
  )
  Object.assign(HTMLMediaElement.prototype, { play, pause })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  act(() => setHomeLight(true))
})

const allow = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))

describe('the film over the scene', () => {
  it('is not fetched on a phone or under reduced motion', () => {
    allow(false)
    expect(render(<SceneFilm mode="light" />).container.querySelector('video')).toBeNull()
  })

  it('is fetched for the current mode only', () => {
    allow(true)
    expect(render(<SceneFilm mode="dark" />).container.querySelector('video')).toBeNull()
    expect(render(<SceneFilm mode="light" />).container.querySelector('video')).not.toBeNull()
  })

  it('plays while it is on screen, and stops with the switch', () => {
    allow(true)
    render(<SceneFilm mode="light" />)
    see(true)
    expect(play).toHaveBeenCalledOnce()
    see(false)
    expect(pause).toHaveBeenCalledOnce()
    act(() => setHomeLight(false))
    expect(pause).toHaveBeenCalledTimes(2)
  })
})
