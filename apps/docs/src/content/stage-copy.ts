import type { Locale } from '@/i18n/locales'

const en = {
  start: { command: 'pnpm add @misoto22/folio', steps: ['Installed', 'Stylesheet imported', 'First component on the page'], title: 'Send an invite', email: 'Email', digest: 'Weekly digest', go: 'Invite', done: 'Invited' },
  colour: { bands: 'Colours by role', repaint: 'Repaint the site', accents: {} as Record<string, string> },
  typography: { sample: 'Rag', faces: { heading: 'Headings', sans: 'Text', mono: 'Code' }, label: 'Face', cap: 'cap height', x: 'x-height', base: 'baseline', ladder: 'The same line, five steps' },
  space: { label: 'Room inside the card', title: 'Table lamp', note: 'Opal glass on a brass stem.', price: '$148', add: 'Add to bag' },
  shape: { gap: 'Gap between edges', rule: 'inner = outer − gap', outer: 'Outer' },
  elevation: { layers: ['The page', 'A card', 'A panel', 'A dialog'], label: 'Layers' },
  motion: { label: 'Curve', time: 'time', travel: 'travel' },
  choosing: {
    label: 'What has to happen?',
    asks: [
      { slug: 'alert-dialog', ask: 'It must be answered first' },
      { slug: 'sheet', ask: 'It needs a lot of room' },
      { slug: 'popover', ask: 'Two small settings, right here' },
      { slug: 'dropdown-menu', ask: 'A few actions on one thing' },
      { slug: 'command', ask: 'Anything, from anywhere' },
      { slug: 'tooltip', ask: 'Just a name for an icon' },
    ],
  },
  agents: { ask: 'Make me a sign-in form.', steps: ['npx @misoto22/folio docs --installed', 'npx @misoto22/folio docs Field', 'npx @misoto22/folio docs Button'], reply: 'Built from the version you have installed.', title: 'Sign in', email: 'Email', keep: 'Keep me signed in', go: 'Continue' },
}

export type StageCopy = typeof en

/** What the live picture at the top of each foundation page says. */
export const STAGE_COPY: Record<Locale, StageCopy> = {
  en,
  zh: {
    start: { command: 'pnpm add @misoto22/folio', steps: ['装好了', '引入样式表', '第一个组件上了页面'], title: '发出邀请', email: '邮箱', digest: '每周摘要', go: '邀请', done: '已邀请' },
    colour: { bands: '按用途分的颜色', repaint: '给整个网站换色', accents: { blue: '蓝', ink: '墨', clay: '陶土', forest: '森林', cobalt: '钴蓝', moss: '苔绿', plum: '梅紫', ember: '余烬' } },
    typography: { sample: 'Rag', faces: { heading: '标题', sans: '正文', mono: '代码' }, label: '字体', cap: '大写高度', x: '小写高度', base: '基线', ladder: '同一行字，五档大小' },
    space: { label: '卡片里留多少空', title: '台灯', note: '乳白玻璃罩，黄铜灯杆。', price: '$148', add: '加入购物袋' },
    shape: { gap: '两层边之间的距离', rule: '里层 = 外层 − 间距', outer: '外层' },
    elevation: { layers: ['页面', '卡片', '面板', '对话框'], label: '层次' },
    motion: { label: '曲线', time: '时间', travel: '位移' },
    choosing: {
      label: '现在要发生什么？',
      asks: [
        { slug: 'alert-dialog', ask: '必须先回答才能继续' },
        { slug: 'sheet', ask: '内容多，需要地方' },
        { slug: 'popover', ask: '就在这里调两个设置' },
        { slug: 'dropdown-menu', ask: '对一样东西做几个操作' },
        { slug: 'command', ask: '在哪里都能做任何事' },
        { slug: 'tooltip', ask: '只是告诉你图标叫什么' },
      ],
    },
    agents: { ask: '帮我做一个登录表单。', steps: ['npx @misoto22/folio docs --installed', 'npx @misoto22/folio docs Field', 'npx @misoto22/folio docs Button'], reply: '按你装的这个版本写的。', title: '登录', email: '邮箱', keep: '保持登录', go: '继续' },
  },
}
