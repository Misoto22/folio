import { Meter, TBody, TD, TH, THead, TR, Table } from '@misoto22/folio'

const DISKS = [
  { name: 'photos', used: 91 },
  { name: 'backups', used: 64 },
  { name: 'cache', used: 18 },
]

/**
 * One reading per row, where the column headings already say what the bar is.
 * hideLabel drops the row above the track and keeps the name, the value and the
 * band announced, so the number belongs in a cell of its own beside it.
 */
export function Example() {
  return (
    <Table caption="Disk usage" density="compact">
      <THead>
        <TR>
          <TH>Disk</TH>
          <TH className="w-1/2">Used</TH>
          <TH align="end">Percent</TH>
        </TR>
      </THead>
      <TBody>
        {DISKS.map((disk) => (
          <TR key={disk.name}>
            <TD>{disk.name}</TD>
            <TD className="align-middle">
              <Meter
                hideLabel
                size="sm"
                label={`${disk.name} disk`}
                value={disk.used}
                thresholds={[{ from: 90, tone: 'danger', label: 'Almost full' }]}
              />
            </TD>
            <TD align="end" className="tabular-nums">
              {disk.used}%
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  )
}
