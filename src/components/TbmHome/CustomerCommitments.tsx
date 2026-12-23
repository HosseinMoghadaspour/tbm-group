import { ArrowUpLeft, Headset, Quote, ShieldCheck, Wrench } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { homeCommitments } from './home-trust-data'
import styles from './commitments.module.css'

const icons = [Headset, ShieldCheck, Wrench]

export function CustomerCommitments({ locale }: { locale: Locale }) {
  const t = homeCommitments[locale] ?? homeCommitments.fa

  return (
    <section className={styles.section} aria-labelledby="customer-commitments-title">
      <div className={styles.header} data-motion="reveal">
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h2 id="customer-commitments-title">{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className={styles.grid} data-motion="stagger">
        {t.items.map((item, index) => {
          const Icon = icons[index] ?? ShieldCheck
          return (
            <article className={styles.card} key={item.title}>
              <div className={styles.cardTop}>
                <span className={styles.icon} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <Quote className={styles.quoteMark} size={30} aria-hidden="true" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className={styles.tag}>
                <ShieldCheck size={13} aria-hidden="true" />
                {item.tag}
              </span>
            </article>
          )
        })}
      </div>

      <div className={styles.footer}>
        <Link className={styles.cta} href="/crm">
          {t.cta}
          <ArrowUpLeft size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
