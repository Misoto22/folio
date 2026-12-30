import type { CalendarLabels, CalendarProps } from '@misoto22/folio'
import { zhCN } from 'react-day-picker/locale/zh-CN'
import type { Locale } from './locales'

/** What a Calendar needs to speak the page's language, chrome included. */
export function calendarLanguage(
  locale: Locale,
  /** Names the month arrows' toolbar, which tells two calendars on a page apart. */
  nav: string,
): CalendarLabels & Pick<CalendarProps, 'locale' | 'labels'> {
  if (locale !== 'zh') return { labels: { labelNav: () => nav } }
  return {
    locale: zhCN,
    labels: { labelNav: () => nav },
    monthPanelLabel: '选择月份',
    yearPanelLabel: '选择年份',
    previousYearLabel: '上一年',
    nextYearLabel: '下一年',
    earlierYearsLabel: '更早的年份',
    laterYearsLabel: '更晚的年份',
  }
}
