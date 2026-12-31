import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DiagramExportMenu } from './DiagramExportMenu'

describe('DiagramExportMenu', () => {
  it('takes any of its words, and keeps its own for the rest', async () => {
    render(<DiagramExportMenu targetRef={createRef()} title="Path" labels={{ export: '导出', shareCard: '分享卡片' }} />)
    await userEvent.setup().click(screen.getByRole('button', { name: '导出' }))
    expect(screen.getByRole('menuitem', { name: /分享卡片/ })).toBeInTheDocument()
    expect(screen.getByText('Vector')).toBeInTheDocument()
  })
})
