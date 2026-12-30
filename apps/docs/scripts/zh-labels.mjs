/**
 * The words the package supplies itself — a dialog's Cancel, a picker's
 * placeholder — in Chinese, for the examples a Chinese reader sees. They are
 * written into the example as the props a Chinese app would pass, so the code
 * under a preview is also the code that produces it.
 */
const CALENDAR = {
  locale: '{zhCN}',
  monthPanelLabel: '年和月',
  yearPanelLabel: '年份',
  previousYearLabel: '上一年',
  nextYearLabel: '下一年',
  earlierYearsLabel: '更早的年份',
  laterYearsLabel: '更晚的年份',
}

/** A list of shortcuts with only its labels replaced. */
const shortcuts = (list, labels) =>
  `{${list}.map((preset, i) => ({ ...preset, label: [${labels.map((label) => `'${label}'`).join(', ')}][i]! }))}`

const DATES = shortcuts('DATE_PRESETS', ['今天', '明天', '一周后', '一个月后'])
const RANGES = shortcuts('RANGE_PRESETS', ['最近 7 天', '最近 30 天', '最近 90 天', '最近 12 个月', '本月至今', '今年至今'])

const EXPORT_MENU = `{{
  export: '导出',
  image: '图片',
  vector: '矢量',
  share: '分享',
  shareCard: '分享卡片',
  png: '无损，2 倍清晰度',
  jpeg: '体积小，铺在纸色上',
  webp: '更小，用于现代浏览器',
  svg: '可编辑，颜色已写入',
}}`

const LABELS = {
  Alert: { closeLabel: '关闭' },
  AlertDialogContent: { cancelLabel: '取消' },
  Autocomplete: { emptyMessage: '没有匹配的选项。', loadingMessage: '加载中…', clearLabel: '清除' },
  Calendar: CALENDAR,
  CodeBlock: { copyLabel: '复制代码', copiedLabel: '已复制' },
  ColorPicker: { hueLabel: '色相', opacityLabel: '不透明度' },
  Combobox: {
    placeholder: '请选择…',
    searchPlaceholder: '搜索…',
    emptyMessage: '没有匹配的选项。',
    loadingMessage: '加载中…',
    clearLabel: '清除选择',
  },
  DatePicker: { placeholder: '选择日期', clearLabel: '清除日期', openLabel: '打开日历', locale: '{zhCN}' },
  DateRangePicker: {
    placeholder: '选择日期范围',
    clearLabel: '清除日期',
    openLabel: '打开日历',
    startLabel: '开始日期',
    endLabel: '结束日期',
    locale: '{zhCN}',
    presets: RANGES,
  },
  DiagramExportMenu: { labels: EXPORT_MENU },
  DialogContent: { closeLabel: '关闭' },
  Link: { newTabLabel: '在新标签页打开' },
  NumberField: { decrementLabel: '减少', incrementLabel: '增加' },
  Pagination: {
    previousLabel: '上一页',
    nextLabel: '下一页',
    pageLabel: '{(page) => `第 ${page} 页`}',
    statusLabel: '{(page, pageCount) => `第 ${page} 页，共 ${pageCount} 页`}',
  },
  PopoverContent: { closeLabel: '关闭' },
  SearchableMenu: { searchPlaceholder: '筛选…', emptyMessage: '没有匹配的操作。' },
  SearchField: { clearLabel: '清除搜索' },
  Select: { placeholder: '请选择…' },
  SheetContent: { closeLabel: '关闭' },
}

/** Props that only mean something beside another one. */
const NEEDS = {
  'Alert.closeLabel': /\bonClose\b/,
  'Autocomplete.clearLabel': /\bclearable\b/,
  'Autocomplete.loadingMessage': /\bloading\b/,
  'Combobox.clearLabel': /\bclearable\b/,
  'Combobox.loadingMessage': /\bloading\b/,
  'DatePicker.clearLabel': /\bclearable\b/,
  'DatePicker.openLabel': /\beditable\b/,
  'DateRangePicker.clearLabel': /\bclearable\b/,
  'DateRangePicker.openLabel': /\beditable\b/,
  'DateRangePicker.startLabel': /\beditable\b/,
  'DateRangePicker.endLabel': /\beditable\b/,
  'Link.newTabLabel': /\b(external|newTab|target)\b/,
}

/** Where an opening tag ends: the first `>` outside braces and quotes. */
function tagEnd(source, from) {
  let depth = 0
  let quote = ''
  for (let at = from; at < source.length; at++) {
    const char = source[at]
    if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === '`' || (char === "'" && depth > 0)) quote = char
    else if (char === '{') depth++
    else if (char === '}') depth--
    else if (char === '>' && depth === 0) return at
  }
  throw new Error('An opening tag never closes')
}

/** The attributes a tag sets itself, without what is nested in their values. */
function ownAttributes(tag) {
  let depth = 0
  return [...tag].filter((char) => {
    if (char === '{') depth++
    if (char === '}') return --depth, false
    return depth === 0
  }).join('')
}

/** A tag's attributes one by one, cut at the spaces that stand outside any value. */
function splitAttributes(tag) {
  const parts = ['']
  let depth = 0
  let quote = ''
  for (const char of tag) {
    if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === '`' || (char === "'" && depth > 0)) quote = char
    else if (char === '{') depth++
    else if (char === '}') depth--
    if (/\s/.test(char) && depth === 0 && !quote) parts.push('')
    else parts[parts.length - 1] += char
  }
  return parts.filter(Boolean)
}

const attribute = ([name, value]) => (value.startsWith('{') ? `${name}=${value}` : `${name}="${value}"`)

/** Adds a name to the package import, or a line for a name from elsewhere. */
function withImport(source, name, from) {
  const known = new RegExp(`import \\{([^}]*)\\} from '${from}'`)
  const found = known.exec(source)
  if (!found) {
    const first = source.search(/^import /m)
    return `${source.slice(0, first)}import { ${name} } from '${from}'\n${source.slice(first)}`
  }
  if (new RegExp(`\\b${name}\\b`).test(found[1])) return source
  return source.replace(known, (line, names) => line.replace(names, ` ${name},${names}`))
}

/** The example with every word the package would have supplied in English said in Chinese. */
export function speakChinese(source) {
  let text = source
  for (const [component, labels] of Object.entries(LABELS)) {
    const opening = new RegExp(`<${component}(?=[\\s/>])`, 'g')
    for (const { index } of [...text.matchAll(opening)].reverse()) {
      const start = index + component.length + 1
      const end = tagEnd(text, start)
      const tag = text.slice(start, end)
      const own = ownAttributes(tag)
      const missing = Object.entries(labels).filter(
        ([name]) => !new RegExp(`\\b${name}\\b`).test(own) && (NEEDS[`${component}.${name}`]?.test(own) ?? true),
      )
      const written = component === 'DatePicker' ? tag.replace(/(\s)presets(?=[\s/]|$)/, `$1presets=${DATES}`) : tag
      if (missing.length === 0 && written === tag) continue
      const [, attributes, close] = /^([\s\S]*?)\s*(\/?)$/.exec(written)
      const all = [...splitAttributes(attributes), ...missing.map(attribute)]
      const opened = `<${component}`
      const line = text.slice(text.lastIndexOf('\n', index) + 1, index)
      const oneLine = ` ${all.join(' ')}${close && ' /'}`
      const fits = !tag.includes('\n') && !oneLine.includes('\n') && line.length + opened.length + oneLine.length < 100
      const indent = /^ */.exec(line)[0]
      const stacked = all.map((each) => `\n${indent}  ${tag.includes(`\n${indent}  `) ? each : each.replaceAll('\n', `\n${indent}  `)}`)
      text = `${text.slice(0, start)}${fits ? oneLine : `${stacked.join('')}\n${indent}${close}`}${text.slice(end)}`
    }
  }
  if (/\bzhCN\b/.test(text)) text = withImport(text, 'zhCN', 'react-day-picker/locale')
  for (const list of ['DATE_PRESETS', 'RANGE_PRESETS']) {
    if (text.includes(list)) text = withImport(text, list, '@misoto22/folio')
  }
  return text
}
