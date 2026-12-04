import React from 'react'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import {
  ArrowLeft,
  ArrowUpLeft,
  ArrowUpRight,
  BatteryCharging,
  Bot,
  CheckCircle2,
  CircuitBoard,
  Factory,
  Gauge,
  Headset,
  Mail,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import { LeadForm } from '@/components/LeadForm'
import { OpenChatButton } from '@/components/OpenChatButton'
import styles from './home.module.css'


const productLinks = [
  '/products',
  '/products/ups',
  '/products/generator-avr',
  '/products/industrial-panels',
  '/services',
  '/products',
]

import { homeContent, homeImages } from '@/data/home-content'
import { getServerSideURL } from '@/utilities/getURL'
import { getCMSContactContent, getCMSHomeCopy } from '@/utilities/cmsContent'

const trustIcons = [CircuitBoard, Headset, Wrench, ShieldCheck]
const productIcons = [Gauge, BatteryCharging, Zap, CircuitBoard, Wrench, Factory]
const serviceIcons = [Headset, Wrench, ShieldCheck, CircuitBoard]

export async function TbmHome({ locale }: { locale: Locale }) {
  const [cmsHome, cmsContact] = await Promise.all([getCMSHomeCopy(locale), getCMSContactContent(locale)])
  const t = cmsHome ?? homeContent[locale] ?? homeContent.fa
  const isRtl = locale !== 'en'
  const mainPhoneDisplay = cmsContact?.phoneNumbers.tehran ?? '021 8870 0280'
  const secondaryPhoneDisplay = cmsContact?.phoneNumbers.dezful ?? '061 4232 9070'
  const toInternationalPhone = (value: string) => {
    const digits = value.replace(/\D/g, '')
    return digits.startsWith('0') ? '+98' + digits.slice(1) : '+' + digits
  }
  const phone = toInternationalPhone(mainPhoneDisplay)
  const secondaryPhone = toInternationalPhone(secondaryPhoneDisplay)
  const contactEmail = cmsContact?.emailAddresses.main ?? 'info@tbmgroup.ir'
  const siteUrl = getServerSideURL()

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': siteUrl + '/#business',
    name: 'TBM Industrial Group',
    alternateName: ['گروه صنعتی TBM', 'TBM Group'],
    url: siteUrl + '/',
    email: contactEmail,
    telephone: [phone, secondaryPhone],
    description:
      'TBM Industrial Group designs and manufactures power electronics equipment and supplies voltage stabilizers, UPS systems and industrial electrical solutions.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Imam Sajjad Street, corner of Shaheed Momen, No. 77/79',
      addressLocality: 'Dezful',
      addressRegion: 'Khuzestan',
      addressCountry: 'IR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 32.375985,
      longitude: 48.392542,
    },
    areaServed: { '@type': 'Country', name: 'Iran' },
  }

  return (
    <main className={styles.home} dir={isRtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero} aria-labelledby="home-title">
        <Image src={t.heroImage || homeImages.hero} alt={locale === 'en' ? 'Industrial power generation and electrical infrastructure' : locale === 'ar' ? 'توليد الطاقة والبنية التحتية الكهربائية الصناعية' : 'زیرساخت تولید برق و تجهیزات الکتریکی صنعتی'} fill priority sizes="100vw" quality={85} className={styles.heroImage} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroGrid} />
        <div className={styles.heroAura} aria-hidden="true">
          <span /><span /><span />
        </div>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow} data-motion="hero">
              <span className={styles.eyebrowLine} />
              {t.eyebrow}
            </p>
            <h1 id="home-title" data-motion="hero">{t.title}</h1>
            <p className={styles.heroDescription} data-motion="hero">{t.description}</p>
            <div className={styles.heroActions} data-motion="hero">
              <a className={styles.primaryButton} href="#products">
                {t.primaryCta}
                <ArrowUpLeft aria-hidden="true" size={18} />
              </a>
              <a className={styles.secondaryButton} href="#contact">
                {t.secondaryCta}
                <ArrowUpRight aria-hidden="true" size={18} />
              </a>
            </div>
            <div className={styles.heroMeta} data-motion="hero">
              <span><ShieldCheck size={15} /> {locale === 'en' ? 'Product-specific warranty' : locale === 'ar' ? 'ضمان حسب المنتج' : 'گارانتی متناسب با محصول'}</span>
              <span><Zap size={15} /> {locale === 'en' ? 'Power electronics expertise' : locale === 'ar' ? 'خبرة في إلكترونيات القدرة' : 'تخصص در الکترونیک قدرت'}</span>
            </div>
          </div>
          <div className={styles.heroBadge} data-motion="hero">
            <span className={styles.heroBadgeIcon}><Zap size={20} /></span>
            <div>
              <strong>TBM</strong>
              <span>{locale === 'en' ? 'Powering industry' : locale === 'ar' ? 'طاقة تدعم الصناعة' : 'همراه صنعت، برای انرژی پایدار'}</span>
            </div>
          </div>
        </div>
        <div className={styles.trustBar} data-motion="stagger">
          {t.trust.map((item, index) => {
            const Icon = trustIcons[index]
            return (
              <div className={styles.trustItem} key={item}>
                <span className={styles.trustIcon}><Icon size={19} strokeWidth={1.7} /></span>
                <span>{item}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className={styles.section} id="products" aria-labelledby="products-title">
        <div className={styles.sectionHeading} data-motion="reveal">
          <p className={styles.sectionEyebrow}>{t.productsEyebrow}</p>
          <h2 id="products-title">{t.productsTitle}</h2>
          <p>{t.productsDescription}</p>
        </div>
        <div className={styles.productGrid} data-motion="stagger">
          {t.products.map((product, index) => {
            const Icon = productIcons[index]
            return (
              <Link className={styles.productCard} href={productLinks[index] || '/products'} key={product.title}>
                <div className={styles.productVisual}>
                  <Image src={product.image} alt={product.alt} fill sizes="(max-width: 640px) 50vw, (max-width: 960px) 50vw, 33vw" quality={85} />
                  <span className={styles.productIcon}><Icon size={19} /></span>
                </div>
                <div className={styles.productBody}>
                  <h3>{product.title}</h3>
                  <p>{product.description}</p>
                  <span className={styles.cardLink}>{t.viewAll}<ArrowLeft size={16} /></span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className={styles.aboutSection} id="about" aria-labelledby="about-title">
        <div className={styles.aboutVisual} data-motion="reveal">
          <Image src={t.aboutImage || homeImages.panel} alt={t.products[3].alt} fill sizes="(max-width: 960px) 100vw, 45vw" quality={85} className={styles.aboutVisualImage} />
          <div className={styles.aboutStamp}>
            <span>TBM</span>
            <small>{locale === 'en' ? 'INDUSTRIAL GROUP' : locale === 'ar' ? 'المجموعة الصناعية' : 'گروه صنعتی'}</small>
          </div>
          <div className={styles.aboutCaption}>
            <span>{locale === 'en' ? 'Power electronics' : locale === 'ar' ? 'إلكترونيات القدرة' : 'الکترونیک قدرت'}</span>
            <strong>{locale === 'en' ? 'Since 2000' : locale === 'ar' ? 'منذ 2000' : 'از سال ۱۳۷۹'}</strong>
          </div>
        </div>
        <div className={styles.aboutContent} data-motion="reveal">
          <p className={styles.sectionEyebrow}>{t.aboutEyebrow}</p>
          <h2 id="about-title">{t.aboutTitle}</h2>
          {t.aboutText.map((paragraph) => <p className={styles.aboutParagraph} key={paragraph}>{paragraph}</p>)}
          <Link className={styles.textLink} href="/about">
            {t.aboutLink}<ArrowUpLeft size={17} />
          </Link>
          <div className={styles.statsGrid} data-motion="stagger">
            {t.stats.map((stat) => (
              <div className={styles.stat} key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} id="solutions" aria-labelledby="sectors-title">
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>{t.sectorsEyebrow}</p>
          <h2 id="sectors-title">{t.sectorsTitle}</h2>
        </div>
        <div className={styles.sectorGrid} data-motion="stagger">
          {t.sectors.map((sector, index) => (
            <article className={styles.sectorCard} key={sector.title}>
              <Image src={sector.image} alt={sector.alt} fill sizes="(max-width: 640px) 50vw, (max-width: 960px) 50vw, 25vw" quality={85} />
              <div className={styles.sectorShade} />
              <div className={styles.sectorContent}>
                <span>0{index + 1}</span>
                <h3>{sector.title}</h3>
                <p>{sector.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.serviceSection} id="services" aria-labelledby="services-title">
        <div className={styles.serviceIntro} data-motion="reveal">
          <p className={styles.sectionEyebrow}>{t.servicesEyebrow}</p>
          <h2 id="services-title">{t.servicesTitle}</h2>
          <p>{locale === 'en' ? 'A coordinated path from technical assessment to ongoing support.' : locale === 'ar' ? 'مسار متكامل من التقييم الفني إلى الدعم المستمر.' : 'مسیر همراهی از بررسی فنی اولیه تا خدمات و پشتیبانی در ادامه کار.'}</p>
        </div>
        <div className={styles.serviceGrid} data-motion="stagger">
          {t.services.map((service, index) => {
            const Icon = serviceIcons[index]
            return (
              <article className={styles.serviceCard} key={service.title}>
                <span className={styles.serviceIcon}><Icon size={22} /></span>
                <span className={styles.serviceNumber}>0{index + 1}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            )
          })}
        </div>
        <Link href="/services" className={styles.textLink}>
          {locale === 'en' ? 'Explore all services' : locale === 'ar' ? 'استكشف جميع الخدمات' : 'مشاهده همه خدمات'}<ArrowUpLeft size={17} />
        </Link>
      </section>

      <section className={styles.aiSpotlight} aria-labelledby="ai-support-title" data-motion="reveal">
        <div className={styles.aiSpotlightVisual} aria-hidden="true">
          <div className={styles.aiOrb}>
            <span className={styles.aiOrbCore}><Bot size={56} strokeWidth={1.2} /></span>
            <span className={styles.aiOrbRing} />
            <span className={styles.aiOrbRingAlt} />
            <i /><i /><i />
          </div>
          <div className={styles.aiSignal}>{locale === 'en' ? 'AI POWERED' : locale === 'ar' ? 'مدعوم بالذكاء الاصطناعي' : 'پشتیبانی هوشمند'}</div>
        </div>
        <div className={styles.aiSpotlightCopy}>
          <p className={styles.aiEyebrow}>
            <span className={styles.aiPulse} />
            {locale === 'en' ? 'TBM INTELLIGENT SUPPORT' : locale === 'ar' ? 'مساعد TBM الذكي' : 'دستیار هوشمند TBM'}
          </p>
          <h2 id="ai-support-title">
            {locale === 'en'
              ? 'The right power solution starts with the right question.'
              : locale === 'ar'
                ? 'حل الطاقة المناسب يبدأ بالسؤال الصحيح.'
                : 'راهکار درست برق، با یک سؤال درست شروع می‌شود.'}
          </h2>
          <p>
            {locale === 'en'
              ? 'Ask about stabilizers, UPS systems, AVR parts or technical service. Get guided through the details our specialists need.'
              : locale === 'ar'
                ? 'اسأل عن مثبتات الجهد وأنظمة UPS وقطع AVR والخدمات الفنية. سيساعدك المساعد في تجهيز التفاصيل اللازمة لفريقنا.'
                : 'درباره استابلایزر، UPS، قطعات AVR یا خدمات فنی سؤال کنید. دستیار، اطلاعات لازم برای راهنمایی دقیق‌تر کارشناسان را از شما می‌گیرد.'}
          </p>
          <div className={styles.aiPromptChips}>
            <span>{locale === 'en' ? 'Stabilizer selection' : locale === 'ar' ? 'اختيار مثبت الجهد' : 'انتخاب استابلایزر'}</span>
            <span>{locale === 'en' ? 'UPS consultation' : locale === 'ar' ? 'استشارات UPS' : 'مشاوره UPS'}</span>
            <span>{locale === 'en' ? 'AVR compatibility' : locale === 'ar' ? 'توافق AVR' : 'سازگاری AVR'}</span>
          </div>
          <OpenChatButton
            className={styles.aiButton}
            label={locale === 'en' ? 'Talk to the AI assistant' : locale === 'ar' ? 'تحدث مع المساعد الذكي' : 'گفتگو با دستیار هوشمند'}
          />
          <small className={styles.aiFootnote}>
            {locale === 'en'
              ? 'For confirmed pricing, availability and technical approvals, our specialists remain your final point of contact.'
              : locale === 'ar'
                ? 'للتأكد من الأسعار والتوفر والاعتمادات الفنية، يرجى التواصل مع متخصصينا.'
                : 'برای تأیید قیمت، موجودی و مشخصات فنی نهایی، کارشناسان TBM مرجع تأیید هستند.'}
          </small>
        </div>
      </section>

      <section className={styles.contactSection} id="contact" aria-labelledby="contact-title">
        <div className={styles.contactIntro} data-motion="reveal">
          <p className={styles.sectionEyebrow}>{t.contactEyebrow}</p>
          <h2 id="contact-title">{t.contactTitle}</h2>
          <p>{t.contactText}</p>
          <div className={styles.contactDetails}>
            <a href={`tel:${phone}`}>
              <span><PhoneCall size={18} /></span>
              <small>{t.phoneLabel}</small>
              <strong dir="ltr">{mainPhoneDisplay}</strong>
            </a>
            <a href={'mailto:' + contactEmail}>
              <span><Mail size={18} /></span>
              <small>{t.emailLabel}</small>
              <strong>{contactEmail}</strong>
            </a>
            <div className={styles.addressLine}>
              <span><MapPin size={18} /></span>
              <small>{locale === 'en' ? 'Factory address' : locale === 'ar' ? 'عنوان المصنع' : 'نشانی کارخانه'}</small>
              <strong>{t.address}</strong>
            </div>
          </div>
          <a className={styles.contactPhone} href={`tel:${secondaryPhone}`}>
            {t.contactCta}<ArrowUpLeft size={18} />
          </a>
        </div>
        <div className={styles.formPanel} data-motion="reveal">
          <div className={styles.formHeading}>
            <span><Headset size={20} /></span>
            <div>
              <h3>{t.formTitle}</h3>
              <p>{t.formText}</p>
            </div>
          </div>
          <LeadForm locale={locale} sourcePath={`/${locale}`} />
        </div>
      </section>

      <div className={styles.bottomNote} data-motion="reveal">
        <CheckCircle2 size={18} />
        <span>{locale === 'en' ? 'We help you choose equipment according to your actual electrical load and operating conditions.' : locale === 'ar' ? 'نساعدك في اختيار المعدات وفقاً للأحمال الكهربائية وظروف التشغيل الفعلية.' : 'انتخاب تجهیزات باید بر اساس توان مصرفی، شرایط نصب و نوع کاربری انجام شود؛ برای انتخاب دقیق‌تر با کارشناسان TBM مشورت کنید.'}</span>
      </div>

      <aside className={styles.quickContact} aria-label={locale === 'en' ? 'Quick contact' : locale === 'ar' ? 'اتصال سريع' : 'راه‌های ارتباط سریع'}>
        <a href={`tel:${phone}`} aria-label={t.phoneLabel}><PhoneCall size={19} /></a>
        <a href={'mailto:' + contactEmail} aria-label={t.emailLabel}><Mail size={19} /></a>
        <a href="#contact" aria-label={t.secondaryCta}><Headset size={19} /></a>
      </aside>
    </main>
  )
}
