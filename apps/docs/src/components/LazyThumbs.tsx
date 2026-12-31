'use client'

import dynamic from 'next/dynamic'

/**
 * The live thumbnails, fetched after the page that shows them.
 *
 * Both pull in a registry that imports every example or every template. The
 * pages holding thumbnails are the ones a first visit lands on, and none of
 * them needs that code before its own words are on screen. The placeholder is
 * the band at its own height, so nothing moves when the picture arrives.
 */
export const LazyComponentThumb = dynamic(
  () => import('./ComponentThumb').then((module) => module.ComponentThumb),
  { ssr: false, loading: () => <div aria-hidden className="h-(--thumb-h,--spacing(48))" /> },
)

export const LazyTemplateThumb = dynamic(
  () => import('./TemplateThumb').then((module) => module.TemplateThumb),
  { ssr: false, loading: () => <div aria-hidden className="h-(--thumb-h,--spacing(72))" /> },
)

export const LazySpecimen = dynamic(
  () => import('./Specimen').then((module) => module.Specimen),
  { ssr: false, loading: () => <div aria-hidden className="h-full" /> },
)
