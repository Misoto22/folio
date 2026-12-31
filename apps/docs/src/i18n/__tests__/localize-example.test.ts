import { describe, expect, it } from 'vitest'
import { localizeExample, phrasesIn } from '../../../scripts/localize-example.mjs'
import { speakChinese } from '../../../scripts/zh-labels.mjs'

const example = (jsx: string) => `import { DatePicker } from '@misoto22/folio'\n\nexport function Example() {\n  return (\n    ${jsx}\n  )\n}\n`

describe('an example in Chinese', () => {
  it('swaps whole pieces of copy, wrapped or not', () => {
    expect(localizeExample('<p>Two\n  words</p>', { 'Two words': '两个词' }, 'x')).toBe('<p>两个词</p>')
  })

  it('does not take an apostrophe inside a word for the end of a phrase', () => {
    expect(phrasesIn("<p>The platform's own</p>", { 'The platform': '平台' })).toEqual({})
  })

  it('renames a series and the key its colour is found by together', () => {
    const source = "const DATA = [{ name: 'x', Orders: 3 }]\nconst CONFIG = { Orders: { label: 'Orders' } }"
    expect(localizeExample(source, { Orders: '订单' }, 'x')).toBe(
      "const DATA = [{ name: 'x', '订单': 3 }]\nconst CONFIG = { '订单': { label: '订单' } }",
    )
  })

  it('refuses a phrase the example no longer has', () => {
    expect(() => localizeExample('<p>New</p>', { Old: '旧' }, 'Thing/01')).toThrow('Thing/01')
  })

  it('passes the words the package would have said in English', () => {
    const said = speakChinese(example('<DatePicker label="日期" />'))
    expect(said).toContain('placeholder="选择日期"')
    expect(said).toContain('locale={zhCN}')
    expect(said).toContain("import { zhCN } from 'react-day-picker/locale'")
    expect(said).not.toContain('clearLabel')
  })

  it('keeps what the example already says, and leaves a tag it has nothing for alone', () => {
    const own = example('<Combobox placeholder="选一台" searchPlaceholder="搜" emptyMessage="无" onX={(a) => a > 1} />')
    expect(speakChinese(own)).toBe(own)
  })

  it('swaps the labels of the shortcuts and imports the list they come from', () => {
    const said = speakChinese(example('<DatePicker label="日期" presets />'))
    expect(said).toContain('presets={DATE_PRESETS.map(')
    expect(said).toMatch(/import \{ DATE_PRESETS, DatePicker \} from '@misoto22\/folio'/)
  })
})
