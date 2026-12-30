import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ComponentGallery, type GallerySection } from '@/components/ComponentGallery'

vi.mock('next/navigation', () => ({ usePathname: () => '/components/' }))

const entry = (slug: string, name: string, exportName: string, summary: string) => ({
  slug,
  name,
  exportName,
  summary,
  href: `/components/${slug}/`,
})

const SECTIONS: GallerySection[] = [
  { group: 'Actions', label: 'Actions', entries: [entry('button', 'Button', 'Button', 'The action.')] },
  {
    group: 'Overlays',
    label: 'Overlays',
    entries: [
      entry('dialog', '对话框', 'Dialog', 'Stops the page.'),
      entry('sheet', 'Sheet', 'Sheet', 'Docked to an edge.'),
    ],
  },
]

const filter = (value: string) =>
  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter components' }), { target: { value } })

afterEach(cleanup)

describe('ComponentGallery', () => {
  it('narrows to what matches, and drops a group left with nothing', () => {
    render(<ComponentGallery intro={null} sections={SECTIONS} />)
    expect(screen.getByText('3 components')).toBeInTheDocument()
    filter('docked')
    expect(screen.getByRole('link', { name: 'Sheet' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Button' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Actions' })).toBeNull()
  })

  it('finds a translated component by its export name', () => {
    render(<ComponentGallery intro={null} sections={SECTIONS} />)
    filter('dialog')
    expect(screen.getByRole('link', { name: '对话框' })).toBeInTheDocument()
  })

  it('says so when nothing matches, and offers the way back', () => {
    render(<ComponentGallery intro={null} sections={SECTIONS} />)
    filter('zzz')
    expect(screen.getByText(/No component matches/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('Clear the filter', { selector: 'button' }))
    expect(screen.getByText('3 components')).toBeInTheDocument()
  })
})
