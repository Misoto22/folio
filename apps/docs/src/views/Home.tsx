import { Button, Card } from '@misoto22/folio'
import { RiArrowRightLine } from '@remixicon/react'
import Link from 'next/link'
import { FoundationFigure } from '@/components/FoundationFigure'
import { HeadlineSwitch } from '@/components/HeadlineSwitch'
import { HomeBoard } from '@/components/HomeBoard'
import { HomeDials } from '@/components/HomeDials'
import { HomeGroups } from '@/components/HomeGroups'
import { OnLight } from '@/components/HomeLight'
import { HomeMotion } from '@/components/HomeMotion'
import { HomeStart } from '@/components/HomeStart'
import { InstallButton } from '@/components/InstallButton'
import { LazyTemplateThumb } from '@/components/LazyThumbs'
import { SectionHeading } from '@/components/PageIntro'
import { FOUNDATION_ICON } from '@/content/icons'
import { FOUNDATIONS } from '@/content/foundations'
import { COMPONENTS, groupedComponents } from '@/content/registry'
import { TEMPLATE_BY_SLUG } from '@/content/templates'
import { foundationCopy, groupName, PAGE_ZH, templateCopy } from '@/i18n/content'
import { localePath, type Locale } from '@/i18n/locales'
import { fill, getMessages } from '@/i18n/messages'
import { snippet } from '@/lib/docs'

const EN = {
  title: 'Soft Light',
  headline: ['Pieces that', 'feel good to press.'],
  switchLabel: 'The light',
  summary: '{count} React components that share one shape, one motion and one accent colour.',
  browse: 'Browse components',
  board: {
    label: 'Components at work',
    signIn: { title: 'Sign in', note: 'Pick up where you left off.', github: 'Continue with GitHub', or: 'or', email: 'Email', remember: 'Keep me signed in', go: 'Continue' },
    settings: { title: 'Preferences', digest: 'Weekly digest', digestNote: 'Every Monday morning', autosave: 'Autosave', autosaveNote: 'Drafts, as you type', quiet: 'Quiet hours', quietNote: '10 pm to 7 am' },
    visits: { title: 'Visits', note: 'Press a bar to read it.', range: 'Range', week: 'Week', year: 'Year', unit: 'visits' },
    code: { title: 'Enter your code', note: 'Two digits to go.', done: 'That is all four.', verify: 'Verify', verified: 'Verified' },
    calendar: 'Pick a day, month navigation',
    budget: { title: 'Monthly budget', note: 'Warn the team at this amount.', spent: 'Spent so far', left: 'Left this month', day: 'A day' },
    team: { title: 'Team', note: 'Four people can see this project.', role: 'Role', roles: { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' } },
    release: { title: 'Release', note: 'Goes to everyone.', ready: 'Ready', running: 'Deploying', live: 'Live', start: 'Deploy', again: 'Deploy again', progress: 'Rollout', reviewers: 'Reviewers', checks: ['Tests passed', 'Notes written', 'Size within budget'] },
  },
  motion: {
    title: 'Four movements, shared by everything.',
    note: 'A menu and a switch borrow from the same four, so they feel like one hand made them.',
    play: 'Play the tour',
    pause: 'Pause the tour',
    moves: {
      press: { name: 'Press', note: 'It gives under the finger at once, and springs back when you let go.' },
      slide: { name: 'Slide', note: 'One marker travels to the new choice. Nothing blinks out and in.' },
      open: { name: 'Open', note: 'A panel grows from where it was asked for, and leaves faster than it came.' },
      finish: { name: 'Finish', note: 'A tick draws itself, and the bar catches up a moment later.' },
    },
    press: { idle: 'Deploy', busy: 'Deploying', done: 'Live' },
    slide: { label: 'Range', options: ['Day', 'Week', 'Month', 'Year'] },
    open: [
      { title: 'Where does it ship from?', body: 'Our own warehouse, the same day for anything ordered before two.' },
      { title: 'Can I change the size?', body: 'Once, for free, within thirty days.' },
      { title: 'What if it arrives broken?', body: 'Send a photo and the new one leaves that afternoon.' },
    ],
    finish: { label: 'Launch', tasks: ['Write the notes', 'Tag the release', 'Tell the team'] },
  },
  close: { title: 'Start with one button.', note: 'The rest follows when you need it.' },
  dials: {
    title: 'Make it yours with two dials.',
    note: 'Both change real tokens, so everything on this page follows, the board above included.',
    accent: 'Accent',
    corners: 'Corners',
    more: 'All the themes',
  },
  featured: 'Try them here.',
  groups: {
    actions: { save: 'Save', saving: 'Saving', saved: 'Saved', pin: 'Pin', star: 'Star', edit: 'Edit', copy: 'Copy', remove: 'Delete', tools: 'Edit tools' },
    forms: { city: 'City', pick: 'Pick a city', search: 'Search cities', cities: ['Sydney', 'Shanghai', 'Lisbon', 'Kyoto', 'Oslo', 'Montréal'], guests: 'Guests', window: 'A seat by the window' },
    navigation: { trail: ['Home', 'Travel', 'Kyoto'], label: 'Trip', tabs: [{ name: 'Stay', body: 'Two nights in a wooden house by the river.' }, { name: 'Eat', body: 'Breakfast at the market, dinner on the lane.' }, { name: 'Walk', body: 'Up through the gates before the crowds.' }], pages: 'Trips' },
    overlays: { dialog: 'Open a dialog', dialogTitle: 'Send the invitations?', dialogNote: 'Twelve people will get an email.', sheet: 'Side sheet', sheetNote: 'It comes from the edge and leaves faster.', popover: 'Popover', popoverNote: 'It grows from the button that asked for it.', menu: 'More', items: ['Rename', 'Duplicate', 'Delete'], done: 'Email me when it is done' },
    feedback: { title: 'Published', note: 'Everyone can see it now.', undo: 'Dismiss', again: 'Publish again', storage: 'Storage' },
    display: { team: 'The team', tags: ['Design', 'Travel', 'Food'], remove: 'Remove', reset: 'Bring them back', live: 'Live', draft: 'Draft', search: 'Search' },
    surfaces: { label: 'Reading list', items: [{ name: 'On light', note: '8 min' }, { name: 'Small tools', note: '12 min' }, { name: 'A quiet room', note: '5 min' }, { name: 'Paper maps', note: '9 min' }, { name: 'The long way', note: '15 min' }, { name: 'Glass', note: '7 min' }] },
    data: { caption: 'Response times', service: 'Service', time: 'Time', state: 'State', up: 'Good', slow: 'Slow', names: ['Search', 'Checkout', 'Reports', 'Profile'] },
    charts: { title: 'Visitors per month', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], web: 'Desktop', phone: 'Phone' },
    diagrams: { title: 'Releasing a new version', lanes: ['Release', 'If it goes wrong'], steps: { merge: { name: 'Merge', note: 'Gift cards, #482' }, checks: { name: 'Checks', note: '312 tests' }, some: { name: '5% of shoppers', note: 'For ten minutes' }, all: { name: 'Everyone', note: 'v2.14 is live' }, back: { name: 'Back to v2.13', note: 'In one step' }, tell: { name: 'Tell the author', note: 'With the errors' } }, pass: 'All pass', healthy: 'Healthy', errors: 'Errors rise' },
    website: { play: 'Play', pause: 'Pause', tracks: [{ title: 'Morning light', artist: 'The Field Ensemble', seconds: 180 }, { title: 'Low tide', artist: 'Ines Roy', seconds: 224 }, { title: 'Paper boats', artist: 'Leo Park Trio', seconds: 197 }, { title: 'Last tram home', artist: 'The Field Ensemble', seconds: 251 }] },
  },
  start: {
    label: 'What the project runs on',
    more: 'Read the guide',
    paths: {
      usage: { label: 'React', note: 'Import the stylesheet once, then use the parts.' },
      tailwind: { label: 'Tailwind', note: 'Take the token layers and keep your own utilities.' },
      heroui: { label: 'HeroUI', note: 'It wears the app’s own colours and corners.' },
      agent: { label: 'AI agents', note: 'The package explains itself, version by version.' },
    },
    result: { label: 'What it draws', email: 'Email', keep: 'Keep me signed in', go: 'Continue' },
  },
  allComponents: 'All components',
  allTemplates: 'All templates',
  templatesNote: 'Whole screens assembled from the package, with nothing styled specially for them.',
}

/** Each way in: the snippet it copies, and the page with the rest of it. */
const START = [
  { id: 'usage', page: '/foundations/getting-started/' },
  { id: 'tailwind', page: '/foundations/getting-started/#tailwind' },
  { id: 'heroui', page: '/foundations/getting-started/#tailwind' },
  { id: 'agent', page: '/foundations/agents/' },
] as const

const SCREENS = ['dashboard', 'landing']

export function Home({ locale }: { locale: Locale }) {
  const t = getMessages(locale)
  const copy = locale === 'zh' ? PAGE_ZH.home : EN

  return (
    <div className="flex w-full flex-col gap-28 sm:gap-36">
      {/* The landing page's own masthead rather than `PageIntro`, which every
          other route shares: one claim, a switch inside it that proves the
          claim, and the board straight after. */}
      <div className="folio-hero">
        <OnLight className="flex flex-col items-center gap-6 pt-8 text-center sm:pt-16">
          <h1 className="folio-arrive folio-display m-0 max-w-6xl font-heading font-semibold text-balance text-(--ink)">
            {copy.headline[0]} <HeadlineSwitch label={copy.switchLabel} /> {copy.headline[1]}
          </h1>
          <p className="folio-arrive m-0 max-w-xl text-lede text-balance text-(--ink-2) [--step:1]">
            {fill(copy.summary, { count: COMPONENTS.length })}
          </p>
          <div className="folio-arrive flex flex-wrap items-center justify-center gap-3 [--step:2]">
            {/* The icon goes INSIDE the slotted child. `asChild` hands the styles
                to the router's Link and does not inject a Button's own slots into
                it, so an icon written as a sibling would not render at all. */}
            <Button asChild size="lg">
              <Link href={localePath(locale, '/components/')}>
                {copy.browse}
                <RiArrowRightLine size={16} aria-hidden className="rtl:-scale-x-100" />
              </Link>
            </Button>
            <InstallButton command="pnpm add @misoto22/folio" />
          </div>
        </OnLight>
        <HomeBoard copy={copy.board} />
      </div>

      <section className="folio-lazy flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SectionHeading isLoud id="motion">{copy.motion.title}</SectionHeading>
          <p className="m-0 max-w-(--w-reading) text-lede text-(--ink-2)">{copy.motion.note}</p>
        </div>
        <HomeMotion copy={copy.motion} />
      </section>

      <section className="folio-lazy flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SectionTop id="themes" title={copy.dials.title} href={localePath(locale, '/themes/')} more={copy.dials.more} />
          <p className="m-0 max-w-(--w-reading) text-lede text-(--ink-2)">{copy.dials.note}</p>
        </div>
        <HomeDials accent={copy.dials.accent} corners={copy.dials.corners} />
      </section>

      <section className="folio-lazy flex flex-col gap-8">
        <SectionTop
          id="components"
          title={copy.featured}
          href={localePath(locale, '/components/')}
          more={copy.allComponents}
        />
        <HomeGroups
          copy={copy.groups}
          groups={groupedComponents().map(({ group, entries }) => ({
            group,
            label: groupName(locale, group),
            count: String(entries.length),
            href: localePath(locale, `/components/#${group.toLowerCase()}`),
          }))}
        />
      </section>

      <section className="folio-lazy flex flex-col gap-8">
        <SectionHeading isLoud id="install">{t.section.install}</SectionHeading>
        <HomeStart
          label={copy.start.label}
          more={copy.start.more}
          result={copy.start.result}
          paths={START.map(({ id, page }) => ({
            id,
            ...copy.start.paths[id],
            code: snippet(id),
            href: localePath(locale, page),
          }))}
        />
      </section>

      <section className="folio-lazy flex flex-col gap-8">
        <SectionHeading isLoud id="foundations">{t.nav.foundations}</SectionHeading>
        {/* One sheet ruled into ten, rather than ten more cards: they are one
            system. Each is drawn as the thing it governs. */}
        <Card className="grid grid-cols-2 gap-px overflow-hidden bg-(--rule) md:grid-cols-5">
          {FOUNDATIONS.map((page) => {
            const zh = foundationCopy(locale, page.slug)
            const Icon = FOUNDATION_ICON[page.slug]!
            return (
              <Link
                key={page.slug}
                href={localePath(locale, `/foundations/${page.slug}/`)}
                className="group flex flex-col bg-(--raised) transition-colors duration-(--duration-fast) hover:bg-(--paper-2)"
              >
                <FoundationFigure slug={page.slug} />
                <span className="flex items-center gap-2 p-3 text-sm font-medium text-(--ink) sm:px-4">
                  <Icon size={16} aria-hidden className="shrink-0 text-(--ink-3-aa)" />
                  {zh.title ?? page.title}
                </span>
              </Link>
            )
          })}
        </Card>
      </section>

      <section className="folio-lazy flex flex-col gap-8">
        <SectionTop
          id="templates"
          title={t.nav.templates}
          href={localePath(locale, '/templates/')}
          more={copy.allTemplates}
        />
        <p className="m-0 max-w-(--w-reading) text-body text-(--ink-2)">{copy.templatesNote}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {SCREENS.map((slug) => {
            const template = TEMPLATE_BY_SLUG.get(slug)!
            return (
              <Card
                key={slug}
                data-reveal="" data-sheen=""
                interactive
                className="group relative [--radius-panel:var(--radius-lg)]"
              >
                <LazyTemplateThumb templateId={template.id} />
                <h3 className="m-0 px-5 py-4 text-body font-medium text-(--ink)">
                  <Link
                    href={localePath(locale, `/templates/${slug}/`)}
                    className="after:absolute after:inset-0 after:z-1 after:content-['']"
                  >
                    {templateCopy(locale, slug).name ?? template.name}
                  </Link>
                </h3>
              </Card>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="start"
        data-reveal=""
        className="folio-close folio-on-light flex flex-col items-center gap-5 rounded-(--radius-panel) px-6 py-16 text-center sm:py-24"
      >
        <h2 id="start" className="folio-display m-0 max-w-3xl scroll-mt-(--scroll-offset) font-heading font-semibold text-balance">
          {copy.close.title}
        </h2>
        <p className="m-0 text-lede text-(--ink-2)">{copy.close.note}</p>
        <InstallButton command="pnpm add @misoto22/folio" />
      </section>
    </div>
  )
}

/** A section's heading with the way on to all of it at the other end of the line. */
function SectionTop({ id, title, href, more }: { id: string; title: string; href: string; more: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <SectionHeading isLoud id={id}>{title}</SectionHeading>
      <Button asChild size="sm" variant="secondary">
        <Link href={href}>
          {more}
          <RiArrowRightLine size={14} aria-hidden className="rtl:-scale-x-100" />
        </Link>
      </Button>
    </div>
  )
}
