import { WorkflowFigure } from '@misoto22/folio/diagrams'

/**
 * A process that can go round again. The edge back from the author carries role
 * return, which gives it an open arrowhead, so a reader sees the loop close
 * without tracing it. The group draws a frame round the two steps an editor
 * owns. The key names a dashed line “If it fails” when every dashed line is an
 * error, and the spec can rename any entry, as this one does.
 */
export function Example() {
  return (
    <WorkflowFigure
      spec={{
        meta: {
          title: 'How a story gets published',
          subtitle: 'An editor reads it, and sometimes it goes back.',
          legend: { entries: { emphasis: { label: 'Straight through' }, dashed: { label: 'Needs another draft' }, default: { label: 'Comes back' } } },
        },
        lanes: [
          { id: 'desk', label: 'Desk' },
          { id: 'writer', label: 'Writer' },
        ],
        groups: [{ id: 'edit', label: 'The editor decides', lane: 'desk', fromCol: 1, toCol: 2 }],
        nodes: [
          { id: 'draft', lane: 'desk', col: 0, label: 'Draft arrives', sublabel: '1,400 words' },
          { id: 'read', lane: 'desk', col: 1, label: 'First read', sublabel: 'Within a day' },
          { id: 'print', lane: 'desk', col: 2, label: 'Publish', sublabel: 'Thursday, 7 am' },
          { id: 'rework', lane: 'writer', col: 1, label: 'Rework', sublabel: 'Notes in the margin' },
        ],
        mainPath: ['draft', 'read', 'print'],
        edges: [
          { id: 'a', from: 'draft', to: 'read' },
          { id: 'b', from: 'read', to: 'print', label: 'Approved' },
          { id: 'c', from: 'read', to: 'rework', label: 'Not yet', role: 'branch', variant: 'dashed' },
          { id: 'd', from: 'rework', to: 'read', label: 'New draft', role: 'return' },
        ],
      }}
    />
  )
}
