import type { Locale } from '@/i18n/locales'

const en = {
  view: 'Show it',
  kept: 'Kept',
  broken: 'Broken',
  order: 'Order 2041',
  buyer: 'Ines Roy, Lisbon',
  lamp: 'Table lamp',
  carafe: 'Stone carafe',
  delivery: 'Delivery',
  total: 'Total',
  prices: { lamp: '$148', carafe: '$64', delivery: 'Free', total: '$212' },
  arrives: 'Arrives tomorrow',
  note: 'We will write when it leaves the shop. It fits through a letterbox slot of 40 cm.',
  small: 'Free returns for 30 days',
  states: ['Delivered', 'Delayed', 'Refused'],
  heading: 'Orders',
  sub: 'This week',
  pay: 'Pay $212',
  later: 'Save for later',
  gift: 'Add a gift note',
  bag: 'Your bag',
}

export type LawCopy = typeof en

/** What the small shop behind each law says. */
export const LAW_COPY: Record<Locale, LawCopy> = {
  en,
  zh: {
    view: '看看效果',
    kept: '守规则',
    broken: '犯规',
    order: '订单 2041',
    buyer: 'Ines Roy，里斯本',
    lamp: '台灯',
    carafe: '粗陶水瓶',
    delivery: '配送',
    total: '合计',
    prices: { lamp: '$148', carafe: '$64', delivery: '免费', total: '$212' },
    arrives: '明天送到',
    note: '离开店里时会写信告诉你。包裹高 40 厘米，放得进普通信箱。',
    small: '30 天内免费退货',
    states: ['已送达', '有延误', '被拒收'],
    heading: '订单',
    sub: '本周',
    pay: '支付 $212',
    later: '留着以后买',
    gift: '附一张贺卡',
    bag: '购物袋',
  },
}
