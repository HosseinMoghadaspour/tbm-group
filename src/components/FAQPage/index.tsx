import { ArrowLeft, ArrowUpLeft, BatteryCharging, Gauge, Headphones, ShieldCheck, Wrench } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import styles from './faq.module.css'

type FaqItem = { question: string; answer: string }
type FaqGroup = { title: string; items: FaqItem[] }

const content: Record<Locale, {
  eyebrow: string
  title: string
  intro: string
  home: string
  groups: FaqGroup[]
  cta: string
  ctaText: string
  contact: string
}> = {
  fa: {
    eyebrow: 'راهنمای مشتریان',
    title: 'پرسش‌های متداول درباره استابلایزر، UPS و خدمات TBM',
    intro: 'پاسخ پرسش‌های رایج درباره انتخاب تجهیزات، استعلام قیمت، نصب، گارانتی و خدمات پس از فروش گروه صنعتی TBM.',
    home: 'صفحه اصلی',
    groups: [
      {
        title: 'انتخاب و خرید محصول',
        items: [
          { question: 'برای انتخاب استابلایزر مناسب چه اطلاعاتی لازم است؟', answer: 'نوع مصرف‌کننده، توان یا جریان مصرفی، تک‌فاز یا سه‌فاز بودن، حداقل ولتاژ برق ورودی، طول و جنس کابل و شرایط محل نصب برای انتخاب ظرفیت و مدل مناسب اهمیت دارند. برای دریافت پیشنهاد دقیق، این اطلاعات را در فرم مشاوره ثبت کنید.' },
          { question: 'تفاوت استابلایزر و UPS چیست؟', answer: 'استابلایزر برای تنظیم و تثبیت ولتاژ برق ورودی به کار می‌رود. UPS علاوه بر مدیریت تغذیه، انرژی ذخیره‌شده را هنگام قطع برق در اختیار مصرف‌کننده قرار می‌دهد. انتخاب بین این دو به نیاز شما و حساسیت تجهیزات بستگی دارد.' },
          { question: 'استابلایزر هایبرید، سرووموتوری، رله‌ای و استاتیک چه تفاوتی دارند؟', answer: 'این گروه‌ها از فناوری‌های متفاوتی برای تنظیم ولتاژ استفاده می‌کنند. تفاوت عملکرد، دقت، سرعت و تناسب هر مدل باید با مشخصات فنی همان دستگاه و نوع بار مقایسه شود. پیش از خرید، نوع مصرف و شرایط برق محل را با کارشناس TBM مطرح کنید.' },
          { question: 'برای استعلام قیمت و موجودی چه کار کنم؟', answer: 'قیمت و موجودی ممکن است با مدل، ظرفیت و زمان سفارش تغییر کند. برای دریافت اطلاعات به‌روز با واحد فروش تماس بگیرید یا فرم درخواست مشاوره را تکمیل کنید.' },
        ],
      },
      {
        title: 'نصب، گارانتی و پشتیبانی',
        items: [
          { question: 'آیا خدمات نصب و راه‌اندازی ارائه می‌شود؟', answer: 'در وب‌سایت رسمی TBM اعلام شده است که پس از ارسال دستگاه، امکان هماهنگی اعزام نیروی متخصص برای نصب، راه‌اندازی و آموزش وجود دارد. زمان و محدوده خدمات برای هر سفارش باید با کارشناسان تأیید شود.' },
          { question: 'مدت گارانتی و خدمات پس از فروش محصولات چقدر است؟', answer: 'طبق اطلاعات منتشرشده در وب‌سایت شرکت، محصولات یک سال گارانتی دارند و برای برخی محصولات گارانتی دو ساله در نظر گرفته شده است. همچنین پنج سال خدمات پس از فروش و تأمین قطعات اعلام شده؛ شرایط دقیق هر مدل را هنگام خرید بررسی کنید.' },
          { question: 'برای ثبت درخواست تعمیر یا شکایت چه اطلاعاتی لازم است؟', answer: 'نام دستگاه، مدل، شماره سریال، تاریخ خرید، شماره تماس و شرح دقیق مشکل را آماده کنید. از صفحه تماس با ما موضوع «خدمات پس از فروش و تعمیرات» یا «ثبت شکایت یا انتقاد» را انتخاب کنید.' },
          { question: 'چطور مدارک یا تصاویر مربوط به درخواست را ارسال کنم؟', answer: 'فرم سایت در حال حاضر اطلاعات تماس و متن درخواست را ثبت می‌کند. برای ارسال عکس، فایل فنی یا مستندات، آن‌ها را به ایمیل info@tbmgroup.ir ارسال کنید و نام و شماره تماس خود را در پیام بنویسید.' },
        ],
      },
    ],
    cta: 'پاسخ پرسش خود را پیدا نکردید؟',
    ctaText: 'مشخصات تجهیز و شرایط برق محل را بفرستید تا راهنمایی دقیق‌تری دریافت کنید.',
    contact: 'ارتباط با کارشناسان',
  },
  en: {
    eyebrow: 'Customer guide',
    title: 'Frequently asked questions about stabilizers, UPS and TBM services',
    intro: 'Answers to common questions about equipment selection, quotations, installation, warranty and after-sales service.',
    home: 'Home',
    groups: [
      {
        title: 'Product selection and purchasing',
        items: [
          { question: 'What information is needed to select a voltage stabilizer?', answer: 'Load type, power or current, single- or three-phase supply, minimum input voltage, cable length and type, and installation conditions help determine the right capacity and model.' },
          { question: 'What is the difference between a stabilizer and a UPS?', answer: 'A stabilizer regulates incoming voltage. A UPS also provides stored energy to connected equipment when mains power fails. The right option depends on the application and equipment sensitivity.' },
          { question: 'How do hybrid, servo, relay and static stabilizers differ?', answer: 'These categories use different voltage regulation technologies. Compare the performance and suitability of each model against its technical specifications and the connected load. Discuss your power conditions with a TBM specialist before purchase.' },
          { question: 'How can I check current pricing and availability?', answer: 'Prices and availability may vary by model, capacity and order timing. Contact the sales team or submit a consultation request for current information.' },
        ],
      },
      {
        title: 'Installation, warranty and support',
        items: [
          { question: 'Does TBM provide installation and commissioning?', answer: 'The official TBM website states that specialist installation, commissioning and user training can be arranged after equipment shipment. Confirm the timing and service scope for each order.' },
          { question: 'How long is the product warranty and after-sales service?', answer: 'The company website states a one-year warranty, with a two-year warranty for some products, and five years of after-sales service and parts support. Confirm the exact terms for the selected model.' },
          { question: 'What information is needed for a repair or complaint request?', answer: 'Prepare the device name, model, serial number, purchase date, contact number and a clear description of the issue. Use the contact page and select the relevant request subject.' },
          { question: 'How can I send photos or technical documents?', answer: 'The website form currently records contact details and text. Email technical files or images to info@tbmgroup.ir and include your name and phone number.' },
        ],
      },
    ],
    cta: 'Could not find the answer you need?',
    ctaText: 'Share your equipment details and site conditions so our specialists can guide you.',
    contact: 'Contact our specialists',
  },
  ar: {
    eyebrow: 'دليل العملاء',
    title: 'الأسئلة الشائعة حول مثبتات الجهد وأنظمة UPS وخدمات TBM',
    intro: 'إجابات عن الأسئلة المتكررة حول اختيار المعدات والأسعار والتركيب والضمان وخدمات ما بعد البيع.',
    home: 'الرئيسية',
    groups: [
      {
        title: 'اختيار المنتجات والشراء',
        items: [
          { question: 'ما المعلومات المطلوبة لاختيار مثبت الجهد المناسب؟', answer: 'يساعد نوع الحمل والقدرة أو التيار ونظام الطور الواحد أو الثلاثي والحد الأدنى لجهد الإدخال وطول الكابل ونوعه وظروف التركيب في تحديد السعة والطراز المناسبين.' },
          { question: 'ما الفرق بين مثبت الجهد ونظام UPS؟', answer: 'ينظم مثبت الجهد جهد التغذية الداخلة، بينما يوفر نظام UPS أيضاً طاقة مخزنة للمعدات عند انقطاع الكهرباء. يعتمد الاختيار على التطبيق وحساسية المعدات.' },
          { question: 'ما الفرق بين المثبت الهجين وسيرفو والريليه والاستاتيكي؟', answer: 'تستخدم هذه الفئات تقنيات مختلفة لتنظيم الجهد. ينبغي مقارنة الأداء والملاءمة بالمواصفات الفنية للطراز ونوع الحمل، ومناقشة ظروف الكهرباء مع متخصص TBM قبل الشراء.' },
          { question: 'كيف يمكن معرفة السعر والتوفر الحاليين؟', answer: 'قد تختلف الأسعار والتوفر حسب الطراز والسعة وتوقيت الطلب. تواصل مع المبيعات أو أرسل طلب استشارة للحصول على المعلومات الحالية.' },
        ],
      },
      {
        title: 'التركيب والضمان والدعم',
        items: [
          { question: 'هل توفر TBM خدمة التركيب والتشغيل؟', answer: 'يذكر الموقع الرسمي لـ TBM إمكانية تنسيق التركيب والتشغيل وتدريب المستخدم بعد شحن الجهاز. يرجى تأكيد الوقت ونطاق الخدمة لكل طلب.' },
          { question: 'ما مدة الضمان وخدمات ما بعد البيع؟', answer: 'يذكر موقع الشركة ضماناً لمدة سنة، وضماناً لمدة سنتين لبعض المنتجات، وخمس سنوات لخدمات ما بعد البيع والقطع. يرجى تأكيد الشروط الدقيقة للطراز المختار.' },
          { question: 'ما المعلومات المطلوبة لطلب إصلاح أو تقديم شكوى؟', answer: 'جهّز اسم الجهاز وطرازه ورقمه التسلسلي وتاريخ الشراء ورقم الاتصال ووصفاً واضحاً للمشكلة. استخدم صفحة الاتصال واختر موضوع الطلب المناسب.' },
          { question: 'كيف أرسل الصور أو المستندات الفنية؟', answer: 'يسجل نموذج الموقع حالياً بيانات الاتصال والرسائل النصية. أرسل الملفات الفنية أو الصور إلى info@tbmgroup.ir مع ذكر اسمك ورقم هاتفك.' },
        ],
      },
    ],
    cta: 'لم تجد الإجابة التي تبحث عنها؟',
    ctaText: 'شارك تفاصيل معداتك وظروف الموقع ليقدم لك فريقنا الإرشاد المناسب.',
    contact: 'تواصل مع متخصصينا',
  },
}

const icons = [Gauge, BatteryCharging, Wrench, ShieldCheck]

export function FAQPage({ locale }: { locale: Locale }) {
  const t = content[locale] ?? content.fa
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
