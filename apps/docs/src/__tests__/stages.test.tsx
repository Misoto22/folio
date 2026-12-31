import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { spansFor } from '@/components/ComponentGallery'
import { LawDemo } from '@/components/LawDemo'
import { ReleaseMap } from '@/components/ReleaseMap'
import { FoundationStage } from '@/components/stages/FoundationStage'
import { SpaceStage } from '@/components/stages/SpaceStage'
import { FOUNDATIONS } from '@/content/foundations'
import { LAWS } from '@/content/principles'
import { COMPONENTS } from '@/content/registry'
import { sceneFor } from '@/content/scenes'
import { STAGE_COPY } from '@/content/stage-copy'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

// jsdom has neither; a reader who asked for less motion gets the still picture.
vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

const PUBLIC = resolve(__dirname, '../../public')

afterEach(cleanup)

describe('the picture a page opens on', () => {
  it('is a render that exists, for every kind of page', () => {
    const paths = [
      ...COMPONENTS.map((entry) => `/zh/components/${entry.slug}/`),
      ...FOUNDATIONS.map((page) => `/foundations/${page.slug}/`),
      '/components/', '/templates/', '/templates/dashboard/', '/themes/', '/changelog/', '/principles/',
    ]
    const missing = paths.filter((path) => !existsSync(`${PUBLIC}/scenes/${sceneFor(path).name}.webp`))
    expect(missing).toEqual([])
  })

  it.each(FOUNDATIONS.map((page) => page.slug))('has a stage of its own on %s, in both languages', (slug) => {
    for (const locale of ['en', 'zh'] as const) {
      const { container } = render(<>{FoundationStage({ slug, locale })}</>)
      expect(container.querySelector('.folio-stage-glass')?.children.length).toBe(1)
      cleanup()
    }
  })

  it('gives the card the room of the step that is stood on', () => {
    render(<SpaceStage copy={STAGE_COPY.en.space} />)
    fireEvent.click(screen.getByRole('button', { name: '48' }))
    expect(screen.getByRole('button', { name: '48' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '20' })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('a law', () => {
  it.each(LAWS.map((law) => law.n))('%s can be shown kept and broken', (n) => {
    const { container } = render(<LawDemo n={n} title="A rule" />)
    const kept = container.innerHTML
    fireEvent.click(screen.getByRole('radio', { name: 'Broken' }))
    expect(container.innerHTML).not.toBe(kept)
    fireEvent.click(screen.getByRole('radio', { name: 'Kept' }))
    expect(container.querySelector('[data-broken]')).toBeNull()
  })
})

describe('the layouts', () => {
  it('fill every row of the catalogue, whatever a group holds', () => {
    for (let count = 1; count <= 40; count += 1) {
      const spans = spansFor(count)
      expect(spans, String(count)).toHaveLength(count)
      let row = 0
      for (const span of spans) {
        row += span
        expect(row, `${count}: ${spans.join(' ')}`).toBeLessThanOrEqual(6)
        if (row === 6) row = 0
      }
      expect(row, String(count)).toBe(0)
    }
  })

  it('send each bar of the release map to its release', () => {
    render(<ReleaseMap label="Releases" releases={[{ version: '1.0.0', size: 3, isMinor: true }, { version: '1.0.1', date: '2 May', size: 1, isMinor: false }]} />)
    expect(screen.getByRole('link', { name: '1.0.1, 2 May' })).toHaveAttribute('href', '#v1.0.1')
  })
})
