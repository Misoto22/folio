'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useHomeLight } from '@/lib/home-light'
import { useMode, type Mode } from '@/lib/mode'

/** A wide window, and a reader who has not asked for less movement. */
const CAN_PLAY = '(min-width: 48rem) and (prefers-reduced-motion: no-preference)'

const subscribe = (listener: () => void) => {
  const query = window.matchMedia(CAN_PLAY)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
const canPlay = () => window.matchMedia(CAN_PLAY).matches

/**
 * The scene moving: an eight-second loop laid over the still it starts from.
 *
 * The still is the page's first picture and the film joins it once it can
 * play, so nothing waits for a video. Only the current mode's is ever fetched.
 * It stops while it is off screen, and with the headline's switch, which is
 * the control a film that starts by itself has to have.
 */
export function SceneFilm({ mode }: { mode: Mode }) {
  const isCurrent = useMode() === mode
  const isAllowed = useSyncExternalStore(subscribe, canPlay, () => false)
  const isLit = useHomeLight()
  const film = useRef<HTMLVideoElement>(null)
  const isShown = isCurrent && isAllowed

  useEffect(() => {
    const video = film.current
    if (!video) return
    if (!isLit) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      // A browser may refuse to start it; the still is under it either way.
      if (entry?.isIntersecting) void video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [isShown, isLit])

  if (!isShown) return null
  return (
    <video
      ref={film}
      className="folio-scene-film"
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      tabIndex={-1}
      onPlaying={(event) => {
        event.currentTarget.dataset.playing = ''
      }}
    >
      <source src={`/home/hero-loop-${mode}.webm`} type="video/webm" />
      <source src={`/home/hero-loop-${mode}.mp4`} type="video/mp4" />
    </video>
  )
}
