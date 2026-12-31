import { lawCopy, PAGE_ZH } from '@/i18n/content'
import type { Locale } from '@/i18n/locales'
import { RiForbid2Line } from '@remixicon/react'
import { PageIntro } from '@/components/PageIntro'
import { RichText } from '@/components/Prose'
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
    <div className="w-full">
      <PageIntro
        title={copy?.title ?? 'Principles'}
        summary={
          copy?.summary ??
          'Eight rules. Each one can be switched to its broken self, so you can see what it is for.'
        }
      />

      <div className="folio-laws">
        {LAWS.map((law, index) => {
          const translated = lawCopy(locale, index)
          const title = translated?.title ?? law.title
          return (
            <article key={law.n} className="folio-law">
              <div data-reveal="" className="flex flex-col gap-5">
                <span aria-hidden className="folio-law-number font-heading">{Number(law.n)}</span>
                <h2 id={`law-${law.n}`} className="folio-loud m-0 scroll-mt-(--scroll-offset) font-heading font-semibold text-balance text-(--ink)">
                  {title}
                </h2>
                <p className="m-0 max-w-(--w-reading) text-body text-pretty text-(--ink-2)">
                  <RichText text={translated?.body ?? law.body} />
                </p>
                <p className="m-0 flex max-w-(--w-reading) items-start gap-2.5 text-body text-(--ink)">
                  <RiForbid2Line size={18} aria-hidden className="mt-0.5 shrink-0 text-(--danger)" />
                  <span>
                    <span className="sr-only">{copy?.rulesOut ?? 'Rules out'}: </span>
                    {translated?.rules_out ?? law.rules_out}
                  </span>
                </p>
              </div>
              <div data-reveal="" className="min-w-0">
                <LawDemo n={law.n} title={title} />
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
