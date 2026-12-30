import {
  RiAccessibilityLine,
  RiArticleLine,
  RiDashboardLine,
  RiDownloadLine,
  RiEmotionLine,
  RiFilter3Line,
  RiFontSize,
  RiHistoryLine,
  RiHome5Line,
  RiKanbanView,
  RiLoginBoxLine,
  RiMoneyDollarCircleLine,
  RiPagesLine,
  RiPaintFill,
  RiProfileLine,
  RiRobot2Line,
  RiRouteLine,
  RiRulerLine,
  RiScales3Line,
  RiSettings3Line,
  RiShape2Line,
  RiSidebarFoldLine,
  RiSpace,
  RiStackshareLine,
  RiSwap2Line,
  RiTerminalBoxLine,
  RiToggleLine,
  RiBarChartBoxLine,
  RiBookOpenLine,
  RiBracesLine,
  RiCompass3Line,
  RiCursorLine,
  RiFileTextLine,
  RiFlowChart,
  RiFocus3Line,
  RiGlobalLine,
  RiInputField,
  RiKeyboardLine,
  RiLayout2Line,
  RiLayoutMasonryLine,
  RiLightbulbLine,
  RiLinksLine,
  RiListCheck2,
  RiNotification3Line,
  RiPaletteLine,
  RiPlayCircleLine,
  RiPuzzleLine,
  RiShapesLine,
  RiStackLine,
  RiStickyNoteLine,
  RiTableLine,
  RiContrast2Line,
  type RemixiconComponentType,
} from '@remixicon/react'
import type { ComponentGroup } from './registry'
import type { SectionId } from './sections'

/**
 * The site's icon vocabulary: one glyph per thing a reader navigates by.
 *
 * Kept in one place so a group, a section or a heading draws the same mark in
 * the masthead, the rail, the index and the page — an icon that changes
 * between the sidebar and the page title is two icons, and a reader stops
 * trusting either.
 *
 * Icons carry no colour of their own. Every tile that holds one is painted by
 * `IconTile` from the role tokens: the accent for the current thing, a neutral
 * fill for the rest. Hue is reserved for charts and for state.
 */
export const SECTION_ICON: Record<SectionId, RemixiconComponentType> = {
  docs: RiBookOpenLine,
  components: RiShapesLine,
  templates: RiLayout2Line,
  themes: RiContrast2Line,
}

/** The guide's foundations section, which is its own tab in the masthead. */
export const FOUNDATIONS_ICON: RemixiconComponentType = RiPaletteLine

export const GROUP_ICON: Record<ComponentGroup, RemixiconComponentType> = {
  Actions: RiCursorLine,
  Forms: RiInputField,
  Navigation: RiCompass3Line,
  Overlays: RiStackLine,
  Feedback: RiNotification3Line,
  Display: RiLayoutMasonryLine,
  Surfaces: RiFileTextLine,
  Data: RiTableLine,
  Charts: RiBarChartBoxLine,
  Diagrams: RiFlowChart,
  Website: RiGlobalLine,
}

/**
 * Each heading on a component page, by its anchor id.
 *
 * The contents rail and the heading itself draw the same glyph, so a reader
 * who spots "Keyboard" in the rail finds the same mark where it lands.
 */
export const HEADING_ICON: Record<string, RemixiconComponentType> = {
  examples: RiPlayCircleLine,
  usage: RiLightbulbLine,
  notes: RiStickyNoteLine,
  anatomy: RiFocus3Line,
  'best-practices': RiListCheck2,
  parts: RiPuzzleLine,
  reexports: RiLinksLine,
  types: RiBracesLine,
  keyboard: RiKeyboardLine,
  accessibility: RiAccessibilityLine,
  related: RiLinksLine,
  props: RiListCheck2,
}

/** Each page of the guide and the foundations, by slug. */
export const FOUNDATION_ICON: Record<string, RemixiconComponentType> = {
  'getting-started': RiDownloadLine,
  colour: RiPaintFill,
  typography: RiFontSize,
  space: RiSpace,
  shape: RiShape2Line,
  elevation: RiStackLine,
  icons: RiEmotionLine,
  motion: RiSwap2Line,
  choosing: RiRouteLine,
  agents: RiRobot2Line,
}

/** The pages with no slug of their own to be keyed by. */
export const PAGE_ICON = {
  overview: RiHome5Line,
  principles: RiScales3Line,
  changelog: RiHistoryLine,
} satisfies Record<string, RemixiconComponentType>

/** The home page's sections, which are not headings any other page has. */
export const HOME_ICON = {
  install: RiTerminalBoxLine,
  foundations: RiRulerLine,
  tailwind: RiPuzzleLine,
  agents: RiRobot2Line,
} satisfies Record<string, RemixiconComponentType>

export const TEMPLATE_ICON: Record<string, RemixiconComponentType> = {
  dashboard: RiDashboardLine,
  'activity-board': RiKanbanView,
  landing: RiPagesLine,
  blog: RiArticleLine,
  architecture: RiStackshareLine,
  post: RiFileTextLine,
  settings: RiSettings3Line,
  'login-card': RiLoginBoxLine,
  'table-filter': RiFilter3Line,
  'form-wizard': RiListCheck2,
  'detail-page': RiProfileLine,
  states: RiToggleLine,
  'docs-shell': RiSidebarFoldLine,
  pricing: RiMoneyDollarCircleLine,
}
