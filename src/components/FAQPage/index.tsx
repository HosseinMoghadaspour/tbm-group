import { ArrowLeft, ArrowUpLeft, BatteryCharging, Gauge, Headphones, ShieldCheck, Wrench } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import styles from './faq.module.css'

import { faqContent, type FaqPageCopy } from '@/data/faq-content'

const icons = [Gauge, BatteryCharging, Wrench, ShieldCheck]

export function FAQPage({ locale, content }: { locale: Locale; content?: FaqPageCopy | null }) {
  const t = content ?? faqContent[locale] ?? faqContent.fa
  const base = getServerSideURL()
  const canonical = base + '/' + locale + '/faq'
  const items = t.groups.flatMap((group) => group.items)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        '@id': canonical + '#faq',
        url: canonical,
        name: t.title,
        inLanguage: locale,
        mainEntity: items.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.eyebrow, item: canonical },
        ],
      },
    ],
  }

  return (
    <main className={styles.page} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className={styles.hero} data-motion="reveal">
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">{t.home}</Link>
            <ArrowLeft size={13} />
            <span>{t.eyebrow}</span>
          </nav>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1 data-motion="hero">{t.title}</h1>
          <p className={styles.heroIntro}>{t.intro}</p>
        </div>
      </section>

      <div className={styles.content} data-motion="stagger">
        {t.groups.map((group, index) => {
          const Icon = icons[index] ?? Headphones
          return (
            <section className={styles.group} key={group.title}>
              <div className={styles.groupHeading}>
                <span><Icon size={22} /></span>
                <h2>{group.title}</h2>
              </div>
              <div className={styles.faqList}>
                {group.items.map((item) => (
                  <details className={styles.faqItem} key={item.question}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <section className={styles.cta} data-motion="reveal">
        <div>
          <h2>{t.cta}</h2>
          <p>{t.ctaText}</p>
        </div>
        <Link href="/contact#contact-form">{t.contact}<ArrowUpLeft size={17} /></Link>
      </section>
    </main>
  )
}
