import { stripLocale, type Locale } from '@/i18n/locales'
import { BY_SLUG, type ComponentGroup } from './registry'

/** A corner of the table: a render in `public/scenes/`, named for what stands there. */
export type SceneName =
  | 'actions' | 'forms' | 'navigation' | 'overlays' | 'feedback' | 'display'
  | 'surfaces' | 'data' | 'charts' | 'diagrams' | 'website'
  | 'foundations' | 'templates' | 'themes' | 'changelog'

export interface Scene {
  name: SceneName
  /**
   * How far the light turns from the accent, in degrees of hue.
   *
   * An offset, never a colour: the whole site still follows one accent, and a
   * black one turns every scene black.
   */
  hue: number
}

/** Each group of components has its own corner and its own turn of the light. */
export const GROUP_SCENE: Record<ComponentGroup, Scene> = {
  Actions: { name: 'actions', hue: 0 },
  Forms: { name: 'forms', hue: -24 },
  Navigation: { name: 'navigation', hue: -50 },
  Overlays: { name: 'overlays', hue: 24 },
  Feedback: { name: 'feedback', hue: -84 },
  Display: { name: 'display', hue: 62 },
  Surfaces: { name: 'surfaces', hue: 12 },
  Data: { name: 'data', hue: -66 },
  Charts: { name: 'charts', hue: 44 },
  Diagrams: { name: 'diagrams', hue: -36 },
  Website: { name: 'website', hue: 86 },
}

/** What a group is for, in a line: said once, over its picture. */
export const GROUP_LINE: Record<Locale, Record<ComponentGroup, string>> = {
  en: {
    Actions: 'What gets pressed.',
    Forms: 'What gets filled in, picked and corrected.',
    Navigation: 'How a reader gets from here to there.',
    Overlays: 'What opens over the page, and gives it back.',
    Feedback: 'What the product says while it works.',
    Display: 'Names, faces, states and words.',
    Surfaces: 'What things are put on, and folded into.',
    Data: 'Numbers that have to line up.',
    Charts: 'Numbers that have a shape.',
    Diagrams: 'Systems, drawn from a description of them.',
    Website: 'Whole parts of a site, ready to fill.',
  },
  zh: {
    Actions: '用来按下去的。',
    Forms: '用来填写、挑选和改正的。',
    Navigation: '带人从这里走到那里。',
    Overlays: '盖在页面上，用完就还回去。',
    Feedback: '产品在忙的时候说的话。',
    Display: '名字、头像、状态和文字。',
    Surfaces: '用来放东西，也用来收起来。',
    Data: '需要对齐的数字。',
    Charts: '有形状的数字。',
    Diagrams: '写一段描述，画出一个系统。',
    Website: '网站上整块的部分，填进内容就能用。',
  },
}

/** Each page about the system borrows the corner of the table that its subject is on. */
const DOCS_SCENE: Record<string, Scene> = {
  'getting-started': { name: 'actions', hue: 0 },
  choosing: { name: 'overlays', hue: 24 },
  agents: { name: 'feedback', hue: -60 },
  colour: { name: 'display', hue: 0 },
  typography: { name: 'foundations', hue: -24 },
  space: { name: 'data', hue: -84 },
  shape: { name: 'surfaces', hue: 44 },
  elevation: { name: 'overlays', hue: -40 },
  icons: { name: 'navigation', hue: -100 },
  motion: { name: 'forms', hue: 12 },
}

/** The scene a page opens on. The home page has a table of its own. */
export function sceneFor(pathname: string): Scene {
  const path = stripLocale(pathname)
  const slug = /^\/components\/([^/]+)/.exec(path)?.[1]
  const entry = slug ? BY_SLUG.get(slug) : undefined
  if (entry) return GROUP_SCENE[entry.group]
  if (path.startsWith('/components')) return GROUP_SCENE.Forms
  if (path.startsWith('/templates')) return { name: 'templates', hue: 0 }
  if (path.startsWith('/themes')) return { name: 'themes', hue: 0 }
  if (path.startsWith('/changelog')) return { name: 'changelog', hue: 20 }
  const page = /^\/foundations\/([^/]+)/.exec(path)?.[1]
  return (page && DOCS_SCENE[page]) || { name: 'foundations', hue: 0 }
}
