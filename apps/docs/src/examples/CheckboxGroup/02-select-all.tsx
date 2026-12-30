import { Checkbox, CheckboxGroup, CheckboxGroupAll } from '@misoto22/folio'

const REPOSITORIES = ['folio', 'website', 'notes']

/**
 * The first row reports on the ones below: ticked, clear, or a dash for some of
 * them. It is told which values it stands for rather than finding them out, so
 * the dash is already there in the server's HTML, and so a repository the
 * reader may not touch can be left out. The archive below is one: select
 * everything, clear it again, and its tick does not move.
 */
export function Example() {
  return (
    <CheckboxGroup label="Back up" defaultValue={['folio', 'archive']}>
      <CheckboxGroupAll values={REPOSITORIES}>Every repository</CheckboxGroupAll>
      <div className="ms-2 flex flex-col gap-2.5 border-s border-(--rule-2) ps-5">
        {REPOSITORIES.map((name) => (
          <Checkbox key={name} value={name}>
            {name}
          </Checkbox>
        ))}
        <Checkbox value="archive" disabled>
          archive
        </Checkbox>
      </div>
    </CheckboxGroup>
  )
}
