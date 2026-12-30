import { TBody, TD, TH, THead, TR, Table } from '@misoto22/folio'

const RUNS = Array.from({ length: 24 }, (_, index) => ({
  sha: (0x9a2f41c + index * 7919).toString(16).slice(0, 7),
  branch: index % 4 === 0 ? 'main' : `codex/step-${index}`,
  seconds: 48 + ((index * 37) % 140),
}))

const format = (seconds: number) => `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`

/**
 * stickyHeader needs a bounded height, and maxHeight is where it goes: it lands
 * on the scrolling region around the table, which className cannot reach. A
 * short list stays short and a long one scrolls under its header. In a layout
 * that already fixes the height, a flex column does the same job without it,
 * because the region shrinks to the room it is given.
 */
export function Example() {
  return (
    <div className="w-full max-w-md">
      <Table caption="Every run on this branch" stickyHeader maxHeight="18rem" borders="bordered" density="compact">
        <THead>
          <TR>
            <TH>Commit</TH>
            <TH>Branch</TH>
            <TH align="end">Duration</TH>
          </TR>
        </THead>
        <TBody>
          {RUNS.map((run) => (
            <TR key={run.sha}>
              <TD className="font-mono text-xs">{run.sha}</TD>
              <TD>{run.branch}</TD>
              <TD align="end" className="tabular-nums">
                {format(run.seconds)}
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  )
}
