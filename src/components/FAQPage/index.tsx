import { getCMSContactContent } from '@/utilities/cmsContent'
import { ArrowLeft, ArrowUpLeft, Clock3, Headphones, PhoneCall, ShieldCheck, Zap } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getSupportPhones, supportHours, telHref } from '@/data/support'
import { getServerSideURL } from '@/utilities/getURL'
import styles from './faq.module.css'
import { FAQExplorer } from './FAQExplorer.client'
import { faqContent, type FaqPageCopy } from '@/data/faq-content'

export async function FAQPage({ locale, content }: { locale: Locale; content?: FaqPageCopy | null }) {
  const t = content ?? faqContent[locale] ?? faqContent.fa
  const base = getServerSideURL()
  const canonical = base + '/' + locale + '/faq'
  const items = t.groups.flatMap((group) => group.items)
  const supportPhones = getSupportPhones(locale, await getCMSContactContent(locale))
  const logoAlt =
    locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'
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

  const technicalNote =
    locale === 'en'
      ? 'For questions that require engineering calculations, send your equipment specifications, consumption details, electrical-panel photos or project information to TBM specialists so they can suggest a solution for the actual site conditions.'
      : locale === 'ar'
        ? 'للأسئلة التي تتطلب حسابات فنية، أرسل مواصفات المعدات وبيانات الاستهلاك وصور اللوحة الكهربائية أو معلومات المشروع إلى متخصصي TBM لاقتراح الحل المناسب لظروف الموقع الفعلية.'
        : 'اگر پاسخ دقیق به سؤال شما به محاسبه فنی نیاز دارد، مشخصات تجهیزات، میزان مصرف، عکس تابلو برق یا اطلاعات پروژه را برای کارشناسان TBM بفرستید تا راهکار مناسب شرایط واقعی پروژه پیشنهاد شود.'

  return (
    <main className={styles.page} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero} data-motion="reveal">
        <div className={styles.heroScene} aria-hidden="true">
          <span className={styles.heroRingA} />
          <span className={styles.heroRingB} />
          <span className={styles.heroRingC} />
          <span className={styles.heroOrbA} />
          <span className={styles.heroOrbB} />
        </div>
        <div className={styles.heroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={172}
              height={63}
              priority
              alt={logoAlt}
            />
          </div>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">{t.home}</Link>
            <ArrowLeft size={13} />
            <span>{t.eyebrow}</span>
          </nav>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className={styles.heroIntro}>{t.intro}</p>
          <div className={styles.heroTrust}>
            <span><Zap size={15} />{locale === 'en' ? 'Technical answers' : locale === 'ar' ? 'إجابات فنية' : 'پاسخ‌های تخصصی'}</span>
            <span><ShieldCheck size={15} />{locale === 'en' ? 'Engineering-led guidance' : locale === 'ar' ? 'إرشاد هندسي' : 'راهنمایی مهندسی'}</span>
            <span><Headphones size={15} />{locale === 'en' ? 'Expert support' : locale === 'ar' ? 'دعم متخصص' : 'پشتیبانی کارشناسان'}</span>
          </div>
        </div>
      </section>

      <FAQExplorer groups={t.groups} locale={locale} />

      <section className={styles.supportNote} data-motion="reveal">
        <div className={styles.noteIcon}><Headphones size={26} /></div>
        <div>
          <p className={styles.noteEyebrow}>{locale === 'en' ? 'Technical consultation' : locale === 'ar' ? 'استشارة فنية' : 'مشاوره تخصصی'}</p>
          <h2>{t.cta}</h2>
          <p>{technicalNote}</p>
          <div className={styles.noteSupport}>
            <span className={styles.noteHours}>
              <Clock3 size={13} aria-hidden="true" />
              {supportHours[locale] ?? supportHours.fa}
            </span>
            <SupportPhoneList
              locale={locale}
              ids={['tehran', 'salesPrimary', 'afterSales']}
            />
          </div>
        </div>
      </section>

      <section className={styles.cta} data-motion="reveal">
        <div>
          <h2>{locale === 'en' ? 'Need a solution for your project?' : locale === 'ar' ? 'هل تحتاج إلى حل لمشروعك؟' : 'برای پروژه خود به راهکار فنی نیاز دارید؟'}</h2>
          <p>{locale === 'en' ? 'Share your requirements with the TBM technical team.' : locale === 'ar' ? 'شارك متطلباتك مع الفريق الفني في TBM.' : 'مشخصات مصرف‌کننده و شرایط برق محل را با کارشناسان گروه صنعتی TBM در میان بگذارید.'}</p>
        </div>
        <div className={styles.ctaActions}>
          <a className={styles.ctaCall} href={telHref(supportPhones.tehran)}>
            <PhoneCall size={15} aria-hidden="true" />
            <bdi dir="ltr">{supportPhones.tehran}</bdi>
          </a>
          <Link href="/contact#contact-form">
            {t.contact}
            <ArrowUpLeft size={17} />
          </Link>
        </div>
      </section>
    </main>
  )
}
