import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import {
  ArrowLeft,
  ArrowUpLeft,
  ArrowUpRight,
  BatteryCharging,
  CheckCircle2,
  CircuitBoard,
  Factory,
  Gauge,
  Headphones,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import type { MarketingPageData, ProductData } from '@/data/marketing'
import { getProductSpecs } from '@/data/productSpecs'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import styles from './MarketingPage.module.css'
import { getServerSideURL } from '@/utilities/getURL'

const iconSet = [Zap, Gauge, BatteryCharging, CircuitBoard, ShieldCheck, Wrench, Factory, Headphones]

function buildPageSchema(
  locale: Locale,
  title: string,
  description: string,
  path: string,
  faqs?: { question: string; answer: string }[],
  pageType: 'WebPage' | 'AboutPage' = 'WebPage',
) {
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + path
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': pageType,
        '@id': pageUrl + (pageType === 'AboutPage' ? '#about' : '#webpage'),
        url: pageUrl,
        name: title,
        description,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: title, item: base + '/' + locale + path },
        ],
      },
      ...(faqs?.length
        ? [{
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }]
        : []),
    ],
  }
}

const labels = {
  fa: {
    home: 'صفحه اصلی',
    products: 'محصولات',
    services: 'خدمات',
    applications: 'حوزه‌های کاربرد',
    faq: 'پرسش‌های متداول',
    request: 'درخواست مشاوره فنی',
    more: 'اطلاعات بیشتر',
    features: 'نکات و قابلیت‌ها',
    specs: 'مشخصات و دامنه ارائه',
    applicationsTitle: 'کاربردها',
    details: 'معرفی محصول',
    contactTitle: 'برای انتخاب ظرفیت و مدل مناسب راهنمایی بگیرید',
    contactBody: 'مشخصات مصرف‌کننده، توان، شرایط ولتاژ ورودی و محل نصب را با کارشناسان TBM مطرح کنید تا انتخاب دقیق‌تری داشته باشید.',
    faqTitle: 'پرسش‌های متداول درباره این محصول',
  },
  en: {
    home: 'Home',
    products: 'Products',
    services: 'Services',
    applications: 'Applications',
    faq: 'Frequently asked questions',
    request: 'Request technical advice',
    more: 'Learn more',
    features: 'Key considerations',
    specs: 'Specifications and available range',
    applicationsTitle: 'Applications',
    details: 'Product overview',
    contactTitle: 'Get help selecting the right capacity and model',
    contactBody: 'Discuss the equipment, power demand, input-voltage conditions and installation site with TBM specialists.',
    faqTitle: 'Frequently asked questions about this product',
  },
  ar: {
    home: 'الرئيسية',
    products: 'المنتجات',
    services: 'الخدمات',
    applications: 'مجالات الاستخدام',
    faq: 'الأسئلة الشائعة',
    request: 'اطلب استشارة فنية',
    more: 'اعرف المزيد',
    features: 'النقاط والخصائص',
    specs: 'المواصفات ونطاق التوريد',
    applicationsTitle: 'مجالات الاستخدام',
    details: 'نظرة عامة على المنتج',
    contactTitle: 'احصل على مساعدة لاختيار السعة والطراز المناسبين',
    contactBody: 'ناقش المعدات والقدرة المطلوبة وظروف جهد الإدخال وموقع التركيب مع متخصصي TBM.',
    faqTitle: 'الأسئلة الشائعة حول هذا المنتج',
  },
} satisfies Record<Locale, Record<string, string>>

export function MarketingPage({
  locale,
  path,
  data,
  pageType = 'WebPage',
}: {
  locale: Locale
  path: string
  data: MarketingPageData
  pageType?: 'WebPage' | 'AboutPage'
}) {
  const t = labels[locale] ?? labels.fa
  const rtl = locale !== 'en'
  const schema = buildPageSchema(locale, data.title, data.intro, path, data.faqs, pageType)

  return (
    <main className={styles.page} dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero} data-motion="reveal">
        <Image src={data.image} alt={data.title} fill priority sizes="100vw" quality={85} className={styles.heroImage} />
        <div className={styles.heroShade} />
        <DepthDecor variant="both" side="end" className={styles.heroDecor} />
        <div className={styles.heroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={154}
              height={56}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">{t.home}</Link>
            <ArrowLeft size={13} />
            <span>{data.eyebrow}</span>
          </nav>
          <p className={styles.eyebrow}>{data.eyebrow}</p>
          <h1 data-motion="hero">{data.title}</h1>
          <p className={styles.heroIntro} data-motion="hero">{data.intro}</p>
          <div className={styles.heroActions} data-motion="hero">
            <Link href={path === '/products' ? '/contact#contact-form' : '/contact#contact-form'} className={styles.primaryButton}>
              {data.primaryCta}<ArrowUpLeft size={17} />
            </Link>
            <Link href={path === '/about' ? '/products' : '/contact'} className={styles.secondaryButton}>
              {data.secondaryCta}<ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className={styles.heroFoot}>
          <span><ShieldCheck size={17} />{locale === 'en' ? 'Product-specific warranty and support' : locale === 'ar' ? 'ضمان ودعم حسب المنتج' : 'گارانتی و پشتیبانی متناسب با محصول'}</span>
          <span><Headphones size={17} />{locale === 'en' ? 'Technical consultation' : locale === 'ar' ? 'استشارة فنية' : 'مشاوره تخصصی'}</span>
          <span><Wrench size={17} />{locale === 'en' ? 'Installation and service coordination' : locale === 'ar' ? 'تنسيق التركيب والخدمة' : 'هماهنگی نصب و خدمات'}</span>
        </div>
      </section>

      <section className={styles.introSection} data-motion="reveal">
        <div className={styles.introCopy}>
          <p className={styles.sectionEyebrow}>{t.details}</p>
          <h2>{data.introTitle}</h2>
          {data.introBody.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className={styles.highlightList}>
          {data.highlights.map((item, index) => {
            const Icon = iconSet[index % iconSet.length]
            return (
              <article className={styles.highlight} key={item.title}>
                <span><Icon size={20} /></span>
                <div><h3>{item.title}</h3><p>{item.description}</p></div>
              </article>
            )
          })}
        </div>
      </section>

      <section className={styles.cardsSection}>
        <div className={styles.sectionHeader}>
          <div><p className={styles.sectionEyebrow}>{data.eyebrow}</p><h2>{data.cardsTitle}</h2></div>
          <p>{data.cardsIntro}</p>
        </div>
        <div className={styles.cardsGrid} data-motion="stagger">
          {data.cards.map((card, index) => {
            const Icon = iconSet[index % iconSet.length]
            return (
              <article className={styles.card} key={card.title}>
                <div className={styles.cardImage}>
                  <Image src={card.image} alt={card.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" quality={82} />
                  <span className={styles.cardIcon}><Icon size={19} /></span>
                </div>
                <div className={styles.cardBody}>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  {card.href && <Link href={card.href} className={styles.cardLink}>{t.more}<ArrowLeft size={15} /></Link>}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {data.faqs && data.faqs.length > 0 && (
        <section className={styles.faqSection} data-motion="reveal">
          <div className={styles.sectionHeader}>
            <div><p className={styles.sectionEyebrow}>{t.faq}</p><h2>{data.faqTitle}</h2></div>
          </div>
          <div className={styles.faqGrid} data-motion="stagger">
            {data.faqs.map((faq) => (
              <details className={styles.faqItem} key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className={styles.ctaSection} data-motion="reveal">
        <div className={styles.ctaIcon}><CheckCircle2 size={28} /></div>
        <div><h2>{data.closingTitle}</h2><p>{data.closingText}</p></div>
        <div className={styles.ctaActions}>
          <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          <Link href="/contact#contact-form">{t.request}<ArrowUpLeft size={17} /></Link>
        </div>
      </section>
    </main>
  )
}

export function ProductDetailPage({ locale, product }: { locale: Locale; product: ProductData }) {
  const t = labels[locale] ?? labels.fa
  const rtl = locale !== 'en'
  const title = product.title
  const description = product.excerpt
  const path = '/products/' + product.slug
  const specs = getProductSpecs(product.slug, locale)
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + path
  const absoluteImage = product.image?.startsWith('http')
    ? product.image
    : base + (product.image?.startsWith('/') ? product.image : '/' + product.image)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': pageUrl + '#product',
        url: pageUrl,
        name: product.title,
        description: product.excerpt,
        image: absoluteImage,
        category: product.category,
        brand: { '@type': 'Brand', name: 'TBM' },
        manufacturer: { '@id': base + '/#business' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl + '#webpage' },
        additionalProperty: [
          { '@type': 'PropertyValue', name: 'Category', value: product.category },
          ...specs.map((spec) => ({
            '@type': 'PropertyValue',
            name: spec.label,
            value: spec.value,
          })),
          ...product.features.slice(0, 6).map((feature) => ({
            '@type': 'PropertyValue',
            name: 'Feature',
            value: feature,
          })),
        ],
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: title,
        description,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        mainEntity: { '@id': pageUrl + '#product' },
        isPartOf: { '@id': base + '/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.products, item: base + '/' + locale + '/products' },
          { '@type': 'ListItem', position: 3, name: product.title, item: pageUrl },
        ],
      },
      ...(product.faqs.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': pageUrl + '#faq',
              inLanguage: locale === 'fa' ? 'fa-IR' : locale,
              mainEntity: product.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  }

  return (
    <main className={styles.page} dir={rtl ? 'rtl' : 'ltr'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <section className={styles.productHero} data-motion="reveal">
        <DepthDecor variant="orbit" className={styles.productHeroDecor} />
        <div className={styles.productHeroVisual} data-motion="depth">
          <div className={`${styles.productHeroImage} visualMain`}>
            <Image src={product.image} alt={product.title} fill priority sizes="(max-width: 900px) 100vw, 50vw" quality={85} />
          </div>
          <div className={`${styles.productHeroBadge} visualProduct`} data-depth="16">
            <span aria-hidden="true"><ShieldCheck size={18} /></span>
            <div>
              <strong>{locale === 'en' ? 'Official warranty' : locale === 'ar' ? 'ضمان رسمي' : 'گارانتی رسمی'}</strong>
              <small>{locale === 'en' ? 'Technical support by TBM' : locale === 'ar' ? 'دعم فني من TBM' : 'پشتیبانی فنی TBM'}</small>
            </div>
          </div>
        </div>
        <div className={styles.productHeroCopy}>
          <div className={styles.productHeroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={146}
              height={53}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">{t.home}</Link><ArrowLeft size={13} />
            <Link href="/products">{t.products}</Link><ArrowLeft size={13} />
            <span>{product.title}</span>
          </nav>
          <p className={`${styles.eyebrow} ${styles.productCategoryPill}`}>{product.category}</p>
          <h1>{product.title}</h1>
          <p className={styles.heroIntro}>{product.excerpt}</p>
          <Link href={'/contact?product=' + encodeURIComponent(product.slug) + '#contact-form'} className={styles.primaryButton}>{t.request}<ArrowUpLeft size={17} /></Link>
          <div className={styles.productHeroTrust}>
            <span>
              <ShieldCheck size={15} aria-hidden="true" />
              {locale === 'en' ? 'Official 1–2 year warranty' : locale === 'ar' ? 'ضمان رسمي من سنة إلى سنتين' : 'گارانتی رسمی ۱ تا ۲ سال'}
            </span>
            <span>
              <Headphones size={15} aria-hidden="true" />
              {locale === 'en' ? 'Technical consultation' : locale === 'ar' ? 'استشارة فنية' : 'مشاوره فنی تخصصی'}
            </span>
            <span>
              <Wrench size={15} aria-hidden="true" />
              {locale === 'en' ? 'Installation support' : locale === 'ar' ? 'دعم التركيب والتشغيل' : 'هماهنگی نصب و راه‌اندازی'}
            </span>
          </div>
        </div>
      </section>

      <div className={styles.productContent}>
        <section className={styles.productDescription}>
          <p className={styles.sectionEyebrow}>{t.details}</p>
          <h2>{product.title}</h2>
          {product.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>

        {specs.length ? (
          <section className={styles.productSpecsSection} aria-labelledby="product-specs-title">
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionEyebrow}>{t.specs}</p>
                <h2 id="product-specs-title">{t.specs}</h2>
              </div>
            </div>
            <dl className={styles.productSpecsGrid}>
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <div className={styles.productInfoGrid} data-motion="stagger" data-motion-tilt="true">
          <section className={styles.infoPanel}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <h2><span className={styles.infoPanelIcon}><CheckCircle2 size={17} /></span>{t.features}</h2>
            <ul>{product.features.map((feature) => <li key={feature}><CheckCircle2 size={17} />{feature}</li>)}</ul>
          </section>
          <section className={styles.infoPanel}>
            <span className={styles.cardShine} data-shine aria-hidden="true" />
            <h2><span className={styles.infoPanelIcon}><Factory size={17} /></span>{t.applicationsTitle}</h2>
            <ul>{product.applications.map((application) => <li key={application}><CheckCircle2 size={17} />{application}</li>)}</ul>
          </section>
        </div>

        <section className={styles.faqSection}>
          <div className={styles.sectionHeader}>
            <div><p className={styles.sectionEyebrow}>{t.faq}</p><h2>{t.faqTitle}</h2></div>
          </div>
          <div className={styles.faqGrid}>
            {product.faqs.map((faq) => (
              <details className={styles.faqItem} key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.ctaSection} data-motion="reveal">
        <div className={styles.ctaIcon}><Headphones size={28} /></div>
        <div><h2>{t.contactTitle}</h2><p>{t.contactBody}</p></div>
        <div className={styles.ctaActions}>
          <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          <Link href={'/contact?product=' + encodeURIComponent(product.slug) + '#contact-form'}>{t.request}<ArrowUpLeft size={17} /></Link>
        </div>
      </section>
    </main>
  )
}
