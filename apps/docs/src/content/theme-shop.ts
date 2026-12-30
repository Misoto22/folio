import type { Locale } from '@/i18n/locales'

/**
 * Halden, the shop the themes page is drawn with: a small maker of desk
 * objects. Invented for this site, and written in both of its languages, so a
 * reader judges a theme on words they can read.
 */

/** What the shop sells. The first three are rendered in `public/shop/`. */
export const PRODUCTS = [
  { id: 'lamp', price: 148 },
  { id: 'speaker', price: 232 },
  { id: 'carafe', price: 54 },
] as const
export type ProductId = (typeof PRODUCTS)[number]['id']

export const DELIVERY = { standard: 0, express: 12 } as const
export type Delivery = keyof typeof DELIVERY

/** The last six months, by channel, in dollars. */
export const SALES = [
  { online: 12400, shop: 5200 },
  { online: 14100, shop: 5600 },
  { online: 13200, shop: 6400 },
  { online: 16800, shop: 6100 },
  { online: 15900, shop: 7300 },
  { online: 18200, shop: 7800 },
]

export type OrderState = 'packed' | 'sent' | 'late'
export type Item = ProductId | 'tray'

export const ORDERS: { id: string; buyer: string; item: Item; total: number; state: OrderState }[] = [
  { id: '4417', buyer: 'Ines Roy', item: 'lamp', total: 148, state: 'packed' },
  { id: '4416', buyer: 'Kai Jones', item: 'speaker', total: 232, state: 'sent' },
  { id: '4415', buyer: 'Mina Hart', item: 'carafe', total: 54, state: 'late' },
  { id: '4414', buyer: 'Leo Park', item: 'tray', total: 38, state: 'sent' },
  { id: '4413', buyer: 'Ada Lin', item: 'lamp', total: 296, state: 'sent' },
]

const EN = {
  label: 'A shop, in this theme',
  product: {
    badge: 'New',
    pick: 'Product',
    names: { lamp: 'Halden lamp', speaker: 'Shelf speaker', carafe: 'Stoneware carafe' },
    pitches: {
      lamp: 'An opal shade on a slim brass stem. The blue button dims it.',
      speaker: 'A woven front and one knob. It plays, and it looks well switched off.',
      carafe: 'Glazed inside and out, with a cup that keeps it company.',
    },
    quantity: 'Quantity',
    add: 'Add to bag',
    added: 'Added',
    save: 'Save for later',
    facts: ['Ships tomorrow', '30 days to change your mind'],
  },
  checkout: {
    title: 'Checkout',
    pay: 'Pay with',
    card: 'Card',
    wallet: 'Wallet',
    walletNote: 'You confirm in your wallet, on your phone.',
    number: 'Card number',
    expiry: 'Expiry',
    code: 'Code',
    delivery: 'Delivery',
    standard: 'Standard, 3 to 5 days',
    express: 'Express, tomorrow',
    free: 'Free',
    total: 'Total',
    submit: 'Pay',
  },
  sales: { title: 'Sales', note: 'Last six months', change: '12% up on the six before', online: 'Online', shop: 'In the shop' },
  goal: { title: 'July goal', note: 'Nine days left', reached: 'of the goal', of: '$26,000 of $32,000', rows: { lamp: 'Lamps', speaker: 'Speakers', carafe: 'Carafes' } },
  orders: {
    title: 'Orders',
    search: 'Search orders',
    clear: 'Clear the search',
    empty: 'No order matches.',
    columns: { order: 'Order', buyer: 'Buyer', item: 'Item', total: 'Total', state: 'Status' },
    items: { lamp: 'Halden lamp', speaker: 'Shelf speaker', carafe: 'Stoneware carafe', tray: 'Oak tray' },
    states: { packed: 'Packed', sent: 'Sent', late: 'Running late' },
  },
  calendar: { title: 'Pick-up day', nav: 'Pick-up day, month navigation' },
  team: { title: 'Team', invite: 'Invite', role: 'Role', roles: { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' } },
  settings: {
    title: 'Notifications',
    rows: [
      { name: 'New orders', note: 'As they come in' },
      { name: 'Low stock', note: 'Under ten left' },
      { name: 'Weekly summary', note: 'Mondays at nine' },
    ],
    volume: 'Sound',
  },
  chat: {
    title: 'Ines Roy',
    note: 'About order 4417',
    log: 'Messages with Ines Roy',
    messages: ['Can I add a second one?', 'You can. It is packed, not sent. I have put it in the same box.', 'That was quick. Thank you!'],
    write: 'Write a reply',
    send: 'Send',
  },
}

export type ThemeShopCopy = typeof EN

const ZH: ThemeShopCopy = {
  label: '一家店，穿着这套主题',
  product: {
    badge: '新品',
    pick: '商品',
    names: { lamp: 'Halden 台灯', speaker: '书架音箱', carafe: '粗陶水瓶' },
    pitches: {
      lamp: '乳白灯罩，细细的黄铜灯杆。按一下蓝色按钮就能调暗。',
      speaker: '织布面网，一个旋钮。能放歌，关着也好看。',
      carafe: '里外都上了釉，还配一只杯子作伴。',
    },
    quantity: '数量',
    add: '加入购物袋',
    added: '已加入',
    save: '先收藏',
    facts: ['明天发货', '30 天内可退'],
  },
  checkout: {
    title: '结账',
    pay: '付款方式',
    card: '银行卡',
    wallet: '钱包',
    walletNote: '在手机钱包里确认付款。',
    number: '卡号',
    expiry: '有效期',
    code: '安全码',
    delivery: '配送',
    standard: '标准，3 到 5 天',
    express: '加急，明天到',
    free: '免费',
    total: '合计',
    submit: '支付',
  },
  sales: { title: '销售额', note: '最近六个月', change: '比前六个月多 12%', online: '线上', shop: '门店' },
  goal: { title: '七月目标', note: '还剩九天', reached: '已完成', of: '$26,000 / $32,000', rows: { lamp: '台灯', speaker: '音箱', carafe: '水瓶' } },
  orders: {
    title: '订单',
    search: '搜索订单',
    clear: '清空搜索',
    empty: '没有匹配的订单。',
    columns: { order: '订单', buyer: '买家', item: '商品', total: '金额', state: '状态' },
    items: { lamp: 'Halden 台灯', speaker: '书架音箱', carafe: '粗陶水瓶', tray: '橡木托盘' },
    states: { packed: '已打包', sent: '已寄出', late: '有延误' },
  },
  calendar: { title: '取货日期', nav: '取货日期，切换月份' },
  team: { title: '团队', invite: '邀请', role: '角色', roles: { owner: '所有者', editor: '可编辑', viewer: '仅查看' } },
  settings: {
    title: '通知',
    rows: [
      { name: '新订单', note: '有就提醒' },
      { name: '库存不足', note: '少于十件时' },
      { name: '每周小结', note: '周一早上九点' },
    ],
    volume: '音量',
  },
  chat: {
    title: 'Ines Roy',
    note: '关于订单 4417',
    log: '和 Ines Roy 的对话',
    messages: ['现在还能再加一盏吗？', '可以，已经打包但还没寄出，我放进同一个箱子了。', '好快，谢谢！'],
    write: '写回复',
    send: '发送',
  },
}

export const themeShopCopy = (locale: Locale): ThemeShopCopy => (locale === 'zh' ? ZH : EN)
