import { getCMSContactContent } from '@/utilities/cmsContent'
import {
  ArrowUpLeft,
  ClipboardCheck,
  Clock3,
  Headset,
  History,
  LifeBuoy,
  PhoneCall,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { EnamadSeal } from '@/components/EnamadSeal'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import {
  getSupportPhones,
  supportHours,
  telHref,
} from '@/data/support'
import { homeTrustCopy } from './home-trust-data'
import styles from './trust.module.css'

const cardIcons = [History, ShieldCheck, Headset, Wrench]
const stepIcons = [PhoneCall, ClipboardCheck, Truck, LifeBuoy]

const sealCopy = {
  fa: {
    logoAlt: 'گروه صنعتی TBM',
    office: 'دفتر تهران',
    afterSales: 'خدمات پس از فروش',
    hoursLabel: 'ساعات پاسخ‌گویی',
  },
  en: {
    logoAlt: 'TBM Industrial Group',
    office: 'Tehran office',
    afterSales: 'After-sales service',
    hoursLabel: 'Support hours',
  },
  ar: {
    logoAlt: 'مجموعة TBM الصناعية',
    office: 'مكتب طهران',
    afterSales: 'خدمات ما بعد البيع',
    hoursLabel: 'ساعات الاستجابة',
  },
} satisfies Record<Locale, Record<string, string>>

export async function TrustProcess({ locale }: { locale: Locale }) {
  const t = homeTrustCopy[locale] ?? homeTrustCopy.fa
  const l = sealCopy[locale] ?? sealCopy.fa
  const phones = getSupportPhones(locale, await getCMSContactContent(locale))
  const digitLocale = locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US'
  const format = (value: number) =>
    new Intl.NumberFormat(digitLocale, { minimumIntegerDigits: 2 }).format(value)

  return (
    <section className={styles.trustSection} aria-labelledby="trust-title">
      <div className={styles.trustGridPattern} aria-hidden="true" />

      <div className={styles.trustHeader} data-motion="reveal">
        <div className={styles.trustBrand} aria-hidden="true">
          <span className={styles.trustBrandHalo} />
          <BrandLogo className={styles.trustBrandLogo} width={158} height={58} alt={l.logoAlt} />
        </div>
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h2 id="trust-title">{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className={styles.trustLayout}>
        <div className={styles.trustCards} data-motion="stagger">
          {t.cards.map((card, i) => {
            const Icon = cardIcons[i] ?? ShieldCheck
            return (
              <article className={styles.trustCard} key={card.title}>
                <span className={styles.trustCardIcon} aria-hidden="true">
                  <Icon size={21} />
                </span>
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            )
          })}
        </div>

        <aside className={styles.sealCard} data-motion="reveal">
          <h3>{t.sealTitle}</h3>
          <div className={styles.sealBox}>
            <EnamadSeal className={styles.seal} label={t.sealTitle} />
          </div>
          <p>{t.sealText}</p>
          <div className={styles.sealCall}>
            <strong>{t.callTitle}</strong>
            <span>{t.callText}</span>
          </div>
          <div className={styles.sealPhones}>
            <a className={styles.sealPhone} href={telHref(phones.tehran)}>
              <PhoneCall size={15} aria-hidden="true" />
              <span>
                <small>{l.office}</small>
                <bdi dir="ltr">{phones.tehran}</bdi>
              </span>
            </a>
            <a className={styles.sealPhone} href={telHref(phones.afterSales)}>
              <Wrench size={15} aria-hidden="true" />
              <span>
                <small>{l.afterSales}</small>
                <bdi dir="ltr">{phones.afterSales}</bdi>
              </span>
            </a>
          </div>
          <span className={styles.sealHours}>
            <Clock3 size={13} aria-hidden="true" />
            {l.hoursLabel}: {supportHours[locale] ?? supportHours.fa}
          </span>
          <Link className={styles.sealLink} href="/contact">
            {t.callButton}
            <ArrowUpLeft size={14} />
          </Link>
        </aside>
      </div>

      <div className={styles.processHeader} data-motion="reveal">
        <h3>{t.processTitle}</h3>
        <p>{t.processIntro}</p>
      </div>

      <ol className={styles.processSteps} data-motion="stagger">
        {t.steps.map((step, i) => {
          const Icon = stepIcons[i] ?? PhoneCall
          return (
            <li className={styles.processStep} key={step.title}>
              <span className={styles.stepTop}>
                <span className={styles.stepNumber}>{format(i + 1)}</span>
                <span className={styles.stepIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
              </span>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
