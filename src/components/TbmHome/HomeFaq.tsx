import { ArrowLeft, ChevronDown, HelpCircle } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { homeFaq, homeTrustCopy } from './home-trust-data'
import styles from './trust.module.css'

export function HomeFaq({ locale }: { locale: Locale }) {
  const t = homeTrustCopy[locale] ?? homeTrustCopy.fa
  const items = homeFaq[locale] ?? homeFaq.fa
  const digitLocale = locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US'
  const format = (value: number) =>
    new Intl.NumberFormat(digitLocale, { minimumIntegerDigits: 2 }).format(value)

  return (
    <section className={styles.faqSection} aria-labelledby="home-faq-title">
      <div className={styles.faqLayout}>
        <div className={styles.faqIntro} data-motion="reveal">
          <p className={styles.eyebrow}>
            <HelpCircle size={15} aria-hidden="true" />
            {t.faqEyebrow}
          </p>
          <h2 id="home-faq-title">{t.faqTitle}</h2>
          <p>{t.faqIntro}</p>
          <Link className={styles.outlineButton} href="/faq">
            {t.faqLink}
            <ArrowLeft size={15} />
          </Link>
        </div>

        <div className={styles.faqList} data-motion="stagger">
          {items.map((item, i) => (
            <details className={styles.faqItem} name="home-faq" key={item.q}>
              <summary>
                <span className={styles.faqNumber}>{format(i + 1)}</span>
                <span className={styles.faqQuestion}>{item.q}</span>
                <ChevronDown className={styles.faqChevron} size={18} aria-hidden="true" />
              </summary>
              <p className={styles.faqAnswer}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
