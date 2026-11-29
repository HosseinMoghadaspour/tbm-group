import React from 'react'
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
import type { Locale } from '@/i18n/routing'
import { ContactRequestForm } from './ContactRequestForm'
import styles from './contact.module.css'

type ContactCopy = {
  eyebrow: string
  title: string
  intro: string
  home: string
  benefits: { title: string; description: string }[]
  waysEyebrow: string
  waysTitle: string
  email: string
  phone: string
  fax: string
  sellers: string
  afterSales: string
  emergency: string
  headOffice: string
  address: string
  mapTitle: string
  mapCta: string
  requestEyebrow: string
  requestTitle: string
  requestText: string
  formSideTitle: string
  formSideItems: { title: string; description: string }[]
  facts: { value: string; label: string }[]
  faqEyebrow: string
  faqTitle: string
  faq: { q: string; a: string }[]
  ctaTitle: string
  ctaText: string
  ctaLabel: string
}

const copy: Record<Locale, ContactCopy> = {
  fa: {
    eyebrow: 'تماس با ما',
    title: 'ارتباط مستقیم با متخصصان گروه صنعتی TBM',
    intro: 'برای مشاوره خرید، استعلام قیمت، خدمات پس از فروش یا ثبت درخواست و شکایت، از راه‌های ارتباطی زیر با کارشناسان ما در تماس باشید.',
    home: 'صفحه اصلی',
    benefits: [
      { title: 'پاسخ‌گویی و راهنمایی', description: 'مشاوره رایگان برای انتخاب راهکار متناسب با نیاز شما' },
      { title: 'مشاوره تخصصی', description: 'ارتباط با کارشناسان آشنا به تجهیزات برق و الکترونیک قدرت' },
      { title: 'پیگیری درخواست', description: 'ثبت درخواست برای پیگیری توسط واحد مرتبط' },
      { title: 'حفظ محرمانگی', description: 'استفاده از اطلاعات تماس برای پیگیری درخواست شما' },
    ],
    waysEyebrow: 'راه‌های ارتباطی',
    waysTitle: 'از مسیر مناسب با واحد مربوطه ارتباط بگیرید',
    email: 'ایمیل',
    phone: 'تلفن',
    fax: 'فکس',
    sellers: 'فروشندگان و مشاوره خرید',
    afterSales: 'خدمات پس از فروش',
    emergency: 'ارتباط فوری (SOS)',
    headOffice: 'آدرس دفتر مرکزی و کارخانه',
    address: 'ایران، استان خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    mapTitle: 'موقعیت دفتر مرکزی گروه صنعتی TBM در دزفول',
    mapCta: 'مسیریابی در گوگل مپ',
    requestEyebrow: 'ثبت درخواست و شکایت',
    requestTitle: 'پیام خود را برای واحد مربوطه ارسال کنید',
    requestText: 'فرم زیر را تکمیل کنید تا درخواست شما با موضوع مشخص در سیستم پیگیری ثبت شود.',
    formSideTitle: 'درخواست شما با دقت بررسی می‌شود',
    formSideItems: [
      { title: 'حفظ اطلاعات', description: 'اطلاعات تماس شما فقط برای پیگیری درخواست استفاده می‌شود.' },
      { title: 'ارجاع هدفمند', description: 'موضوع انتخابی به کارشناسان واحد مرتبط کمک می‌کند درخواست را بهتر بررسی کنند.' },
      { title: 'پاسخ‌گویی تخصصی', description: 'برای مسائل فنی، مدل دستگاه و شرح دقیق مشکل را در پیام بنویسید.' },
    ],
    facts: [
      { value: '۱۳۷۹', label: 'سال آغاز فعالیت گروه صنعتی TBM' },
      { value: '۱ تا ۲ سال', label: 'گارانتی محصولات، بسته به مدل' },
      { value: '۵ سال', label: 'خدمات پس از فروش اعلام‌شده' },
      { value: 'تا ۲۴ ساعت', label: 'آمادگی نصب پس از ارسال دستگاه' },
    ],
    faqEyebrow: 'پاسخ به پرسش‌های متداول',
    faqTitle: 'پیش از تماس، پاسخ پرسش‌های رایج را ببینید',
    faq: [
      { q: 'دفتر مرکزی گروه صنعتی TBM کجا قرار دارد؟', a: 'دفتر مرکزی و کارخانه گروه صنعتی TBM در استان خوزستان، شهر دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹ قرار دارد. نقشه و لینک مسیریابی در همین صفحه درج شده است.' },
      { q: 'برای خرید یا دریافت مشاوره استابلایزر و UPS با کدام شماره تماس بگیرم؟', a: 'برای ارتباط با دفتر و واحد فروش می‌توانید با شماره ۰۲۱۸۸۷۰۰۲۸۰ یا شماره همراه فروش ۰۹۰۵۸۶۳۰۴۴۲ تماس بگیرید. همچنین امکان ارسال درخواست از طریق فرم همین صفحه وجود دارد.' },
      { q: 'چطور درخواست خدمات پس از فروش یا شکایت ثبت کنم؟', a: 'در فرم ثبت درخواست، موضوع «خدمات پس از فروش و تعمیرات» یا «ثبت شکایت یا انتقاد» را انتخاب کنید، شماره تماس و شرح کامل موضوع را وارد کنید تا درخواست در سیستم پیگیری ثبت شود.' },
      { q: 'آیا برای ارسال مدارک فنی امکان پیوست فایل وجود دارد؟', a: 'فرم آنلاین در حال حاضر برای ثبت متن و اطلاعات تماس استفاده می‌شود. برای ارسال فایل فنی، عکس یا مستندات، آن‌ها را به نشانی info@tbmgroup.ir ایمیل کنید و نام و شماره تماس خود را در پیام بنویسید.' },
      { q: 'آیا امکان نصب و راه‌اندازی تجهیزات در محل وجود دارد؟', a: 'در وب‌سایت رسمی TBM اعلام شده است که این مجموعه تا ۲۴ ساعت پس از ارسال دستگاه، برای نصب، راه‌اندازی و آموزش کار با دستگاه با اعزام نیروی متخصص آماده ارائه خدمات است. هماهنگی شرایط هر سفارش از طریق کارشناسان انجام می‌شود.' },
    ],
    ctaTitle: 'برای انتخاب تجهیزات مناسب نیاز به راهنمایی دارید؟',
    ctaText: 'نوع مصرف‌کننده، توان موردنیاز و شرایط برق محل نصب را با کارشناسان TBM مطرح کنید.',
    ctaLabel: 'درخواست مشاوره',
  },
  en: {
    eyebrow: 'Contact us',
    title: 'Talk directly with TBM Industrial Group specialists',
    intro: 'Contact our team for product advice, quotations, after-sales service, or to submit a request or complaint.',
    home: 'Home',
    benefits: [
      { title: 'Guidance and response', description: 'Free consultation to help identify a suitable solution' },
      { title: 'Technical consultation', description: 'Speak with specialists in power and electrical equipment' },
      { title: 'Request follow-up', description: 'Submit a request for review by the relevant team' },
      { title: 'Information privacy', description: 'Your contact details are used to follow up on your request' },
    ],
    waysEyebrow: 'Contact channels',
    waysTitle: 'Choose the right channel for your request',
    email: 'Email',
    phone: 'Telephone',
    fax: 'Fax',
    sellers: 'Sales and product advice',
    afterSales: 'After-sales service',
    emergency: 'Urgent contact (SOS)',
    headOffice: 'Head office and factory',
    address: 'No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran',
    mapTitle: 'TBM Industrial Group head office in Dezful',
    mapCta: 'Get directions on Google Maps',
    requestEyebrow: 'Requests and complaints',
    requestTitle: 'Send your message to the relevant team',
    requestText: 'Complete the form to register your request with a clear subject for follow-up.',
    formSideTitle: 'Your request will be reviewed',
    formSideItems: [
      { title: 'Information privacy', description: 'Your contact details are used only to follow up on your request.' },
      { title: 'Relevant routing', description: 'Selecting a subject helps the right team review your request.' },
      { title: 'Technical details', description: 'For technical issues, include the equipment model and a clear description.' },
    ],
    facts: [
      { value: '2000', label: 'Year TBM Industrial Group began operations' },
      { value: '1–2 years', label: 'Product warranty, depending on model' },
      { value: '5 years', label: 'Published after-sales service term' },
      { value: 'Up to 24 hours', label: 'Installation readiness after shipment' },
    ],
    faqEyebrow: 'Frequently asked questions',
    faqTitle: 'Quick answers before you contact us',
    faq: [
      { q: 'Where is the TBM Industrial Group head office?', a: 'The head office and factory are located at No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran. A map and directions link are provided on this page.' },
      { q: 'Which number should I call for stabilizer or UPS sales advice?', a: 'For sales and product consultation, call +98 21 8870 0280 or +98 905 863 0442. You can also submit a request using the form on this page.' },
      { q: 'How can I submit an after-sales or complaint request?', a: 'Choose “After-sales service and repairs” or “Complaint or feedback” in the form, then provide your phone number and a clear description.' },
      { q: 'Can I attach technical documents to the online form?', a: 'The online form currently collects contact details and text messages. Send technical files, images or documents to info@tbmgroup.ir and include your name and phone number.' },
      { q: 'Does TBM provide equipment installation and commissioning?', a: 'The official TBM website states that specialist installation, commissioning and user training can be arranged within 24 hours after equipment shipment. Confirm the details with the team for each order.' },
    ],
    ctaTitle: 'Need help selecting the right equipment?',
    ctaText: 'Discuss the load type, required capacity and site power conditions with TBM specialists.',
    ctaLabel: 'Request consultation',
  },
  ar: {
    eyebrow: 'اتصل بنا',
    title: 'تواصل مباشرة مع متخصصي مجموعة TBM الصناعية',
    intro: 'تواصل مع فريقنا للحصول على استشارة المنتجات أو الأسعار أو خدمات ما بعد البيع أو لتقديم طلب أو شكوى.',
    home: 'الرئيسية',
    benefits: [
      { title: 'الرد والإرشاد', description: 'استشارة مجانية للمساعدة في اختيار الحل المناسب' },
      { title: 'استشارة فنية', description: 'التواصل مع متخصصين في معدات الطاقة والكهرباء' },
      { title: 'متابعة الطلب', description: 'تسجيل الطلب لمراجعته من قبل الفريق المختص' },
      { title: 'سرية المعلومات', description: 'تُستخدم بيانات الاتصال لمتابعة طلبك' },
    ],
    waysEyebrow: 'طرق التواصل',
    waysTitle: 'اختر قناة التواصل المناسبة لطلبك',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    fax: 'الفاكس',
    sellers: 'المبيعات واستشارة المنتجات',
    afterSales: 'خدمات ما بعد البيع',
    emergency: 'الاتصال العاجل (SOS)',
    headOffice: 'المكتب الرئيسي والمصنع',
    address: 'رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران',
    mapTitle: 'المكتب الرئيسي لمجموعة TBM الصناعية في دزفول',
    mapCta: 'الاتجاهات عبر خرائط Google',
    requestEyebrow: 'تسجيل الطلبات والشكاوى',
    requestTitle: 'أرسل رسالتك إلى الفريق المختص',
    requestText: 'أكمل النموذج لتسجيل طلبك بموضوع واضح حتى تتم متابعته.',
    formSideTitle: 'سيتم مراجعة طلبك بعناية',
    formSideItems: [
      { title: 'سرية المعلومات', description: 'تُستخدم بيانات الاتصال لمتابعة طلبك فقط.' },
      { title: 'التوجيه المناسب', description: 'يساعد اختيار الموضوع الفريق المختص على مراجعة طلبك.' },
      { title: 'التفاصيل الفنية', description: 'للمشكلات الفنية، اذكر طراز الجهاز ووصفاً واضحاً للمشكلة.' },
    ],
    facts: [
      { value: '2000', label: 'سنة بدء نشاط مجموعة TBM الصناعية' },
      { value: '1–2 سنة', label: 'ضمان المنتج حسب الطراز' },
      { value: '5 سنوات', label: 'مدة خدمات ما بعد البيع المنشورة' },
      { value: 'حتى 24 ساعة', label: 'الاستعداد للتركيب بعد الشحن' },
    ],
    faqEyebrow: 'الأسئلة الشائعة',
    faqTitle: 'إجابات سريعة قبل التواصل معنا',
    faq: [
      { q: 'أين يقع المكتب الرئيسي لمجموعة TBM الصناعية؟', a: 'يقع المكتب الرئيسي والمصنع في رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران. تتوفر الخريطة ورابط الاتجاهات في هذه الصفحة.' },
      { q: 'ما الرقم المناسب لاستشارة المبيعات حول مثبتات الجهد أو UPS؟', a: 'للتواصل مع المبيعات والاستشارات، اتصل على +98 21 8870 0280 أو +98 905 863 0442. ويمكنك أيضاً إرسال طلب عبر النموذج في هذه الصفحة.' },
      { q: 'كيف أقدم طلب خدمة ما بعد البيع أو شكوى؟', a: 'اختر «خدمات ما بعد البيع والإصلاح» أو «شكوى أو ملاحظات» في النموذج، ثم أدخل رقم هاتفك ووصفاً واضحاً للموضوع.' },
      { q: 'هل يمكن إرفاق مستندات فنية بالنموذج؟', a: 'يجمع النموذج الإلكتروني حالياً بيانات الاتصال والرسائل النصية. أرسل الملفات الفنية أو الصور أو المستندات إلى info@tbmgroup.ir مع ذكر اسمك ورقم هاتفك.' },
      { q: 'هل توفر TBM خدمة تركيب المعدات وتشغيلها؟', a: 'يذكر الموقع الرسمي لـ TBM أن الشركة مستعدة لترتيب التركيب والتشغيل وتدريب المستخدم خلال 24 ساعة بعد شحن الجهاز. يرجى تأكيد التفاصيل مع الفريق لكل طلب.' },
    ],
    ctaTitle: 'هل تحتاج إلى مساعدة في اختيار المعدات المناسبة؟',
    ctaText: 'ناقش نوع الحمل والقدرة المطلوبة وظروف الكهرباء في موقع التركيب مع متخصصي TBM.',
    ctaLabel: 'طلب استشارة',
  },
}

const mapUrl = 'https://www.google.com/maps/search/?api=1&query=32.375985%2C48.392542'

export function ContactPage({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const baseUrl = 'https://tbmgroup.ir'
  const pageUrl = baseUrl + '/' + locale + '/contact'

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        '@id': baseUrl + '/#business',
        name: 'گروه صنعتی TBM',
        alternateName: ['TBM Industrial Group', 'TBM Group'],
        url: baseUrl + '/',
        email: 'info@tbmgroup.ir',
        telephone: ['+98-21-88700280', '+98-61-42329070', '+98-905-863-0442', '+98-900-242-8585', '+98-992-554-2114', '+98-912-074-5215'],
        faxNumber: '+98-61-42322922',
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
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            telephone: '+98-21-88700280',
            email: 'Sales@tbmgroup.ir',
            availableLanguage: ['Persian', 'English', 'Arabic'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            telephone: '+98-992-554-2114',
            availableLanguage: ['Persian'],
          },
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
          src="https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=2200&q=88"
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
            <div className={styles.breadcrumb}>
              <a href={'/' + locale}>{t.home}</a>
              <ArrowLeft size={13} />
              <span>{t.eyebrow}</span>
            </div>
            <p className={styles.heroEyebrow}>{t.eyebrow}</p>
            <h1 id="contact-title">{t.title}</h1>
            <p>{t.intro}</p>
          </div>
          <div className={styles.heroMark} aria-hidden="true">
            <span className={styles.markSquare} />
            <strong>TBM</strong>
            <small>INDUSTRIAL GROUP</small>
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

      <section className={styles.contactWays} aria-labelledby="ways-title">
        <div className={styles.sectionTitle}>
          <span />
          <div><p>{t.waysEyebrow}</p><h2 id="ways-title">{t.waysTitle}</h2></div>
          <span />
        </div>

        <div className={styles.contactGrid}>
          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Mail size={23} /></span>
            <h3>{t.email}</h3>
            <a dir="ltr" href="mailto:info@tbmgroup.ir">info@tbmgroup.ir</a>
            <a dir="ltr" href="mailto:Sales@tbmgroup.ir">Sales@tbmgroup.ir</a>
            <a dir="ltr" href="mailto:Salesmanager@tbmgroup.ir">Salesmanager@tbmgroup.ir</a>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Phone size={23} /></span>
            <h3>{t.phone}</h3>
            <a dir="ltr" href="tel:+982188700280">021 8870 0280</a>
            <a dir="ltr" href="tel:+986142329070">061 4232 9070</a>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Printer size={23} /></span>
            <h3>{t.fax}</h3>
            <span className={styles.contactNumber} dir="ltr">061 4232 2922</span>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Building2 size={23} /></span>
            <h3>{t.sellers}</h3>
            <a dir="ltr" href="tel:+989058630442">0905 863 0442</a>
            <a dir="ltr" href="tel:+989002428585">0900 242 8585</a>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Wrench size={23} /></span>
            <h3>{t.afterSales}</h3>
            <a dir="ltr" href="tel:+989925542114">0992 554 2114</a>
          </article>

          <article className={styles.contactCard}>
            <span className={styles.cardIcon}><Siren size={23} /></span>
            <h3>{t.emergency}</h3>
            <a dir="ltr" href="tel:+989120745215">0912 074 5215</a>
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
          <a className={styles.sidebarPhone} href="tel:+982188700280">
            <Phone size={17} /><bdi>021 8870 0280</bdi>
          </a>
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
        <a href="#contact-form">{t.ctaLabel}<ArrowUpLeft size={17} /></a>
      </section>
    </main>
  )
}
