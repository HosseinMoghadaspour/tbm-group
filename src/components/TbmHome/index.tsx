import { VoltageWave } from '@/components/VoltageWave'
import { getCMSContactContent } from '@/utilities/cmsContent'
import Image from 'next/image'
import {
  ArrowLeft,
  ArrowUpLeft,
  Award,
  BatteryCharging,
  Bot,
  Building2,
  CheckCircle2,
  CircuitBoard,
  Clock3,
  Factory,
  Gauge,
  Gem,
  Headset,
  Lightbulb,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  ShieldCheck,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react'
import { InfiniteCardSlider } from '@/components/InfiniteCardSlider'
import { OpenChatButton } from '@/components/OpenChatButton'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { CustomerCommitments } from './CustomerCommitments'
import { HeroPowerScene } from './HeroPowerScene'
import { HomeKnowledge } from './HomeKnowledge'
import { HomeFaq } from './HomeFaq'
import { PowerDemo } from './PowerDemo'
import { SolutionFinder } from './SolutionFinder'
import { TrustProcess } from './TrustProcess'
import { homeFaq, homeTrustRibbon } from './home-trust-data'
import { contactContent } from '@/data/contact-content'
import { getSupportPhones, telHref, whatsappHref } from '@/data/support'
import { clientLogos } from '@/data/clients'
import { socialLinks } from '@/lib/marketing/social'
import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { getServerSideURL } from '@/utilities/getURL'
import styles from './home.module.css'

const copy = {
  fa: {
    title: 'نوآور در صنعت الکترونیک ایران',
    description:
      'طراحی و تولید استابلایزر (تثبیت‌کننده ولتاژ)، یو پی اس و تجهیزات برق صنعتی؛ همراه با مشاوره، نصب و خدمات پس از فروش.',
    products: 'محصولات گروه صنعتی TBM',
    productsIntro: 'تجهیزات تخصصی برای حفاظت، کنترل و پایداری برق در کاربردهای مختلف',
    projects: 'حوزه‌های کاربرد و پروژه‌های صنعتی',
    projectsIntro: 'راهکارهای برق و انرژی برای محیط‌های صنعتی، زیرساختی، درمانی و سازمانی',
    crm: 'ثبت و پیگیری درخواست',
    crmText:
      'درخواست مشاوره، خرید یا خدمات پس از فروش را ثبت کنید و کد پیگیری بگیرید تا کارشناسان TBM آن را پیگیری کنند.',
    ai: 'مشاور هوشمند انتخاب محصول',
    aiText:
      'توضیح دهید چه تجهیزاتی دارید یا چه مشکلی در برق محل شما وجود دارد؛ مشاور با چند پرسش ساده، محصول مناسب را پیشنهاد می‌دهد.',
    contact: 'راه‌های ارتباط با ما',
    contactText: 'برای مشاوره خرید، استعلام و خدمات تخصصی با کارشناسان TBM در ارتباط باشید.',
    features: [
      'مشاوره فنی و مهندسی',
      'گارانتی متناسب با محصول',
      'تأمین قطعات و پشتیبانی',
      'نصب، راه‌اندازی و آموزش',
      'همراهی از انتخاب تا بهره‌برداری',
    ],
    stats: [
      ['۱۸+', 'سال تجربه تخصصی'],
      ['۱ تا ۲ سال', 'گارانتی، بسته به محصول'],
      ['۵ سال', 'خدمات پس از فروش اعلام‌شده'],
      ['تا ۲۴ ساعت', 'آمادگی نصب پس از ارسال'],
    ],
    assurances: [
      'تخصص در الکترونیک قدرت',
      'مشاوره پیش از خرید',
      'گارانتی محصولات',
      'خدمات و پشتیبانی',
      'تأمین قطعات تخصصی',
    ],
    clientsEyebrow: 'اعتماد صنایع',
    clientsTitle: 'برخی از مشتریان ما',
    clientsIntro: 'همراهی گروه صنعتی TBM با سازمان‌ها و صنایع بزرگ کشور',
    consultation: 'درخواست مشاوره',
    about: 'درباره گروه',
    productsCta: 'مشاهده محصولات',
    projectsCta: 'مشاهده حوزه‌ها',
    view: 'مشاهده جزئیات',
    all: 'همه محصولات',
    aiButton: 'شروع گفتگو با دستیار',
    crmButton: 'ثبت و پیگیری درخواست',
    contactButton: 'ارتباط با کارشناسان',
    phone: 'تماس با دفتر',
    email: 'ایمیل',
    quality: 'کیفیت',
    efficiency: 'کارایی',
    innovation: 'نوآوری',
  },
  en: {
    title: 'Innovation in Iran’s Power Electronics Industry',
    description:
      'Power electronics, voltage stabilization and reliable power solutions — from engineering consultation to commissioning and after-sales support.',
    products: 'TBM Industrial Group products',
    productsIntro:
      'Equipment for protecting, controlling and stabilizing power in commercial and industrial applications',
    projects: 'Industrial applications and projects',
    projectsIntro:
      'Power and energy solutions for industrial, infrastructure, healthcare and enterprise environments',
    crm: 'Register and track a request',
    crmText:
      'Register a consultation, sales or service request and receive a tracking code so the TBM team can follow up on it.',
    ai: 'Smart product advisor',
    aiText:
      'Tell us what equipment you have or what problem you see with your power supply. The advisor asks a few simple questions and suggests a suitable product.',
    contact: 'Contact our team',
    contactText: 'Talk to TBM specialists about product advice, quotations and technical services.',
    features: [
      'Technical and engineering advice',
      'Product-specific warranty',
      'Parts supply and support',
      'Installation and commissioning',
      'Support from selection to operation',
    ],
    stats: [
      ['18+', 'Years of experience'],
      ['1–2 years', 'Warranty by product'],
      ['5 years', 'Published after-sales term'],
      ['Up to 24h', 'Installation readiness after dispatch'],
    ],
    assurances: [
      'Power electronics expertise',
      'Pre-sales consultation',
      'Product warranty',
      'Service and support',
      'Specialized spare parts',
    ],
    clientsEyebrow: 'Trusted by industry',
    clientsTitle: 'Some of our customers',
    clientsIntro: 'TBM Industrial Group works with leading organizations and industries.',
    consultation: 'Request consultation',
    about: 'About TBM',
    productsCta: 'Explore products',
    projectsCta: 'Explore applications',
    view: 'View details',
    all: 'All products',
    aiButton: 'Start a conversation',
    crmButton: 'Register a request',
    contactButton: 'Contact specialists',
    phone: 'Office phone',
    email: 'Email',
    quality: 'Quality',
    efficiency: 'Efficiency',
    innovation: 'Innovation',
  },
  ar: {
    title: 'الابتكار في صناعة إلكترونيات القدرة في إيران',
    description:
      'تصميم وتصنيع معدات إلكترونيات القدرة وحلول تثبيت الجهد والطاقة الموثوقة، من الاستشارة الهندسية إلى التركيب وخدمات ما بعد البيع.',
    products: 'منتجات مجموعة TBM الصناعية',
    productsIntro: 'معدات لحماية الطاقة والتحكم بها وتثبيتها في التطبيقات التجارية والصناعية',
    projects: 'مجالات الاستخدام والمشاريع الصناعية',
    projectsIntro: 'حلول الكهرباء والطاقة للمنشآت الصناعية والبنية التحتية والقطاع الطبي والمؤسسات',
    crm: 'تسجيل الطلب ومتابعته',
    crmText: 'سجّل طلب الاستشارة أو المبيعات أو خدمات ما بعد البيع واحصل على رمز تتبع ليتابعه فريق TBM المختص.',
    ai: 'المستشار الذكي لاختيار المنتج',
    aiText:
      'اشرح ما لديك من أجهزة أو مشكلة الكهرباء في موقعك؛ يطرح المستشار أسئلة بسيطة ويقترح المنتج المناسب.',
    contact: 'تواصل مع فريقنا',
    contactText: 'تواصل مع متخصصي TBM للحصول على استشارة المنتجات والأسعار والخدمات الفنية.',
    features: [
      'استشارات فنية وهندسية',
      'ضمان حسب المنتج',
      'توفير القطع والدعم',
      'التركيب والتشغيل والتدريب',
      'مرافقة من الاختيار إلى التشغيل',
    ],
    stats: [
      ['+18', 'سنوات من الخبرة'],
      ['1–2 سنة', 'الضمان حسب المنتج'],
      ['5 سنوات', 'مدة خدمات ما بعد البيع المنشورة'],
      ['حتى 24 ساعة', 'الاستعداد للتركيب بعد الشحن'],
    ],
    assurances: [
      'خبرة في إلكترونيات القدرة',
      'استشارة قبل الشراء',
      'ضمان المنتجات',
      'الخدمات والدعم',
      'قطع غيار متخصصة',
    ],
    clientsEyebrow: 'ثقة القطاعات',
    clientsTitle: 'بعض عملائنا',
    clientsIntro: 'تعمل مجموعة TBM الصناعية مع مؤسسات وقطاعات رائدة.',
    consultation: 'طلب استشارة',
    about: 'عن المجموعة',
    productsCta: 'استكشف المنتجات',
    projectsCta: 'استكشف المجالات',
    view: 'عرض التفاصيل',
    all: 'جميع المنتجات',
    aiButton: 'ابدأ المحادثة',
    crmButton: 'تسجيل ومتابعة الطلب',
    contactButton: 'تواصل مع المتخصصين',
    phone: 'هاتف المكتب',
    email: 'البريد الإلكتروني',
    quality: 'الجودة',
    efficiency: 'الكفاءة',
    innovation: 'الابتكار',
  },
} as const

const products = [
  {
    title: ['استابلایزر و تثبیت ولتاژ', 'Voltage stabilizers', 'مثبتات الجهد'],
    desc: [
      'مدل‌های سرووموتوری، رله‌ای، استاتیک و هایبرید',
      'Servo, relay, static and hybrid technologies',
      'تقنيات السيرفو والريليه والستاتيك والهايبرد',
    ],
    image: '/images/tbm/stabilizer-hybrid.webp',
    href: '/products',
    icon: Gauge,
  },
  {
    title: ['یو پی اس (UPS)', 'UPS systems', 'أنظمة UPS'],
    desc: [
      'راهکارهای برق بدون وقفه برای تجهیزات حساس',
      'Uninterruptible power for sensitive equipment',
      'طاقة غير منقطعة للمعدات الحساسة',
    ],
    image: '/images/tbm/ups-online.webp',
    href: '/products/ups',
    icon: BatteryCharging,
  },
  {
    title: ['دیزل ژنراتور', 'Diesel generators', 'مولدات الديزل'],
    desc: [
      'تأمین برق اضطراری و تجهیزات جانبی',
      'Standby power and generator accessories',
      'الطاقة الاحتياطية وملحقات المولدات',
    ],
    image: '/images/tbm/generator-diesel.webp',
    href: '/products/generator-avr',
    icon: Zap,
  },
  {
    title: ['رگولاتور و قطعات AVR', 'AVR & regulators', 'منظمات الجهد AVR'],
    desc: [
      'قطعات کنترل و تنظیم ولتاژ ژنراتور',
      'Generator voltage control and regulation',
      'التحكم في جهد المولد وتنظيمه',
    ],
    image: '/images/tbm/avr-module.webp',
    href: '/products/generator-avr',
    icon: CircuitBoard,
  },
  {
    title: ['تابلو برق صنعتی', 'Industrial panels', 'اللوحات الكهربائية الصناعية'],
    desc: [
      'تابلوهای کنترل، توزیع و اتوماسیون',
      'Control, distribution and automation panels',
      'لوحات التحكم والتوزيع والأتمتة',
    ],
    image: '/images/tbm/panel-room.webp',
    href: '/products/industrial-panels',
    icon: Factory,
  },
  {
    title: ['تجهیزات و قطعات تخصصی', 'Power components', 'مكونات ومعدات متخصصة'],
    desc: [
      'تجهیزات موردنیاز برق و الکترونیک قدرت',
      'Specialized power and power-electronics components',
      'مكونات متخصصة للطاقة وإلكترونيات القدرة',
    ],
    image: '/images/tbm/avr-module-sx.webp',
    href: '/products',
    icon: Wrench,
  },
] as const

const projects = [
  {
    title: [
      'صنایع نفت، گاز و پتروشیمی',
      'Oil, gas & petrochemical',
      'النفط والغاز والبتروكيماويات',
    ],
    desc: [
      'تجهیزات برق و کنترل برای محیط‌های صنعتی',
      'Electrical and control equipment for industrial sites',
      'معدات الكهرباء والتحكم للمنشآت الصناعية',
    ],
    image: '/images/tbm/oil-gas.webp',
  },
  {
    title: ['مراکز درمانی و بیمارستانی', 'Healthcare facilities', 'المرافق الصحية والمستشفيات'],
    desc: [
      'توجه به تداوم برق تجهیزات حساس',
      'Power continuity for critical equipment',
      'استمرارية الطاقة للمعدات الحساسة',
    ],
    image: '/images/tbm/healthcare.webp',
  },
  {
    title: [
      'مراکز داده و زیرساخت',
      'Data centers & infrastructure',
      'مراكز البيانات والبنية التحتية',
    ],
    desc: [
      'راهکارهای برق پشتیبان و پایدار',
      'Reliable backup and stable power solutions',
      'حلول طاقة احتياطية ومستقرة',
    ],
    image: '/images/tbm/data-center.webp',
  },
  {
    title: ['کارخانجات و خطوط تولید', 'Factories & production lines', 'المصانع وخطوط الإنتاج'],
    desc: [
      'تثبیت ولتاژ و توزیع برق صنعتی',
      'Voltage stabilization and industrial distribution',
      'تثبيت الجهد وتوزيع الطاقة الصناعية',
    ],
    image: '/images/tbm/factory.webp',
  },
  {
    title: ['حضور در نمایشگاه‌های تخصصی', 'Industry exhibitions', 'المعارض الصناعية المتخصصة'],
    desc: [
      'معرفی محصولات و فناوری‌های TBM',
      'Presenting TBM products and technologies',
      'عرض منتجات وتقنيات TBM',
    ],
    image: '/images/tbm/exhibition.webp',
  },
] as const

const li = (locale: Locale) => (locale === 'en' ? 1 : locale === 'ar' ? 2 : 0)

export async function TbmHome({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const trustRibbon = homeTrustRibbon[locale] ?? homeTrustRibbon.fa
  const ribbonIcons = [Award, ShieldCheck, Wrench, Clock3]
  const c = (await getCMSContactContent(locale)) ?? contactContent[locale] ?? contactContent.fa
  const eitaa = socialLinks.find((link) => link.label === 'Eitaa')
  const url = getServerSideURL()
  const homeUrl = url + '/' + locale
  const primaryTel = telHref(getSupportPhones(locale, c).tehran)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': homeUrl + '#webpage',
        url: homeUrl,
        name: t.title,
        description: t.description,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': url + '/#website' },
        about: { '@id': url + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی',
            item: homeUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': homeUrl + '#faq',
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': url + '/#website' },
        mainEntity: (homeFaq[locale] ?? homeFaq.fa).map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  }

  return (
    <main className={styles.home} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className={styles.hero}>
        <HeroPowerScene
          className={styles.heroScene}
          anchor={locale === 'en' ? 'right' : 'left'}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy} data-motion="hero">
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span className={styles.liveDot} />
              {locale === 'en'
                ? 'TBM INDUSTRIAL GROUP'
                : locale === 'ar'
                  ? 'مجموعة TBM الصناعية'
                  : 'گروه صنعتی TBM'}
            </p>
            <h1>
              <span className={styles.heroTitle}>{t.title}</span>
            </h1>
            <p className={styles.heroDescription}>{t.description}</p>
            <VoltageWave locale={locale} />
            <div className={styles.heroActions}>
              <Link className={styles.primaryButton} href="/products">
                {t.productsCta}
                <ArrowUpLeft size={17} />
              </Link>
              <Link className={styles.secondaryButton} href="/about">
                {t.about}
                <ArrowUpLeft size={17} />
              </Link>
            </div>
            <div className={styles.heroPillars}>
              <div>
                <Gem size={25} />
                <strong>{t.quality}</strong>
                <small>
                  {locale === 'en'
                    ? 'Product-specific warranty'
                    : locale === 'ar'
                      ? 'ضمان حسب المنتج'
                      : 'گارانتی متناسب با محصول'}
                </small>
              </div>
              <div>
                <TrendingUp size={25} />
                <strong>{t.efficiency}</strong>
                <small>
                  {locale === 'en'
                    ? 'Reliable power performance'
                    : locale === 'ar'
                      ? 'أداء موثوق للطاقة'
                      : 'عملکرد مطمئن و پایدار'}
                </small>
              </div>
              <div>
                <Lightbulb size={25} />
                <strong>{t.innovation}</strong>
                <small>
                  {locale === 'en'
                    ? 'Engineering-led solutions'
                    : locale === 'ar'
                      ? 'حلول هندسية متخصصة'
                      : 'راهکارهای مهندسی و هوشمند'}
                </small>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.heroFeatureBar}>
          {t.features.map((item, i) => {
            const icons = [Headset, ShieldCheck, CircuitBoard, Wrench, Building2]
            const Icon = icons[i]
            return (
              <div className={styles.heroFeature} key={item}>
                <span>
                  <Icon size={19} />
                </span>
                <strong>{item}</strong>
              </div>
            )
          })}
        </div>
      </section>

      <section className={styles.trustRibbon} aria-label={trustRibbon.label}>
        <div className={styles.trustRibbonInner}>
          {trustRibbon.items.map((item, index) => {
            const Icon = ribbonIcons[index] ?? ShieldCheck
            return (
              <div className={styles.trustRibbonItem} key={item.title}>
                <span className={styles.trustRibbonIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className={styles.trustRibbonCopy}>
                  <strong>{item.title}</strong>
                  <small>{item.hint}</small>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <aside className={styles.quickDock}>
        <a href={whatsappHref(c)} target="_blank" rel="noreferrer" aria-label="WhatsApp">
          <span className={styles.whatsappMark}>◉</span>
        </a>
        {eitaa ? (
          <a href={eitaa.href} target="_blank" rel="noreferrer" aria-label="Eitaa">
            <Send size={19} />
          </a>
        ) : null}
        <a href={primaryTel} aria-label={t.phone}>
          <PhoneCall size={19} />
        </a>
        <a href={'mailto:' + c.emailAddresses.main} aria-label={t.email}>
          <Mail size={19} />
        </a>
        <Link href="/contact" aria-label={t.contactButton}>
          <Headset size={19} />
        </Link>
      </aside>

      <section className={styles.productsSection} id="products">
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>
            {locale === 'en'
              ? 'SOLUTIONS & EQUIPMENT'
              : locale === 'ar'
                ? 'الحلول والمعدات'
                : 'راهکارها و تجهیزات'}
          </p>
          <h2>{t.products}</h2>
          <p>{t.productsIntro}</p>
        </div>
        <div className={styles.productGrid} data-motion="depth-stagger" data-motion-tilt="true">
          {products.map((item, i) => {
            const Icon = item.icon
            return (
              <Link className={styles.productCard} href={item.href} key={i}>
                <span className={styles.cardShine} data-shine aria-hidden="true" />
                <div className={styles.productImageWrap}>
                  <Image
                    src={item.image}
                    alt={item.title[li(locale)]}
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 980px) 30vw, 16vw"
                    className={styles.productImage}
                  />
                  <span className={styles.productNumber}>0{i + 1}</span>
                  <span className={styles.productIcon}>
                    <Icon size={17} />
                  </span>
                </div>
                <div className={styles.productBody}>
                  <h3>{item.title[li(locale)]}</h3>
                  <p>{item.desc[li(locale)]}</p>
                  <span className={styles.productLink}>
                    {t.view}
                    <ArrowLeft size={14} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
        <div className={styles.productsFooter}>
          <Link href="/products" className={styles.outlineButton}>
            {t.all}
            <ArrowLeft size={15} />
          </Link>
        </div>
      </section>

      <SolutionFinder locale={locale} />

      <section className={styles.statsSection} data-motion="scroll-3d">
        <div className={styles.statsBrand}>
          <Image src="/tbm-group-logo.png" alt="TBM Group" width={104} height={55} />
        </div>
        {t.stats.map(([value, label]) => (
          <div className={styles.stat} key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <PowerDemo locale={locale} />

      <section className={styles.clientsSection} aria-labelledby="clients-title">
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>{t.clientsEyebrow}</p>
          <h2 id="clients-title">{t.clientsTitle}</h2>
          <p>{t.clientsIntro}</p>
        </div>
        <div className={styles.clientsMarquee}>
          <div className={styles.clientsTrack}>
            {[0, 1].map((groupIndex) => (
              <div
                className={styles.clientsGroup}
                key={groupIndex}
                aria-hidden={groupIndex === 1 ? true : undefined}
              >
                {clientLogos.map((src) => (
                  <div className={styles.clientItem} key={groupIndex + '-' + src}>
                    <Image
                      src={src}
                      alt=""
                      width={160}
                      height={70}
                      sizes="(max-width: 680px) 110px, 150px"
                      className={styles.clientLogo}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <CustomerCommitments locale={locale} />

      <TrustProcess locale={locale} />

      <section className={styles.gallerySection}>
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>
            {locale === 'en'
              ? 'ENGINEERING IN PRACTICE'
              : locale === 'ar'
                ? 'الخبرة الهندسية في التطبيق'
                : 'توان مهندسی در میدان عمل'}
          </p>
          <h2>{t.projects}</h2>
          <p>{t.projectsIntro}</p>
        </div>
        <InfiniteCardSlider
          items={projects.map((item) => ({
            title: item.title[li(locale)],
            description: item.desc[li(locale)],
            image: item.image,
            href: '/applications',
          }))}
          locale={locale}
          viewLabel={t.view}
        />
        <div className={styles.projectsFooter}>
          <Link href="/applications" className={styles.outlineButton}>
            {t.projectsCta}
            <ArrowLeft size={15} />
          </Link>
        </div>
      </section>

      <HomeKnowledge locale={locale} />

      <section className={styles.actionCards} data-motion="scroll-3d" data-motion-tilt="true">
        <article className={styles.actionCard}>
          <span className={styles.cardShine} data-shine aria-hidden="true" />
          <div className={styles.cardCopy}>
            <span className={styles.cardEyebrow}>
              {locale === 'en'
                ? 'REQUEST REGISTRATION & FOLLOW-UP'
                : locale === 'ar'
                  ? 'تسجيل الطلب ومتابعته'
                  : 'ثبت و پیگیری درخواست'}
            </span>
            <h2>{t.crm}</h2>
            <p>{t.crmText}</p>
            <ul>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Consultation and sales requests'
                  : locale === 'ar'
                    ? 'طلبات الاستشارة والمبيعات'
                    : 'ثبت درخواست مشاوره و فروش'}
              </li>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Service and support follow-up'
                  : locale === 'ar'
                    ? 'متابعة الخدمة والدعم'
                    : 'پیگیری خدمات و پشتیبانی'}
              </li>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Customer request tracking'
                  : locale === 'ar'
                    ? 'متابعة طلبات العملاء'
                    : 'دریافت کد پیگیری برای هر درخواست'}
              </li>
            </ul>
            <Link href="/crm" className={styles.cardButton}>
              {t.crmButton}
              <ArrowUpLeft size={15} />
            </Link>
          </div>
          <div className={styles.crmVisual}>
            <div className={styles.crmWindow}>
              <div className={styles.crmWindowTop}>
                <i />
                <i />
                <i />
                <span>TBM</span>
              </div>
              <div className={styles.crmMetric}>
                <b />
                <b />
                <b />
              </div>
              <div className={styles.crmChart}>
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className={styles.crmRows}>
                <i />
                <i />
                <i />
              </div>
            </div>
            <span className={styles.crmSeal}>TBM</span>
          </div>
        </article>
        <article className={styles.actionCard}>
          <span className={styles.cardShine} data-shine aria-hidden="true" />
          <div className={styles.aiVisual}>
            <span className={styles.aiVisualRing} />
            <span className={styles.aiVisualRingAlt} />
            <span className={styles.aiRobot}>
              <Bot size={65} strokeWidth={1.2} />
            </span>
            <i />
            <i />
            <i />
          </div>
          <div className={styles.cardCopy}>
            <span className={styles.cardEyebrow}>
              {locale === 'en'
                ? 'SMART PRODUCT ADVISOR'
                : locale === 'ar'
                  ? 'المستشار الذكي لاختيار المنتج'
                  : 'مشاور هوشمند انتخاب محصول'}
            </span>
            <h2>{t.ai}</h2>
            <p>{t.aiText}</p>
            <ul>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Guided product selection'
                  : locale === 'ar'
                    ? 'اختيار المنتجات بإرشاد'
                    : 'مشاوره هوشمند محصولات'}
              </li>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Technical requirements'
                  : locale === 'ar'
                    ? 'جمع المتطلبات الفنية'
                    : 'پرسش‌های ساده و مرحله‌به‌مرحله'}
              </li>
              <li>
                <CheckCircle2 size={14} />
                {locale === 'en'
                  ? 'Engineer escalation when needed'
                  : locale === 'ar'
                    ? 'إحالة إلى المهندس عند الحاجة'
                    : 'ارجاع به کارشناس در صورت نیاز'}
              </li>
            </ul>
            <OpenChatButton className={styles.cardButton} label={t.aiButton} />
          </div>
        </article>
        <article className={styles.actionCard}>
          <span className={styles.cardShine} data-shine aria-hidden="true" />
          <div className={styles.contactCardCopy}>
            <span className={styles.cardEyebrow}>
              {locale === 'en'
                ? 'CONTACT OUR SPECIALISTS'
                : locale === 'ar'
                  ? 'تواصل مع المتخصصين'
                  : 'ارتباط با کارشناسان'}
            </span>
            <h2>{t.contact}</h2>
            <p>{t.contactText}</p>
            <div className={styles.contactPhoneList}>
              <SupportPhoneList
                locale={locale}
                layout="list"
                dense
                ids={['tehran', 'salesPrimary', 'afterSales']}
              />
            </div>
            <a href={'mailto:' + c.emailAddresses.main}>
              <Mail size={16} />
              {c.emailAddresses.main}
            </a>
            <span className={styles.contactAddress}>
              <MapPin size={16} />
              {c.address}
            </span>
            <Link href="/contact" className={styles.cardButton}>
              {t.contactButton}
              <ArrowUpLeft size={15} />
            </Link>
          </div>
          <div className={styles.contactVisual} aria-hidden="true">
            <span className={styles.contactRing} />
            <span className={styles.contactRingAlt} />
            <span className={styles.contactIcon}>
              <Headset size={58} strokeWidth={1.35} />
            </span>
            <i />
            <i />
            <i />
          </div>
        </article>
      </section>

      <section className={styles.assuranceBar}>
        {t.assurances.map((item, i) => {
          const icons = [Award, Headset, ShieldCheck, Wrench, CircuitBoard]
          const Icon = icons[i]
          return (
            <div key={item}>
              <Icon size={24} />
              <span>{item}</span>
            </div>
          )
        })}
      </section>

      <HomeFaq locale={locale} />
    </main>
  )
}
