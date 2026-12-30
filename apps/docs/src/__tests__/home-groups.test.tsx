import { readFileSync, readdirSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { HomeGroups, type HomeGroupsCopy } from '@/components/HomeGroups'
import { groupedComponents } from '@/content/registry'
import { PAGE_ZH } from '@/i18n/content'

vi.stubGlobal('matchMedia', () => ({ matches: true }) as MediaQueryList)
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

afterEach(cleanup)

const copy: HomeGroupsCopy = PAGE_ZH.home.groups
const groups = groupedComponents().map(({ group, entries }) => ({
  group,
  label: group,
  count: String(entries.length),
  href: `/components/#${group.toLowerCase()}`,
}))

describe('the catalogue on the home page', () => {
  it('has a tile for every group, each leading to that group', () => {
    render(<HomeGroups groups={groups} copy={copy} />)
    const links = screen.getAllByRole('heading', { level: 3 }).flatMap((heading) => within(heading).queryAllByRole('link'))
    expect(links.map((link) => link.getAttribute('href')!.replace('components#', 'components/#')).sort()).toEqual(groups.map((group) => group.href).sort())
  })

  it('answers: a tag goes and comes back, a column sorts the other way', () => {
    render(<HomeGroups groups={groups} copy={copy} />)
    fireEvent.click(screen.getByRole('button', { name: `${copy.display.remove} ${copy.display.tags[0]}` }))
    expect(screen.queryByText(copy.display.tags[0]!)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: copy.display.reset }))
    expect(screen.queryByText(copy.display.tags[0]!)).not.toBeNull()

    const slowest = () => within(screen.getByRole('table', { name: copy.data.caption })).getAllByRole('row')[1]!.textContent
    const before = slowest()
    fireEvent.click(screen.getByRole('button', { name: copy.data.time }))
    expect(slowest()).not.toBe(before)
  })
})

it('ships every file the scene names, and nothing it does not', () => {
  const source = ['HomeScene', 'SceneFilm'].map((name) => readFileSync(`src/components/${name}.tsx`, 'utf8')).join()
  const named = [...source.matchAll(/`\/home\/([\w-]+)-\$\{mode\}\.(\w+)`/g)].flatMap(([, name, type]) =>
    ['light', 'dark'].map((mode) => `${name}-${mode}.${type}`),
  )
  expect(named.length).toBeGreaterThan(0)
  expect(readdirSync('public/home').sort()).toEqual(named.sort())
})
