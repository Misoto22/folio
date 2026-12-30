import { lawCopy, PAGE_ZH } from '@/i18n/content'
import type { Locale } from '@/i18n/locales'
import { SURFACE_CARD, cn } from '@misoto22/folio'
import { PageIntro } from '@/components/PageIntro'
import { LAWS } from '@/content/principles'
import { LawDemo } from '@/components/LawDemo'

/**
 * The rules, and — more usefully — what each one FORBIDS.
 *
 * A principle that only says what to aim for settles no argument. Each of these
 * is written so that a specific piece of work can be shown to violate it.
 */

export function Principles({ locale }: { locale: Locale }) {
  const copy = locale === 'zh' ? PAGE_ZH.principles : undefined
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 xl:max-w-[70rem]">
      <PageIntro
        eyebrow={locale === 'zh' ? '开始' : 'Start'}
        title={copy?.title ?? 'Principles'}
        summary={
          copy?.summary ??
          'Eight rules, each written so that a specific piece of work can be shown to break it. A principle that only says what to aim for settles no argument.'
        }
        crumbs={[{ label: copy?.title ?? 'Principles' }]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {LAWS.map((law, index) => {
          const translated = lawCopy(locale, index)
          return (
            <article
              key={law.n}
              data-reveal=""
              data-sheen=""
              className={cn('flex min-w-0 flex-col overflow-hidden', SURFACE_CARD, 'rounded-(--radius-lg)')}
            >
              <div className="flex flex-col gap-3 p-6">
                <h2 className="m-0 flex items-baseline gap-3 font-heading text-[length:var(--fs-item)] font-semibold text-(--ink)">
                  <span className="mono-meta font-normal text-(--ink-3-aa)">{law.n}</span>
                  {translated?.title ?? law.title}
                </h2>
                <p className="m-0 max-w-(--w-reading) text-body text-(--ink-2)">
                  {translated?.body ?? law.body}
                </p>
                <p className="m-0 max-w-(--w-reading) border-s border-(--rule-2) ps-4 text-meta leading-relaxed text-(--ink-3-aa)">
                  <span className="eyebrow">{copy?.rulesOut ?? 'Rules out'}</span>
                  <br />
                  {translated?.rules_out ?? law.rules_out}
                </p>
              </div>
              {/* Seen first and argued second, though it reads after its heading.
                  Built only from the primitives
                  the laws were written against: a rule illustrated with a
                  component added later to satisfy it argues in a circle. */}
              <div className="folio-stage order-first flex flex-1 items-center justify-center border-b border-(--rule) px-5 py-8">
                <LawDemo n={law.n} />
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
