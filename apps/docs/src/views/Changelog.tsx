import { changelogText } from '@/i18n/changelog'
import { PAGE_ZH } from '@/i18n/content'
import type { Locale } from '@/i18n/locales'
import { fill, getMessages } from '@/i18n/messages'
import { cn } from '@misoto22/folio'
import { ReleaseMap } from '@/components/ReleaseMap'
import { Fold } from '@/components/Fold'
import { KindMark } from '@/components/KindMark'
import { PageIntro } from '@/components/PageIntro'
import { Prose } from '@/components/Prose'
import changelog from '@/generated/changelog.json'

interface Block {
  kind: 'paragraph' | 'bullet'
  text: string
}
interface Item {
  kind: 'item' | 'paragraph'
  text: string
  /** The pull request the entry shipped in, lifted out of the sentence. */
  pr?: number
  prUrl?: string
  /** The changeset's own body: its paragraphs and its nested list. */
  body?: Block[]
}
interface Section {
  title: string
  items: Item[]
}
interface Release {
  version: string
  date?: string
  sections: Section[]
}

const RELEASES = changelog as Release[]

/**
 * The changelog, read from the package's own `CHANGELOG.md`.
 *
 * Not a second hand-kept "what's new" list. The file that ships with the
 * package and the page a reader lands on are the same words — which is the only
 * arrangement where they cannot disagree, and disagreeing is what a
 * documentation changelog does within two releases.
 *
 * An entry is a headline, an optional body, and the pull request it shipped in.
 * release-please writes one line per merged pull request, so a release-please
 * entry has no body; the bodies below belong to the entries changesets wrote,
 * which stay in the file because release-please prepends above them.
 *
 * THE HEADLINES ARE THE PAGE and those bodies are folded under them. The older
 * entries carry their reasoning, which is the reason to read one and the reason
 * the page could not be scanned: 0.9.0 is two and a half thousand words, and a
 * reader looking for the version that changed `Sidebar` was reading an essay
 * about line boxes on the way past. Folding keeps the argument and gives back
 * the index — and a pull-request title, which is what an entry is now, is short
 * enough that the index needs nothing else done to it.
 */
export function Changelog({ locale }: { locale: Locale }) {
  const t = getMessages(locale)
  const copy = locale === 'zh' ? PAGE_ZH.changelog : undefined
  const latest = RELEASES[0]!
  return (
    <div className="w-full">
      <PageIntro
        title={copy?.title ?? t.nav.changelog}
        summary={
          copy?.summary ??
          'Every entry is what was written when the change was merged, with its pull request beside it.'
        }
      />

      <div className="flex flex-col gap-24 sm:gap-32">
        <div className="folio-stage-glass">
          <div className="folio-over-light folio-on-light flex h-full flex-col justify-between gap-12 p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <p className="folio-release-latest m-0 font-heading font-semibold text-(--ink) tabular-nums">{latest.version}</p>
              <p className="m-0 flex max-w-sm flex-col gap-1 text-body text-(--ink-2)">
                <span className="font-semibold text-(--ink)">{t.changelog.latest}</span>
                {latest.date && dayOf(latest.date, locale)}
              </p>
            </div>
            <ReleaseMap
              label={t.changelog.map}
              releases={RELEASES.map((release) => ({
                version: release.version,
                date: release.date && dayOf(release.date, locale),
                size: release.sections.reduce((sum, section) => sum + section.items.length, 0),
                isMinor: isMinor(release),
              })).reverse()}
            />
          </div>
        </div>

        {months(RELEASES).map(({ month, releases }) => (
          <section key={month ?? 'undated'} className="folio-chapter-grid">
            <h2 className="folio-chapter-name m-0 font-heading font-semibold text-(--ink)">
              {month ? monthOf(month, locale) : t.changelog.undated}
            </h2>
            <div className="flex min-w-0 flex-col gap-14">
              {releases.map((release) => (
                <article key={release.version} id={`v${release.version}`} className="folio-release scroll-mt-(--scroll-offset)" data-minor={isMinor(release) || undefined}>
                  <div className="flex flex-col gap-1">
                    <h3 className="folio-release-version m-0 font-heading font-semibold text-(--ink) tabular-nums">{release.version}</h3>
                    {release.date && <time dateTime={release.date} className="text-meta text-(--ink-3-aa)">{dayOf(release.date, locale)}</time>}
                  </div>
                  <div data-reveal="" className="flex min-w-0 flex-col gap-6">
                    {release.sections.flatMap((section) => section.items.map((item, index) => (
                      <Entry key={`${section.title}-${index}`} item={item} section={section.title} locale={locale} more={fill(t.changelog.more, { count: item.body?.length ?? 0 })} less={t.changelog.less} />
                    )))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

/** `0.24.0` opened something; `0.24.1` corrected it. */
const isMinor = (release: Release) => release.version.endsWith('.0')

/** The releases by month, newest first. One without a date goes with the undated. */
function months(releases: Release[]): { month?: string; releases: Release[] }[] {
  const groups: { month?: string; releases: Release[] }[] = []
  for (const release of releases) {
    const month = release.date?.slice(0, 7)
    const group = groups.find((existing) => existing.month === month)
    if (group) group.releases.push(release)
    else groups.push({ month, releases: [release] })
  }
  return groups
}

/** Dates are days, not moments: read and printed in one zone, or the export and the reader differ. */
const dayOf = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date))
const monthOf = (month: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01`))

/** `website: keep the caption`: the area it touched, and what was done. */
const SCOPE = /^\*\*([\w-]+):\*\*\s*/

function Entry({ item, section, locale, more, less }: { item: Item; section: string; locale: Locale; more: string; less: string }) {
  if (item.kind === 'paragraph') return <Prose text={changelogText(locale, item.text)} />
  const text = changelogText(locale, item.text)
  const scope = SCOPE.exec(text)?.[1]
  return (
    <div className="flex max-w-(--w-reading) gap-4">
      {section && <KindMark kind={section} label={changelogText(locale, section)} />}
      <div className="flex min-w-0 flex-col gap-2">
        <div className="folio-release-line">
          <Prose text={scope ? text.replace(SCOPE, '') : text} className="max-w-none" />
        </div>
        {(scope || item.prUrl) && (
          <p className="m-0 flex items-center gap-3 text-meta text-(--ink-3-aa)">
            {scope && <span>{scope}</span>}
            {item.prUrl && (
              <a href={item.prUrl} target="_blank" rel="noreferrer noopener" className="underline decoration-(--rule-2) underline-offset-4 hover:text-(--ink) hover:decoration-(--ink)">
                #{item.pr}
              </a>
            )}
          </p>
        )}
        {item.body && item.body.length > 0 && (
          <Fold more={more} less={less}>
            {item.body.map((block, index) => (
              <div key={index} className={cn(block.kind === 'bullet' && 'flex gap-2.5')}>
                {block.kind === 'bullet' && <span aria-hidden className="mt-[0.7em] h-px w-2.5 shrink-0 bg-(--rule-2)" />}
                <Prose text={changelogText(locale, block.text)} small className={cn(block.kind === 'bullet' && 'max-w-none')} />
              </div>
            ))}
          </Fold>
        )}
      </div>
    </div>
  )
}
