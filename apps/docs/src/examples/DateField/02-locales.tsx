import { DateField, Field } from '@misoto22/folio'

const DAY = new Date(2026, 3, 3)

/**
 * One date in four locales. The order, the separators, the placeholders and the
 * name each part announces all come from Intl, so nothing here is a list to
 * keep up to date. Left alone the field follows the reader's browser; pass
 * locale on a server-rendered page that knows the language, or the first paint
 * is en-US and the parts may swap places once the browser has its say.
 */
export function Example() {
  return (
    <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
      <Field label="Australia">
        <DateField locale="en-AU" defaultValue={DAY} />
      </Field>
      <Field label="United States">
        <DateField locale="en-US" defaultValue={DAY} />
      </Field>
      <Field label="Deutschland">
        <DateField locale="de" />
      </Field>
      <Field label="中国">
        <DateField locale="zh-CN" />
      </Field>
    </div>
  )
}
