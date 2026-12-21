import Image from 'next/image'
import {
  ArrowLeft,
  ArrowUpLeft,
  Building2,
  Clock3,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  ShieldCheck,
  Siren,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import type { Locale } from '@/i18n/routing'
import { ContactRequestForm } from './ContactRequestForm'
import styles from './contact.module.css'

import { contactContent, type ContactCopy } from '@/data/contact-content'
import {
  getSupportChannels,
  supportHours,
  telHref,
} from '@/data/support'
import { getServerSideURL } from '@/utilities/getURL'

const mapUrl = 'https://www.google.com/maps/search/?api=1&query=32.375985%2C48.392542'

const extraCopy = {
  fa: {
    logoAlt: 'گروه صنعتی TBM',
    brandChip: 'پشتیبانی و مشاوره تخصصی',
    callSales: 'تماس با فروش',
    callAfterSales: 'خدمات پس از فروش',
    hoursLabel: 'ساعات پاسخ‌گویی کارشناسان',
    phonesIdLabel: 'شماره‌های تماس و راه‌های ارتباطی',
    labels: {
      tehran: 'دفتر تهران',
      dezful: 'دفتر مرکزی و کارخانه (دزفول)',
      salesPrimary: 'همراه فروش ۱',
      salesSecondary: 'همراه فروش ۲',
      afterSalesNote: 'گارانتی، تأمین قطعات و تعمیرات تخصصی',
      emergencyNote: 'برای قطعی برق و شرایط فوری',
      emailMain: 'عمومی',
      emailSales: 'فروش',
      emailManager: 'مدیر فروش',
      sidebarSales: 'واحد فروش و مشاوره خرید',
      sidebarAfterSales: 'خدمات پس از فروش و تعمیرات',
    },
  },
  en: {
    logoAlt: 'TBM Industrial Group',
    brandChip: 'Specialist support & advice',
    callSales: 'Call sales',
    callAfterSales: 'After-sales service',
    hoursLabel: 'Specialist response hours',
    phonesIdLabel: 'Phone numbers and contact channels',
    labels: {
      tehran: 'Tehran office',
      dezful: 'Head office & factory (Dezful)',
      salesPrimary: 'Sales mobile 1',
      salesSecondary: 'Sales mobile 2',
      afterSalesNote: 'Warranty, spare parts and specialist repairs',
      emergencyNote: 'For power outages and urgent situations',
      emailMain: 'General',
      emailSales: 'Sales',
      emailManager: 'Sales manager',
      sidebarSales: 'Sales and purchase advice',
      sidebarAfterSales: 'After-sales service and repairs',
    },
  },
  ar: {
    logoAlt: 'مجموعة TBM الصناعية',
    brandChip: 'دعم واستشارة متخصصة',
    callSales: 'اتصل بالمبيعات',
    callAfterSales: 'خدمات ما بعد البيع',
    hoursLabel: 'ساعات استجابة المتخصصين',
    phonesIdLabel: 'أرقام الهاتف وقنوات التواصل',
    labels: {
      tehran: 'مكتب طهران',
      dezful: 'المكتب الرئيسي والمصنع (دزفول)',
      salesPrimary: 'جوال المبيعات 1',
      salesSecondary: 'جوال المبيعات 2',
      afterSalesNote: 'الضمان وتوفير القطع والإصلاحات المتخصصة',
      emergencyNote: 'لانقطاع الكهرباء والحالات العاجلة',
      emailMain: 'عام',
      emailSales: 'المبيعات',
      emailManager: 'مدير المبيعات',
      sidebarSales: 'المبيعات واستشارة الشراء',
      sidebarAfterSales: 'خدمات ما بعد البيع والإصلاح',
    },
  },
} satisfies Record<Locale, {
  logoAlt: string
  brandChip: string
  callSales: string
  callAfterSales: string
  hoursLabel: string
  phonesIdLabel: string
  labels: Record<string, string>
}>

export function ContactPage({ locale, content }: { locale: Locale; content?: ContactCopy | null }) {
  const t = content ?? contactContent[locale] ?? contactContent.fa
  const x = extraCopy[locale] ?? extraCopy.fa
  const labels = x.labels
  const rtl = locale !== 'en'
  const baseUrl = getServerSideURL()
  const pageUrl = baseUrl + '/' + locale + '/contact'
  const { emailAddresses, phoneNumbers } = t
  const tel = telHref
  const channels = getSupportChannels(locale, t)

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        '@id': baseUrl + '/#business',
        name: 'گروه صنعتی TBM',
        alternateName: ['TBM Industrial Group', 'TBM Group'],
        url: baseUrl + '/',
        email: emailAddresses.main,
        telephone: [...new Set(channels.map((channel) => channel.tel.replace('tel:', '')))],
        faxNumber: phoneNumbers.fax ? tel(phoneNumbers.fax).replace('tel:', '') : undefined,
        image: baseUrl + '/tbm-group-logo.png',
        logo: baseUrl + '/tbm-group-logo.png',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷/۷۹',
          addressLocality: 'دزفول',
          addressRegion: 'خوزستان',
          addressCountry: 'IR',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 32.375985,
          longitude: 48.392542,
        },
        hasMap: mapUrl,
        areaServed: { '@type': 'Country', name: 'Iran' },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
            opens: '08:00',
            closes: '17:00',
          },
        ],
        contactPoint: [
          ...channels.map((channel) => ({
            '@type': 'ContactPoint',
            telephone: channel.tel.replace('tel:', ''),
            contactType: channel.id === 'afterSales' ? 'technical support' : channel.id === 'emergency' ? 'emergency' : channel.id === 'dezful' ? 'customer support' : 'sales',
            email: channel.id === 'afterSales' ? emailAddresses.main : emailAddresses.sales,
            areaServed: 'IR',
            availableLanguage: channel.id === 'emergency' ? ['Persian'] : ['Persian', 'English', 'Arabic'],
          })),
        ],
      },
      {
        '@type': 'ContactPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: t.title,
        description: t.intro,
        inLanguage: locale,
        about: { '@id': baseUrl + '/#business' },
        mainEntity: { '@id': baseUrl + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: baseUrl + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.eyebrow, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: t.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  }

  return (
    <main className={styles.contactPage} dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero} aria-labelledby="contact-title">
        <Image
          src="/images/tbm/power-lines.webp"
          alt={locale === 'en' ? 'Industrial facility and energy infrastructure' : locale === 'ar' ? 'منشأة صناعية وبنية تحتية للطاقة' : 'تأسیسات صنعتی و زیرساخت انرژی'}
          fill
          priority
          sizes="100vw"
          quality={85}
          className={styles.heroImage}
        />
        <div className={styles.heroShade} />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <div className={styles.mobileBrand}>
              <BrandLogo
                className={styles.mobileBrandLogo}
                width={148}
                height={54}
                priority
                alt={x.logoAlt}
              />
            </div>
            <div className={styles.breadcrumb}>
              <a href={'/' + locale}>{t.home}</a>
              <ArrowLeft size={13} />
              <span>{t.eyebrow}</span>
            </div>
            <p className={styles.heroEyebrow}>{t.eyebrow}</p>
            <h1 id="contact-title">{t.title}</h1>
            <p>{t.intro}</p>
            <div className={styles.heroActions}>
              <a className={styles.heroCall} href={tel(phoneNumbers.salesPrimary)}>
                <Phone size={16} aria-hidden="true" />
                <span>
                  {x.callSales} <bdi dir="ltr">{phoneNumbers.salesPrimary}</bdi>
                </span>
              </a>
              <a className={styles.heroCallAlt} href={tel(phoneNumbers.afterSales)}>
                <Wrench size={15} aria-hidden="true" />
                <span>
                  {x.callAfterSales} <bdi dir="ltr">{phoneNumbers.afterSales}</bdi>
                </span>
              </a>
            </div>
          </div>
          <div className={styles.heroMark}>
            <span className={styles.heroOrbitA} aria-hidden="true" />
            <span className={styles.heroOrbitB} aria-hidden="true" />
            <div className={styles.heroLogoPlate}>
              <BrandLogo
                className={styles.heroLogo}
                width={196}
                height={72}
                priority
                alt={x.logoAlt}
              />
            </div>
            <span className={styles.heroMarkTag}>
              <Headphones size={13} aria-hidden="true" />
              {x.brandChip}
            </span>
          </div>
        </div>
        <div className={styles.benefitBar}>
          {t.benefits.map((benefit, index) => {
            const Icon = [Headphones, Sparkles, Clock3, ShieldCheck][index]
            return (
              <div className={styles.benefit} key={benefit.title}>
                <span className={styles.benefitIcon}><Icon size={22} /></span>
                <div><strong>{benefit.title}</strong><p>{benefit.description}</p></div>
              </div>
            )
          })}
        </div>
      </section>

      <section className={styles.contactWays} id="phones" aria-labelledby="ways-title">
        <div className={styles.sectionTitle}>
          <span />
          <div><p>{t.waysEyebrow}</p><h2 id="ways-title">{t.waysTitle}</h2></div>
          <span />
        </div>
        <p className={styles.waysHours}>
          <Clock3 size={14} aria-hidden="true" />
          {x.hoursLabel}: {supportHours[locale] ?? supportHours.fa}
        </p>

        <div className={styles.contactGrid} data-motion="depth-stagger" data-motion-tilt="true">
          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Mail size={23} /></span>
            <h3>{t.email}</h3>
            <div className={styles.lineItem}>
              <small>{labels.emailMain}</small>
              <a dir="ltr" href={'mailto:' + emailAddresses.main}>{emailAddresses.main}</a>
            </div>
            <div className={styles.lineItem}>
              <small>{labels.emailSales}</small>
              <a dir="ltr" href={'mailto:' + emailAddresses.sales}>{emailAddresses.sales}</a>
            </div>
            <div className={styles.lineItem}>
              <small>{labels.emailManager}</small>
              <a dir="ltr" href={'mailto:' + emailAddresses.manager}>{emailAddresses.manager}</a>
            </div>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Phone size={23} /></span>
            <h3>{t.phone}</h3>
            <div className={styles.lineItem}>
              <small>{labels.tehran}</small>
              <a dir="ltr" href={tel(phoneNumbers.tehran)}>{phoneNumbers.tehran}</a>
            </div>
            <div className={styles.lineItem}>
              <small>{labels.dezful}</small>
              <a dir="ltr" href={tel(phoneNumbers.dezful)}>{phoneNumbers.dezful}</a>
            </div>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Printer size={23} /></span>
            <h3>{t.fax}</h3>
            <span className={styles.contactNumber} dir="ltr">{phoneNumbers.fax}</span>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Building2 size={23} /></span>
            <h3>{t.sellers}</h3>
            <div className={styles.lineItem}>
              <small>{labels.salesPrimary}</small>
              <a dir="ltr" href={tel(phoneNumbers.salesPrimary)}>{phoneNumbers.salesPrimary}</a>
            </div>
            <div className={styles.lineItem}>
              <small>{labels.salesSecondary}</small>
              <a dir="ltr" href={tel(phoneNumbers.salesSecondary)}>{phoneNumbers.salesSecondary}</a>
            </div>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Wrench size={23} /></span>
            <h3>{t.afterSales}</h3>
            <a dir="ltr" href={tel(phoneNumbers.afterSales)}>{phoneNumbers.afterSales}</a>
            <p className={styles.cardHint}>{labels.afterSalesNote}</p>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <span className={styles.cardIcon}><Siren size={23} /></span>
            <h3>{t.emergency}</h3>
            <a dir="ltr" href={tel(phoneNumbers.emergency)}>{phoneNumbers.emergency}</a>
            <p className={styles.cardHint}>{labels.emergencyNote}</p>
          </article>
        </div>
        <p className={styles.contactNote}>
          {locale === 'en'
            ? 'For faster routing, mention the product name, model and your city when contacting our team.'
            : locale === 'ar'
              ? 'لتوجيه طلبك بسرعة، اذكر اسم المنتج وطرازه ومدينتك عند التواصل مع فريقنا.'
              : 'برای راهنمایی سریع‌تر، هنگام تماس نام محصول، مدل دستگاه و شهر محل نصب را اعلام کنید.'}
        </p>
      </section>

      <section className={styles.locationSection} aria-labelledby="location-title">
        <div className={styles.locationInfo}>
          <div className={styles.locationPin}><MapPin size={25} /></div>
          <div>
            <p>{t.headOffice}</p>
            <h2 id="location-title">{locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}</h2>
            <address>{t.address}</address>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer">
              {t.mapCta}<ArrowUpLeft size={15} />
            </a>
          </div>
        </div>
        <div className={styles.mapFrame}>
          <iframe
            title={t.mapTitle}
            src="https://www.google.com/maps?q=32.375985,48.392542&z=16&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>

      <section className={styles.requestSection} id="contact-form" aria-labelledby="request-title">
        <aside className={styles.requestSidebar}>
          <div className={styles.requestSidebarHead}>
            <span><MessageCircle size={23} /></span>
            <h2>{t.formSideTitle}</h2>
          </div>
          {t.formSideItems.map((item, index) => {
            const Icon = [ShieldCheck, Clock3, Headphones][index]
            return (
              <div className={styles.sideBenefit} key={item.title}>
                <span><Icon size={22} /></span>
                <div><strong>{item.title}</strong><p>{item.description}</p></div>
              </div>
            )
          })}
          <div className={styles.sidebarPhones}>
            <a className={styles.sidebarPhone} href={tel(phoneNumbers.salesPrimary)}>
              <Phone size={16} aria-hidden="true" />
              <span>
                <small>{labels.sidebarSales}</small>
                <bdi dir="ltr">{phoneNumbers.salesPrimary}</bdi>
              </span>
            </a>
            <a className={styles.sidebarPhoneAlt} href={tel(phoneNumbers.afterSales)}>
              <Wrench size={15} aria-hidden="true" />
              <span>
                <small>{labels.sidebarAfterSales}</small>
                <bdi dir="ltr">{phoneNumbers.afterSales}</bdi>
              </span>
            </a>
          </div>
        </aside>

        <div className={styles.requestMain}>
          <div className={styles.requestHeading}>
            <p>{t.requestEyebrow}</p>
            <h2 id="request-title">{t.requestTitle}</h2>
            <span>{t.requestText}</span>
          </div>
          <ContactRequestForm locale={locale} />
        </div>
      </section>

      <section className={styles.factBar} aria-label={locale === 'en' ? 'TBM company facts' : locale === 'ar' ? 'حقائق عن مجموعة TBM' : 'اطلاعات گروه صنعتی TBM'}>
        {t.facts.map((fact, index) => {
          const Icon = [Sparkles, ShieldCheck, Wrench, Clock3][index]
          return (
            <div className={styles.fact} key={fact.label}>
              <span className={styles.factIcon}><Icon size={23} /></span>
              <div><strong>{fact.value}</strong><small>{fact.label}</small></div>
            </div>
          )
        })}
      </section>

      <section className={styles.faqSection} aria-labelledby="faq-title">
        <div className={styles.faqHeading}>
          <p>{t.faqEyebrow}</p>
          <h2 id="faq-title">{t.faqTitle}</h2>
        </div>
        <div className={styles.faqList}>
          {t.faq.map((item) => (
            <details className={styles.faqItem} key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.ctaStrip}>
        <div><h2>{t.ctaTitle}</h2><p>{t.ctaText}</p></div>
        <div className={styles.ctaActions}>
          <a className={styles.ctaCall} href={tel(phoneNumbers.tehran)}>
            <Phone size={16} aria-hidden="true" />
            <span>
              {x.callSales} <bdi dir="ltr">{phoneNumbers.tehran}</bdi>
            </span>
          </a>
          <a href="#contact-form">{t.ctaLabel}<ArrowUpLeft size={17} /></a>
        </div>
      </section>
    </main>
  )
}
