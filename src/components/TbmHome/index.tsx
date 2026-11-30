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

type HomeCopy = {
  eyebrow: string
  title: string
  description: string
  primaryCta: string
  secondaryCta: string
  trust: string[]
  productsEyebrow: string
  productsTitle: string
  productsDescription: string
  products: { title: string; description: string; image: string; alt: string }[]
  aboutEyebrow: string
  aboutTitle: string
  aboutText: string[]
  stats: { value: string; label: string }[]
  sectorsEyebrow: string
  sectorsTitle: string
  sectors: { title: string; description: string; image: string; alt: string }[]
  servicesEyebrow: string
  servicesTitle: string
  services: { title: string; description: string }[]
  contactEyebrow: string
  contactTitle: string
  contactText: string
  contactCta: string
  address: string
  emailLabel: string
  phoneLabel: string
  aboutLink: string
  viewAll: string
  formTitle: string
  formText: string
}

const image = {
  hero: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=2200&q=88',
  stabilizer: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=82',
  ups: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=82',
  generator: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=900&q=82',
  panel: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=82',
  winding: 'https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=900&q=82',
  components: 'https://images.unsplash.com/photo-1581092335878-2d9ff86ca2bf?auto=format&fit=crop&w=900&q=82',
  oil: 'https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1000&q=82',
  factory: 'https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=1000&q=82',
  data: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=82',
  healthcare: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1000&q=82',
}

const content: Record<Locale, HomeCopy> = {
  fa: {
    eyebrow: 'گروه صنعتی TBM | از سال ۱۳۷۹',
    title: 'تولید استابلایزر و تجهیزات الکترونیک قدرت برای برق صنعتی',
    description:
      'گروه صنعتی TBM از سال ۱۳۷۹ طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات تخصصی برق است؛ از استابلایزر و UPS تا تابلو برق صنعتی و تجهیزات برق پشتیبان.',
    primaryCta: 'مشاهده محصولات و راهکارها',
    secondaryCta: 'درخواست مشاوره تخصصی',
    trust: ['طراحی و تولید تجهیزات الکترونیک قدرت', 'مشاوره فنی پیش از خرید', 'نصب، راه‌اندازی و آموزش', 'گارانتی و خدمات پس از فروش'],
    productsEyebrow: 'محصولات و تجهیزات',
    productsTitle: 'تجهیزات برق و انرژی متناسب با نیاز شما',
    productsDescription:
      'از کنترل و تثبیت ولتاژ تا تأمین برق بدون وقفه و تجهیزات توزیع؛ برای انتخاب راهکار مناسب، مشخصات فنی و شرایط محل استفاده را با کارشناسان ما بررسی کنید.',
    products: [
      { title: 'استابلایزر و تثبیت‌کننده ولتاژ', description: 'مدل‌های سرووموتوری، رله‌ای، استاتیک و هایبرید برای کنترل نوسانات برق', image: image.stabilizer, alt: 'تجهیزات الکترونیک قدرت و کنترل ولتاژ' },
      { title: 'یو پی اس (UPS)', description: 'راهکارهای برق بدون وقفه و پشتیبانی از تجهیزات حساس', image: image.ups, alt: 'تجهیزات برق اضطراری و UPS' },
      { title: 'دیزل ژنراتور و قطعات', description: 'تأمین و نصب دیزل ژنراتور و قطعات تخصصی از جمله رگولاتور ولتاژ AVR', image: image.generator, alt: 'تجهیزات تولید برق و دیزل ژنراتور' },
      { title: 'تابلو برق صنعتی', description: 'تابلوهای PLC، ATS، بانک خازنی و سامانه‌های کنترل و توزیع برق', image: image.panel, alt: 'تابلو و تجهیزات کنترل برق صنعتی' },
      { title: 'خدمات سیم‌پیچی', description: 'خدمات سیم‌پیچی الکتروموتور و ترانسفورماتورهای تک‌فاز و سه‌فاز', image: image.winding, alt: 'تجهیزات و ماشین‌آلات صنعتی' },
      { title: 'قطعات و تجهیزات تخصصی', description: 'قطعات الکترونیک قدرت و تجهیزات موردنیاز تعمیر و نگهداری', image: image.components, alt: 'قطعات الکترونیکی و تجهیزات صنعتی' },
    ],
    aboutEyebrow: 'درباره گروه صنعتی TBM',
    aboutTitle: 'تجربه در برق صنعتی؛ تمرکز بر کیفیت و نیاز واقعی مشتری',
    aboutText: [
      'گروه صنعتی TBM از سال ۱۳۷۹ با تخصص کنترل، تثبیت و ذخیره برق وارد عرصه برق صنعتی و نیمه‌صنعتی شد. این مجموعه طراح و تولیدکننده ادوات الکترونیک قدرت و واردکننده قطعات الکترونیک است و محصولات اصلی آن شامل انواع استابلایزر، دستگاه‌های UPS و ادوات مرتبط می‌شود.',
      'محصولات TBM با درنظرگرفتن استانداردهای جهانی و متناسب با نیاز مصرف‌کننده طراحی و تولید می‌شوند. تیم فنی مجموعه در مسیر انتخاب محصول، نصب و راه‌اندازی و خدمات پس از فروش در کنار مشتریان است.',
    ],
    stats: [
      { value: '۱۳۷۹', label: 'سال آغاز فعالیت' },
      { value: '۱ تا ۲ سال', label: 'گارانتی، بسته به محصول' },
      { value: '۵ سال', label: 'خدمات پس از فروش اعلام‌شده' },
      { value: 'تا ۲۴ ساعت', label: 'نصب و راه‌اندازی پس از ارسال دستگاه' },
    ],
    sectorsEyebrow: 'راهکارها در صنایع',
    sectorsTitle: 'پایداری انرژی برای محیط‌های کاری گوناگون',
    sectors: [
      { title: 'نفت، گاز و پتروشیمی', description: 'تجهیزات و راهکارهای کنترل و تثبیت برق برای محیط‌های صنعتی', image: image.oil, alt: 'تأسیسات و زیرساخت‌های صنعتی' },
      { title: 'کارخانجات و خطوط تولید', description: 'تثبیت ولتاژ، برق پشتیبان و تابلوهای کنترل', image: image.factory, alt: 'محیط کارخانه و خطوط تولید' },
      { title: 'مراکز داده و زیرساخت', description: 'توجه به تداوم برق و حفاظت از تجهیزات حساس', image: image.data, alt: 'زیرساخت مرکز داده و سرورها' },
      { title: 'مراکز درمانی و ساختمان‌ها', description: 'راهکارهای متناسب با حساسیت تجهیزات و مصرف‌کننده‌ها', image: image.healthcare, alt: 'محیط درمانی و تجهیزات حساس' },
    ],
    servicesEyebrow: 'خدمات تخصصی',
    servicesTitle: 'از انتخاب محصول تا پشتیبانی پس از نصب',
    services: [
      { title: 'مشاوره فنی و انتخاب محصول', description: 'بررسی نوع مصرف، توان موردنیاز و شرایط محل نصب برای پیشنهاد گزینه مناسب.' },
      { title: 'نصب و راه‌اندازی', description: 'هماهنگی برای اعزام نیروی متخصص، راه‌اندازی دستگاه و آموزش شیوه استفاده.' },
      { title: 'گارانتی و خدمات پس از فروش', description: 'پوشش گارانتی متناسب با محصول و ارائه خدمات پس از فروش طبق شرایط اعلام‌شده.' },
      { title: 'تأمین قطعات و تعمیرات', description: 'پیگیری قطعات تخصصی و خدمات مرتبط با نگهداری و تعمیر تجهیزات.' },
    ],
    contactEyebrow: 'ارتباط با کارشناسان',
    contactTitle: 'برای انتخاب راهکار مناسب برق صنعتی مشاوره بگیرید',
    contactText:
      'نوع تجهیزات، توان مصرفی یا مسئله‌ای را که با آن روبه‌رو هستید برای ما بنویسید تا درخواست شما به تیم مربوط ارجاع شود.',
    contactCta: 'تماس با واحد فروش',
    address: 'خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    emailLabel: 'ایمیل',
    phoneLabel: 'تلفن',
    aboutLink: 'بیشتر درباره TBM',
    viewAll: 'مشاهده جزئیات',
    formTitle: 'درخواست مشاوره',
    formText: 'شماره تماس خود را ثبت کنید تا کارشناسان با شما ارتباط بگیرند.',
  },
  en: {
    eyebrow: 'TBM Industrial Group | Since 2000',
    title: 'Industrial power solutions — from voltage regulation to backup power',
    description:
      'Power electronics design and manufacturing, voltage stabilizers and reliable power solutions. We support you with product selection, supply, installation and after-sales service.',
    primaryCta: 'Explore products and solutions',
    secondaryCta: 'Request expert consultation',
    trust: ['Power electronics design and manufacturing', 'Technical consultation before purchase', 'Installation and commissioning', 'Warranty and after-sales support'],
    productsEyebrow: 'Products and equipment',
    productsTitle: 'Electrical and energy equipment for your needs',
    productsDescription:
      'From voltage regulation to uninterrupted power and distribution equipment. Discuss technical requirements and site conditions with our team to choose the right solution.',
    products: [
      { title: 'Voltage stabilizers', description: 'Servo, relay, static and hybrid models for voltage regulation', image: image.stabilizer, alt: 'Power electronics and voltage control equipment' },
      { title: 'UPS systems', description: 'Uninterruptible power solutions for sensitive equipment', image: image.ups, alt: 'Uninterruptible power supply equipment' },
      { title: 'Diesel generators and parts', description: 'Generator supply and installation, including AVR voltage regulators', image: image.generator, alt: 'Power generation and diesel generator equipment' },
      { title: 'Industrial electrical panels', description: 'PLC, ATS, capacitor bank and power control panels', image: image.panel, alt: 'Industrial electrical control panels' },
      { title: 'Motor winding services', description: 'Single-phase and three-phase motor and transformer winding', image: image.winding, alt: 'Industrial machinery and equipment' },
      { title: 'Specialized components', description: 'Power electronic parts and equipment for maintenance', image: image.components, alt: 'Electronic components and industrial equipment' },
    ],
    aboutEyebrow: 'About TBM Industrial Group',
    aboutTitle: 'Industrial power experience with a focus on quality and customer needs',
    aboutText: [
      'TBM Industrial Group began operations in 2000, focusing on the control, stabilization and storage of electrical energy. The company designs and manufactures power electronics equipment and supplies specialized electrical components.',
      'Our approach is to recommend solutions based on each facility’s working conditions — from needs assessment and technical advice to equipment supply, installation, commissioning and after-sales service.',
    ],
    stats: [
      { value: '2000', label: 'Year operations began' },
      { value: '1–2 years', label: 'Warranty, product dependent' },
      { value: '5 years', label: 'Published after-sales term' },
      { value: 'Within 24 hours', label: 'Installation after equipment shipment' },
    ],
    sectorsEyebrow: 'Solutions by industry',
    sectorsTitle: 'Power continuity for different working environments',
    sectors: [
      { title: 'Oil, gas and petrochemical', description: 'Electrical and control equipment for industrial environments', image: image.oil, alt: 'Industrial facilities and infrastructure' },
      { title: 'Factories and production lines', description: 'Voltage regulation, backup power and control panels', image: image.factory, alt: 'Factory and production environment' },
      { title: 'Data centers and infrastructure', description: 'Power continuity and protection for sensitive equipment', image: image.data, alt: 'Data center and server infrastructure' },
      { title: 'Healthcare and buildings', description: 'Solutions tailored to sensitive equipment and loads', image: image.healthcare, alt: 'Healthcare environment and sensitive equipment' },
    ],
    servicesEyebrow: 'Technical services',
    servicesTitle: 'From product selection to support after installation',
    services: [
      { title: 'Technical consultation', description: 'Reviewing load type, required capacity and installation conditions.' },
      { title: 'Installation and commissioning', description: 'Coordinating specialist support, commissioning and user training.' },
      { title: 'Warranty and after-sales service', description: 'Product-specific warranty coverage and service under published terms.' },
      { title: 'Parts and repairs', description: 'Specialized parts follow-up and equipment maintenance services.' },
    ],
    contactEyebrow: 'Talk to our team',
    contactTitle: 'Get advice on the right industrial power solution',
    contactText: 'Tell us about your equipment, power requirements or the issue you are facing. We will route your request to the relevant team.',
    contactCta: 'Call the sales team',
    address: 'Imam Sajjad St., corner of Shaheed Momen, No. 77/79, Dezful, Khuzestan, Iran',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    aboutLink: 'More about TBM',
    viewAll: 'View details',
    formTitle: 'Request a consultation',
    formText: 'Leave your phone number and our team will contact you.',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية | منذ عام 2000',
    title: 'حلول الطاقة الصناعية، من تثبيت الجهد إلى الطاقة الاحتياطية',
    description:
      'تصميم وتصنيع معدات إلكترونيات القدرة ومثبتات الجهد وحلول الطاقة الموثوقة، مع دعم اختيار المنتجات والتوريد والتركيب وخدمات ما بعد البيع.',
    primaryCta: 'استكشف المنتجات والحلول',
    secondaryCta: 'اطلب استشارة فنية',
    trust: ['تصميم وتصنيع معدات إلكترونيات القدرة', 'استشارة فنية قبل الشراء', 'التركيب والتشغيل', 'الضمان وخدمات ما بعد البيع'],
    productsEyebrow: 'المنتجات والمعدات',
    productsTitle: 'معدات كهربائية وحلول طاقة تناسب احتياجاتك',
    productsDescription:
      'من تثبيت الجهد إلى الطاقة غير المنقطعة ومعدات التوزيع. ناقش المتطلبات الفنية وظروف الموقع مع فريقنا لاختيار الحل المناسب.',
    products: [
      { title: 'مثبتات الجهد', description: 'أنواع سيرفو وريليه وستاتيكية وهجينة لتنظيم الجهد', image: image.stabilizer, alt: 'معدات إلكترونيات القدرة والتحكم بالجهد' },
      { title: 'أنظمة UPS', description: 'حلول طاقة غير منقطعة للمعدات الحساسة', image: image.ups, alt: 'معدات إمداد الطاقة غير المنقطعة' },
      { title: 'مولدات الديزل وقطعها', description: 'توريد وتركيب المولدات وقطعها، ومنها منظمات الجهد AVR', image: image.generator, alt: 'معدات توليد الطاقة ومولدات الديزل' },
      { title: 'لوحات كهربائية صناعية', description: 'لوحات PLC وATS وبنوك المكثفات والتحكم بالطاقة', image: image.panel, alt: 'لوحات التحكم الكهربائية الصناعية' },
      { title: 'خدمات لف المحركات', description: 'لف المحركات والمحولات أحادية وثلاثية الطور', image: image.winding, alt: 'معدات وآلات صناعية' },
      { title: 'مكونات متخصصة', description: 'قطع إلكترونيات القدرة ومعدات الصيانة', image: image.components, alt: 'مكونات إلكترونية ومعدات صناعية' },
    ],
    aboutEyebrow: 'عن مجموعة TBM الصناعية',
    aboutTitle: 'خبرة في الطاقة الصناعية مع التركيز على الجودة واحتياجات العملاء',
    aboutText: [
      'بدأت مجموعة TBM الصناعية نشاطها عام 2000 مع التركيز على التحكم في الطاقة الكهربائية وتثبيتها وتخزينها. وتعمل الشركة في تصميم وتصنيع معدات إلكترونيات القدرة وتوريد المكونات الكهربائية المتخصصة.',
      'نعمل على تقديم حلول تتناسب مع ظروف كل منشأة، بدءاً من دراسة الاحتياجات والاستشارة الفنية، مروراً بتوريد المعدات وتركيبها وتشغيلها، وصولاً إلى خدمات ما بعد البيع.',
    ],
    stats: [
      { value: '2000', label: 'سنة بدء النشاط' },
      { value: '1–2 سنة', label: 'الضمان حسب المنتج' },
      { value: '5 سنوات', label: 'مدة خدمات ما بعد البيع المنشورة' },
      { value: 'خلال 24 ساعة', label: 'التركيب بعد شحن الجهاز' },
    ],
    sectorsEyebrow: 'حلول حسب القطاع',
    sectorsTitle: 'استمرارية الطاقة لبيئات عمل مختلفة',
    sectors: [
      { title: 'النفط والغاز والبتروكيماويات', description: 'معدات كهربائية وتحكم للبيئات الصناعية', image: image.oil, alt: 'منشآت وبنية تحتية صناعية' },
      { title: 'المصانع وخطوط الإنتاج', description: 'تثبيت الجهد والطاقة الاحتياطية ولوحات التحكم', image: image.factory, alt: 'مصنع وبيئة إنتاج' },
      { title: 'مراكز البيانات والبنية التحتية', description: 'استمرارية الطاقة وحماية المعدات الحساسة', image: image.data, alt: 'بنية مركز البيانات والخوادم' },
      { title: 'الرعاية الصحية والمباني', description: 'حلول تناسب المعدات والأحمال الحساسة', image: image.healthcare, alt: 'بيئة رعاية صحية ومعدات حساسة' },
    ],
    servicesEyebrow: 'الخدمات الفنية',
    servicesTitle: 'من اختيار المنتج إلى الدعم بعد التركيب',
    services: [
      { title: 'استشارة فنية', description: 'مراجعة نوع الحمل والقدرة المطلوبة وظروف التركيب.' },
      { title: 'التركيب والتشغيل', description: 'تنسيق دعم المختصين والتشغيل وتدريب المستخدم.' },
      { title: 'الضمان وخدمات ما بعد البيع', description: 'تغطية ضمان حسب المنتج وخدمة وفق الشروط المنشورة.' },
      { title: 'القطع والإصلاح', description: 'متابعة القطع المتخصصة وخدمات صيانة المعدات.' },
    ],
    contactEyebrow: 'تواصل مع فريقنا',
    contactTitle: 'احصل على استشارة لاختيار حل الطاقة الصناعية المناسب',
    contactText: 'أخبرنا عن معداتك أو متطلبات الطاقة أو المشكلة التي تواجهها ليتم تحويل طلبك إلى الفريق المختص.',
    contactCta: 'اتصل بفريق المبيعات',
    address: 'شارع الإمام سجاد، زاوية شهيد مؤمن، رقم 77/79، دزفول، خوزستان، إيران',
    emailLabel: 'البريد الإلكتروني',
    phoneLabel: 'الهاتف',
    aboutLink: 'المزيد عن TBM',
    viewAll: 'اطلب استشارة للمنتج',
    formTitle: 'طلب استشارة',
    formText: 'سجّل رقم هاتفك وسيتواصل معك فريقنا.',
  },
}

const trustIcons = [CircuitBoard, Headset, Wrench, ShieldCheck]
const productIcons = [Gauge, BatteryCharging, Zap, CircuitBoard, Wrench, Factory]
const serviceIcons = [Headset, Wrench, ShieldCheck, CircuitBoard]

export function TbmHome({ locale }: { locale: Locale }) {
  const t = content[locale] ?? content.fa
  const isRtl = locale !== 'en'
  const phone = '+982188700280'
  const secondaryPhone = '+986142329070'
  const siteUrl = 'https://tbmgroup.ir'

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': siteUrl + '/#business',
    name: 'TBM Industrial Group',
    alternateName: ['گروه صنعتی TBM', 'TBM Group'],
    url: siteUrl + '/',
    email: 'info@tbmgroup.ir',
    telephone: ['+98-21-88700280', '+98-61-42329070'],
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <section className={styles.hero} aria-labelledby="home-title">
        <Image src={image.hero} alt={locale === 'en' ? 'Industrial power generation and electrical infrastructure' : locale === 'ar' ? 'توليد الطاقة والبنية التحتية الكهربائية الصناعية' : 'زیرساخت تولید برق و تجهیزات الکتریکی صنعتی'} fill priority sizes="100vw" quality={85} className={styles.heroImage} />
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
          <Image src={image.panel} alt={t.products[3].alt} fill sizes="(max-width: 960px) 100vw, 45vw" quality={85} className={styles.aboutVisualImage} />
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
              <strong dir="ltr">021 8870 0280</strong>
            </a>
            <a href="mailto:info@tbmgroup.ir">
              <span><Mail size={18} /></span>
              <small>{t.emailLabel}</small>
              <strong>info@tbmgroup.ir</strong>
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
        <a href="mailto:info@tbmgroup.ir" aria-label={t.emailLabel}><Mail size={19} /></a>
        <a href="#contact" aria-label={t.secondaryCta}><Headset size={19} /></a>
      </aside>
    </main>
  )
}
