import type { Locale } from '@/i18n/routing'

export type HomeCopy = {
  heroImage?: string
  aboutImage?: string
  metaTitle?: string
  metaDescription?: string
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

export const homeImages = image

export const homeContent: Record<Locale, HomeCopy> = {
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

