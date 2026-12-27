import type { Locale } from '@/i18n/routing'

export type MarketingCardData = {
  title: string
  description: string
  image: string
  href?: string
  tag?: string
}

export type MarketingFaq = {
  question: string
  answer: string
}

export type MarketingPageData = {
  metaTitle?: string
  metaDescription?: string
  eyebrow: string
  title: string
  intro: string
  image: string
  primaryCta: string
  secondaryCta: string
  introTitle: string
  introBody: string[]
  highlights: { title: string; description: string }[]
  cardsTitle: string
  cardsIntro: string
  cards: MarketingCardData[]
  closingTitle: string
  closingText: string
  faqTitle?: string
  faqs?: MarketingFaq[]
}

const images = {
  factory: '/images/tbm/factory.webp',
  stabilizer: '/images/tbm/stabilizer-hybrid.webp',
  ups: '/images/tbm/ups-online.webp',
  generator: '/images/tbm/generator-diesel.webp',
  panel: '/images/tbm/panel-room.webp',
  electronics: '/images/tbm/avr-module.webp',
  motor: '/images/tbm/workshop-winding.webp',
  medical: '/images/tbm/healthcare.webp',
  server: '/images/tbm/data-center.webp',
  oil: '/images/tbm/oil-gas.webp',
  office: '/images/tbm/office-building.webp',
  engineering: '/images/tbm/engineering.webp',
  electrician: '/images/tbm/electrician.webp',
  manufacturing: '/images/tbm/manufacturing.webp',
  solar: '/images/tbm/solar-farm.webp',
  workshop: '/images/tbm/workshop-transformer.webp',
  panelsInstalled: '/images/tbm/panel-installed.webp',
}

export const marketingPages: Record<Locale, Record<'about' | 'products' | 'services' | 'projects', MarketingPageData>> = {
  fa: {
    about: {
      eyebrow: 'درباره گروه صنعتی TBM',
      title: 'تجربه و تخصص در طراحی و تولید تجهیزات الکترونیک قدرت',
      intro: 'گروه صنعتی TBM از سال ۱۳۸۶ در حوزه کنترل، تثبیت و ذخیره انرژی الکتریکی فعالیت می‌کند و راهکارهای برق صنعتی و نیمه‌صنعتی را متناسب با نیاز مصرف‌کنندگان ارائه می‌دهد.',
      image: images.manufacturing,
      primaryCta: 'مشاهده محصولات',
      secondaryCta: 'ارتباط با کارشناسان',
      introTitle: 'از شناخت مسئله برق تا انتخاب راهکار مناسب',
      introBody: [
        'گروه صنعتی TBM طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات الکترونیکی است. محصولات اصلی مجموعه شامل انواع استابلایزر، دستگاه‌های UPS و تجهیزات مرتبط با کنترل و پشتیبانی برق هستند.',
        'رویکرد ما بر شناخت شرایط واقعی محل استفاده استوار است. نوع بار مصرفی، توان موردنیاز، وضعیت ولتاژ ورودی و شرایط کابل‌کشی در انتخاب تجهیز مناسب اهمیت دارند؛ به همین دلیل مشاوره فنی پیش از خرید بخشی از مسیر ارائه راهکار است.',
        'در کنار طراحی و تأمین تجهیزات، خدمات نصب، راه‌اندازی، آموزش و پشتیبانی پس از فروش نیز برای همراهی مشتریان در نظر گرفته شده است.',
      ],
      highlights: [
        { title: 'آغاز فعالیت از ۱۳۸۶', description: 'فعالیت تخصصی در زمینه کنترل، تثبیت و ذخیره انرژی الکتریکی' },
        { title: 'طراحی و تولید', description: 'توسعه ادوات الکترونیک قدرت و محصولات با برند TBM' },
        { title: 'مشاوره فنی', description: 'بررسی نوع مصرف، ظرفیت موردنیاز و شرایط برق محل نصب' },
        { title: 'خدمات پس از فروش', description: 'گارانتی متناسب با محصول، تأمین قطعات و پیگیری خدمات' },
      ],
      cardsTitle: 'حوزه‌های اصلی فعالیت',
      cardsIntro: 'تخصص و خدمات گروه صنعتی TBM در چند گروه محصول و راهکار متمرکز است.',
      cards: [
        { title: 'استابلایزر و تثبیت ولتاژ', description: 'راهکارهای تثبیت ولتاژ هایبرید، سرووموتوری، رله‌ای و استاتیک', image: images.stabilizer, href: '/products' },
        { title: 'یو پی اس و برق پشتیبان', description: 'تجهیزات ذخیره و تأمین برق برای زمان قطع یا اختلال شبکه', image: images.ups, href: '/products' },
        { title: 'تابلو برق و کنترل صنعتی', description: 'تابلوهای PLC، ATS، بانک خازنی و سیستم‌های مرتبط', image: images.panel, href: '/products' },
        { title: 'دیزل ژنراتور و قطعات', description: 'تأمین و نصب ژنراتور و قطعات تخصصی مانند AVR', image: images.generator, href: '/products' },
      ],
      closingTitle: 'برای آشنایی بیشتر یا دریافت مشاوره آماده‌ایم',
      closingText: 'کارشناسان TBM می‌توانند بر اساس نوع مصرف و شرایط محل نصب، در انتخاب محصول و بررسی نیاز فنی راهنمایی کنند.',
    },
    products: {
      eyebrow: 'محصولات گروه صنعتی TBM',
      title: 'تجهیزات الکترونیک قدرت و راهکارهای برق پایدار',
      intro: 'از تثبیت نوسانات ولتاژ تا تأمین برق بدون وقفه و کنترل توزیع برق؛ گروه صنعتی TBM مجموعه‌ای از محصولات و تجهیزات تخصصی را برای مصارف خانگی، تجاری و صنعتی معرفی می‌کند.',
      metaDescription: 'محصولات TBM شامل استابلایزر، UPS، ژنراتور و تجهیزات برق صنعتی با مشاوره فنی، تأمین و پشتیبانی است.',
      image: images.stabilizer,
      primaryCta: 'درخواست مشاوره خرید',
      secondaryCta: 'آشنایی با خدمات',
      introTitle: 'انتخاب درست محصول با بررسی شرایط واقعی برق',
      introBody: [
        'انتخاب استابلایزر یا UPS تنها بر اساس توان نامی دستگاه انجام نمی‌شود. نوع مصرف‌کننده، تک‌فاز یا سه‌فاز بودن، حداقل ولتاژ ورودی، ظرفیت موردنیاز و شرایط کابل‌کشی همگی در انتخاب مدل مناسب تأثیر دارند.',
        'به همین دلیل مشخصات فنی هر سفارش باید پیش از خرید توسط کارشناس بررسی شود. برای دریافت پیشنهاد دقیق، مدل مصرف‌کننده‌ها، توان یا جریان، وضعیت برق محل و شهر محل نصب را آماده کنید.',
      ],
      highlights: [
        { title: 'مشاوره قبل از خرید', description: 'انتخاب محصول بر اساس بار، توان و شرایط ورودی برق' },
        { title: 'تنوع فناوری', description: 'انواع استابلایزر با فناوری‌های مختلف و راهکارهای UPS' },
        { title: 'مصارف مختلف', description: 'تجهیزات متناسب با نیازهای خانگی، تجاری و صنعتی' },
        { title: 'خدمات و پشتیبانی', description: 'امکان هماهنگی نصب، راه‌اندازی و خدمات پس از فروش' },
      ],
      cardsTitle: 'دسته‌بندی محصولات',
      cardsIntro: 'برای آشنایی با هر گروه، وارد صفحه اختصاصی محصول شوید یا مشخصات کاربرد خود را برای مشاوره ارسال کنید.',
      cards: [
        { title: 'استابلایزر هایبرید', description: 'فناوری ترکیبی برای تنظیم و تثبیت ولتاژ با توجه به شرایط مصرف', image: '/images/tbm/stabilizer-hybrid.webp', href: '/products/hybrid-stabilizer' },
        { title: 'استابلایزر سرووموتوری', description: 'تثبیت ولتاژ با سازوکار سرووموتوری برای کاربردهای متناسب', image: '/images/tbm/stabilizer-servo.webp', href: '/products/servo-stabilizer' },
        { title: 'استابلایزر رله‌ای', description: 'تنظیم پله‌ای ولتاژ برای گروهی از مصارف الکتریکی', image: '/images/tbm/stabilizer-relay.webp', href: '/products/relay-stabilizer' },
        { title: 'استابلایزر استاتیک', description: 'راهکار تثبیت ولتاژ استاتیک؛ انتخاب مدل با بررسی مشخصات بار', image: '/images/tbm/stabilizer-static.webp', href: '/products/static-stabilizer' },
        { title: 'یو پی اس (UPS)', description: 'ذخیره و تأمین برق پشتیبان برای تجهیزات حساس و ضروری', image: '/images/tbm/ups-online.webp', href: '/products/ups' },
        { title: 'یو پی اس خاص و هوشمند', description: 'بررسی نیازهای اختصاصی و انتخاب ساختار مناسب UPS', image: '/images/tbm/ups-industrial.webp', href: '/products/special-ups' },
        { title: 'دیزل ژنراتور و قطعات AVR', description: 'تأمین و نصب دیزل ژنراتور و قطعات مرتبط با تنظیم ولتاژ', image: '/images/tbm/generator-diesel.webp', href: '/products/generator-avr' },
        { title: 'تابلو برق صنعتی', description: 'تابلوهای PLC، ATS، بانک خازنی و کنترل ژنراتور', image: '/images/tbm/panel-room.webp', href: '/products/industrial-panels' },
      ],
      closingTitle: 'برای دریافت قیمت و انتخاب ظرفیت مناسب مشاوره بگیرید',
      closingText: 'برای استعلام قیمت، موجودی و زمان تحویل، با واحد فروش تماس بگیرید یا فرم درخواست را ارسال کنید.',
      faqTitle: 'پرسش‌های رایج پیش از انتخاب محصول',
      faqs: [
        { question: 'برای انتخاب استابلایزر چه اطلاعاتی لازم است؟', answer: 'نوع مصرف‌کننده، توان یا جریان مصرفی، تک‌فاز یا سه‌فاز بودن، حداقل ولتاژ ورودی و مشخصات کابل‌کشی به انتخاب ظرفیت و مدل مناسب کمک می‌کنند.' },
        { question: 'تفاوت استابلایزر و UPS چیست؟', answer: 'استابلایزر برای تنظیم و تثبیت ولتاژ ورودی به کار می‌رود؛ UPS علاوه بر مدیریت کیفیت برق، انرژی ذخیره‌شده را هنگام قطع برق در اختیار مصرف‌کننده قرار می‌دهد.' },
        { question: 'آیا قیمت محصولات در سایت درج شده است؟', answer: 'برای دریافت قیمت روز، موجودی و زمان تحویل باید با واحد فروش تماس بگیرید؛ انتخاب مدل نیز بهتر است پس از بررسی مشخصات مصرف انجام شود.' },
      ],
    },
    services: {
      eyebrow: 'خدمات تخصصی TBM',
      title: 'از مشاوره فنی تا نصب، راه‌اندازی و پشتیبانی',
      intro: 'راهکار برق مناسب فقط به انتخاب یک دستگاه محدود نیست. بررسی نیاز، تأمین تجهیزات، نصب اصولی و خدمات پس از فروش بخش‌های مهم مسیر همکاری با گروه صنعتی TBM هستند.',
      image: images.electrician,
      primaryCta: 'ثبت درخواست خدمات',
      secondaryCta: 'مشاهده محصولات',
      introTitle: 'خدمات متناسب با محصول و شرایط محل نصب',
      introBody: [
        'پیش از پیشنهاد استابلایزر یا UPS باید نوع بار مصرفی، توان موردنیاز، تعداد مصرف‌کننده‌ها و شرایط ولتاژ ورودی بررسی شوند. اطلاعات دقیق‌تر به انتخاب درست ظرفیت و جلوگیری از خرید نامتناسب کمک می‌کند.',
        'پس از انتخاب و تأمین تجهیز، در صورت توافق و متناسب با سفارش، خدمات نصب، راه‌اندازی و آموزش استفاده قابل هماهنگی است. جزئیات، زمان‌بندی و محدوده خدمات باید هنگام ثبت سفارش مشخص شوند.',
      ],
      highlights: [
        { title: 'مشاوره و نیازسنجی', description: 'جمع‌آوری اطلاعات بار و شرایط برق برای انتخاب محصول' },
        { title: 'تأمین تجهیزات', description: 'راهنمایی و تأمین محصولات و قطعات مرتبط با حوزه فعالیت TBM' },
        { title: 'نصب و راه‌اندازی', description: 'هماهنگی اعزام نیروی متخصص و آموزش استفاده از دستگاه' },
        { title: 'گارانتی و پشتیبانی', description: 'پیگیری خدمات و قطعات طبق شرایط اعلام‌شده برای هر محصول' },
      ],
      cardsTitle: 'مسیر خدمات',
      cardsIntro: 'در هر مرحله می‌توانید درخواست خود را ثبت کنید تا به واحد مربوطه ارجاع شود.',
      cards: [
        { title: 'مشاوره فنی و انتخاب محصول', description: 'بررسی نوع بار، توان موردنیاز و شرایط برق محل نصب پیش از خرید', image: images.stabilizer, href: '/contact' },
        { title: 'نصب و راه‌اندازی', description: 'هماهنگی نصب، راه‌اندازی و آموزش کار با دستگاه طبق سفارش', image: images.electrician, href: '/contact' },
        { title: 'خدمات پس از فروش', description: 'پیگیری گارانتی و خدمات مرتبط با محصول خریداری‌شده', image: images.panelsInstalled, href: '/contact' },
        { title: 'تأمین قطعات و تعمیرات', description: 'ثبت درخواست برای بررسی قطعات و سرویس تجهیزات مرتبط', image: images.electronics, href: '/contact' },
      ],
      closingTitle: 'درخواست خدمات خود را ثبت کنید',
      closingText: 'برای پیگیری سریع‌تر، نام دستگاه، مدل، شماره سریال، تاریخ خرید و شرح مشکل را آماده داشته باشید.',
    },
    projects: {
      eyebrow: 'حوزه‌های کاربرد و راهکارها',
      title: 'راهکارهای برق متناسب با نیاز هر محیط کاری',
      intro: 'نیاز برق یک کارگاه تولیدی با تجهیزات پزشکی، مرکز داده یا ساختمان تجاری یکسان نیست. انتخاب تجهیز باید با توجه به نوع بار، حساسیت مصرف‌کننده و شرایط شبکه انجام شود.',
      metaDescription: 'راهکارهای برق صنعتی TBM برای کارخانه، مرکز داده، تجهیزات پزشکی و ساختمان تجاری بر اساس نوع بار و شرایط شبکه.',
      image: images.solar,
      primaryCta: 'بررسی نیاز پروژه',
      secondaryCta: 'مشاهده محصولات',
      introTitle: 'راهکار مناسب از شناخت دقیق مصرف آغاز می‌شود',
      introBody: [
        'این صفحه حوزه‌های کاربرد و سناریوهای متداول استفاده از تجهیزات الکترونیک قدرت را معرفی می‌کند؛ کارت‌های زیر به معنی اعلام نام مشتری یا ادعای اجرای پروژه مشخص نیستند.',
        'برای طراحی پیشنهاد فنی، اطلاعات مصرف‌کننده‌ها، توان و جریان، تک‌فاز یا سه‌فاز بودن، حداقل و حداکثر ولتاژ و شرایط محیط نصب باید بررسی شوند.',
      ],
      highlights: [
        { title: 'تحلیل نوع بار', description: 'بررسی ماهیت مصرف‌کننده و حساسیت آن به نوسان یا قطع برق' },
        { title: 'تعیین ظرفیت', description: 'انتخاب توان تجهیز متناسب با بار و شرایط کار' },
        { title: 'راهکار یکپارچه', description: 'درنظرگرفتن تثبیت ولتاژ، برق پشتیبان و کنترل توزیع' },
        { title: 'پشتیبانی فنی', description: 'هماهنگی خدمات نصب و پشتیبانی متناسب با سفارش' },
      ],
      cardsTitle: 'حوزه‌های کاربرد تجهیزات',
      cardsIntro: 'نمونه‌هایی از محیط‌هایی که ممکن است به تثبیت ولتاژ یا برق پشتیبان نیاز داشته باشند.',
      cards: [
        { title: 'کارخانجات و خطوط تولید', description: 'توجه به پایداری برق ماشین‌آلات، تابلوها و سامانه‌های کنترل', image: images.factory },
        { title: 'تجهیزات پزشکی و آزمایشگاهی', description: 'توجه به حساسیت دستگاه‌ها و تداوم تأمین برق مصرف‌کننده‌های ضروری', image: images.medical },
        { title: 'سرورها و زیرساخت فناوری', description: 'بررسی نیاز برق پشتیبان و حفاظت از تجهیزات شبکه و پردازش', image: images.server },
        { title: 'ساختمان‌ها و مصارف تجاری', description: 'بررسی افت ولتاژ و نیاز تجهیزات سرمایش، اداری و تأسیسات', image: images.office },
        { title: 'تأسیسات و صنایع فرایندی', description: 'توجه به بارهای موتوری، تجهیزات کنترلی و شرایط بهره‌برداری', image: images.oil },
        { title: 'کارگاه‌ها و مصارف تخصصی', description: 'انتخاب مدل بر اساس نوع دستگاه، ساعات کار و مشخصات شبکه', image: images.motor },
      ],
      closingTitle: 'مشخصات پروژه خود را با کارشناسان در میان بگذارید',
      closingText: 'با ارائه اطلاعات بار و شرایط محل، امکان بررسی و پیشنهاد راهکار متناسب فراهم می‌شود.',
    },
  },
  en: {
    about: {
      eyebrow: 'About TBM Industrial Group',
      title: 'Experience in power electronics design and manufacturing',
      intro: 'Founded in 2007, TBM Industrial Group works in electrical energy control, stabilization and storage, providing power solutions for industrial and commercial applications.',
      metaDescription: 'TBM Industrial Group has worked in power electronics, voltage stabilization and backup power since 2007, serving industrial and commercial projects.',
      image: images.manufacturing,
      primaryCta: 'Explore products',
      secondaryCta: 'Talk to our team',
      introTitle: 'From understanding the power issue to selecting the right solution',
      introBody: [
        'TBM Industrial Group designs and manufactures power electronics equipment and supplies electronic components. Its core product groups include voltage stabilizers, UPS systems and related electrical equipment.',
        'Our approach starts with the actual operating conditions. Load type, required capacity, input-voltage conditions and cable characteristics all matter when selecting a suitable device. Technical consultation is therefore an important part of the buying process.',
        'Alongside product design and supply, installation, commissioning, user training and after-sales support can be coordinated according to the product and order.',
      ],
      highlights: [
        { title: 'Established in 2007', description: 'Specialized activity in electrical energy control, stabilization and storage' },
        { title: 'Design and manufacturing', description: 'Power electronics equipment and products under the TBM brand' },
        { title: 'Technical consultation', description: 'Review of load type, required capacity and site power conditions' },
        { title: 'After-sales support', description: 'Product-specific warranty, parts and service follow-up' },
      ],
      cardsTitle: 'Core business areas',
      cardsIntro: 'TBM focuses on several product groups and electrical power solutions.',
      cards: [
        { title: 'Voltage stabilizers', description: 'Hybrid, servo-motor, relay and static voltage stabilization solutions', image: images.stabilizer, href: '/products' },
        { title: 'UPS and backup power', description: 'Power storage and backup for outages and unstable supply', image: images.ups, href: '/products' },
        { title: 'Industrial panels and control', description: 'PLC, ATS, capacitor bank and related control panels', image: images.panel, href: '/products' },
        { title: 'Diesel generators and parts', description: 'Generator supply and installation, plus specialist parts such as AVR', image: images.generator, href: '/products' },
      ],
      closingTitle: 'We are ready to help you learn more',
      closingText: 'TBM specialists can help review your application and identify a product based on load and installation conditions.',
    },
    products: {
      eyebrow: 'TBM products',
      title: 'Power electronics equipment and reliable power solutions',
      intro: 'From voltage regulation to uninterruptible power and electrical control, TBM presents equipment for residential, commercial and industrial applications.',
      metaDescription: 'Explore TBM stabilizers, UPS systems, generators, AVR parts, panels and solar equipment with technical consultation and support.',
      image: images.stabilizer,
      primaryCta: 'Request product advice',
      secondaryCta: 'Explore services',
      introTitle: 'Choose equipment based on real electrical conditions',
      introBody: [
        'Selecting a stabilizer or UPS is not based on rated power alone. Load type, single- or three-phase supply, minimum input voltage, required capacity and cable conditions all influence the selection.',
        'Technical details should be reviewed before purchase. Prepare the equipment list, rated power or current, site power conditions and installation city to receive a more relevant recommendation.',
      ],
      highlights: [
        { title: 'Pre-purchase advice', description: 'Product selection based on load and supply conditions' },
        { title: 'Multiple technologies', description: 'Different stabilizer technologies and UPS solutions' },
        { title: 'Different applications', description: 'Equipment for residential, commercial and industrial needs' },
        { title: 'Service support', description: 'Installation and after-sales service coordination' },
      ],
      cardsTitle: 'Product categories',
      cardsIntro: 'Open a product page for an overview or send your application details for technical advice.',
      cards: [
        { title: 'Hybrid stabilizers', description: 'Combined technology for voltage regulation under defined load conditions', image: '/images/tbm/stabilizer-hybrid.webp', href: '/products/hybrid-stabilizer' },
        { title: 'Servo-motor stabilizers', description: 'Servo-based voltage stabilization for suitable applications', image: '/images/tbm/stabilizer-servo.webp', href: '/products/servo-stabilizer' },
        { title: 'Relay stabilizers', description: 'Step-based voltage regulation for selected electrical loads', image: '/images/tbm/stabilizer-relay.webp', href: '/products/relay-stabilizer' },
        { title: 'Static stabilizers', description: 'Static voltage stabilization; model selection depends on load data', image: '/images/tbm/stabilizer-static.webp', href: '/products/static-stabilizer' },
        { title: 'UPS systems', description: 'Stored-energy backup for sensitive and essential equipment', image: '/images/tbm/ups-online.webp', href: '/products/ups' },
        { title: 'Special and smart UPS', description: 'Review of application-specific requirements and UPS configuration', image: '/images/tbm/ups-industrial.webp', href: '/products/special-ups' },
        { title: 'Diesel generators and AVR', description: 'Generator supply and installation plus voltage-regulation parts', image: '/images/tbm/generator-diesel.webp', href: '/products/generator-avr' },
        { title: 'Industrial electrical panels', description: 'PLC, ATS, capacitor bank and generator control panels', image: '/images/tbm/panel-room.webp', href: '/products/industrial-panels' },
      ],
      closingTitle: 'Ask for a suitable capacity and current quotation',
      closingText: 'Contact the sales team for current pricing, availability and delivery information.',
      faqTitle: 'Questions before choosing equipment',
      faqs: [
        { question: 'What information is needed to select a voltage stabilizer?', answer: 'Load type, rated power or current, single- or three-phase supply, minimum input voltage and cable details help determine the right capacity and model.' },
        { question: 'What is the difference between a stabilizer and a UPS?', answer: 'A stabilizer regulates input voltage. A UPS also provides stored energy to the connected load when mains power fails.' },
        { question: 'Are product prices published online?', answer: 'Contact the sales team for current prices, availability and delivery details. Product selection should follow a review of the application.' },
      ],
    },
    services: {
      eyebrow: 'TBM technical services',
      title: 'From technical advice to installation and after-sales support',
      intro: 'A reliable power solution is more than selecting a device. Needs assessment, equipment supply, installation and ongoing support are important parts of working with TBM.',
      metaDescription: 'TBM technical services cover load assessment, equipment supply, installation, commissioning and after-sales support for power equipment.',
      image: images.electrician,
      primaryCta: 'Submit a service request',
      secondaryCta: 'Explore products',
      introTitle: 'Services tailored to the equipment and installation conditions',
      introBody: [
        'Before recommending a stabilizer or UPS, the load type, required power, connected equipment and input-voltage conditions should be reviewed. Accurate information helps avoid an unsuitable capacity.',
        'After equipment selection and supply, installation, commissioning and user training can be coordinated where included in the order. Scope, timing and service terms should be confirmed for each purchase.',
      ],
      highlights: [
        { title: 'Technical assessment', description: 'Collecting load data and supply conditions before product selection' },
        { title: 'Equipment supply', description: 'Guidance and supply of products and related electrical components' },
        { title: 'Installation and commissioning', description: 'Coordinating specialist installation and user training' },
        { title: 'Warranty and support', description: 'Service and parts follow-up under product-specific terms' },
      ],
      cardsTitle: 'Service workflow',
      cardsIntro: 'Submit a request at any stage and it can be directed to the relevant team.',
      cards: [
        { title: 'Technical consultation', description: 'Reviewing the load, required capacity and site conditions before purchase', image: images.stabilizer, href: '/contact' },
        { title: 'Installation and commissioning', description: 'Coordinating equipment setup, commissioning and user training', image: images.electrician, href: '/contact' },
        { title: 'After-sales service', description: 'Warranty and service follow-up for purchased equipment', image: images.panelsInstalled, href: '/contact' },
        { title: 'Parts and repairs', description: 'Submitting a request for parts and equipment maintenance review', image: images.electronics, href: '/contact' },
      ],
      closingTitle: 'Submit your service request',
      closingText: 'For faster follow-up, prepare the device name, model, serial number, purchase date and a description of the issue.',
    },
    projects: {
      eyebrow: 'Applications and solutions',
      title: 'Power solutions for different operating environments',
      intro: 'The power requirements of a production line differ from medical equipment, a data center or a commercial building. Equipment selection should reflect load type, sensitivity and supply conditions.',
      metaDescription: 'TBM industrial power solutions for factories, data centers, medical equipment and commercial buildings, based on load type and supply conditions.',
      image: images.solar,
      primaryCta: 'Discuss your application',
      secondaryCta: 'Explore products',
      introTitle: 'A suitable solution starts with an accurate load assessment',
      introBody: [
        'This page describes common application areas for power electronics equipment. The cards below are application examples, not claims that a specific installation or customer project has been completed.',
        'A technical proposal should consider connected equipment, power and current, phase configuration, minimum and maximum input voltage and installation conditions.',
      ],
      highlights: [
        { title: 'Load analysis', description: 'Reviewing the connected equipment and its sensitivity to outages or voltage changes' },
        { title: 'Capacity planning', description: 'Selecting equipment capacity based on load and operating conditions' },
        { title: 'Integrated approach', description: 'Considering voltage regulation, backup power and electrical control' },
        { title: 'Technical support', description: 'Coordinating installation and support for the order' },
      ],
      cardsTitle: 'Application areas',
      cardsIntro: 'Examples of environments that may require voltage regulation or backup power.',
      cards: [
        { title: 'Factories and production lines', description: 'Power stability for machinery, panels and control systems', image: images.factory },
        { title: 'Medical and laboratory equipment', description: 'Considering equipment sensitivity and continuity of essential loads', image: images.medical },
        { title: 'Servers and IT infrastructure', description: 'Assessing backup power and protection for network and computing equipment', image: images.server },
        { title: 'Buildings and commercial facilities', description: 'Reviewing voltage drops and power needs for HVAC and office equipment', image: images.office },
        { title: 'Process and industrial facilities', description: 'Considering motor loads, control equipment and operating conditions', image: images.oil },
        { title: 'Workshops and specialist loads', description: 'Selecting equipment based on device type, duty cycle and supply data', image: images.motor },
      ],
      closingTitle: 'Discuss your application with TBM specialists',
      closingText: 'Share load data and site conditions so the team can review a suitable technical solution.',
    },
  },
  ar: {
    about: {
      eyebrow: 'عن مجموعة TBM الصناعية',
      title: 'خبرة في تصميم وتصنيع معدات إلكترونيات القدرة',
      intro: 'تعمل مجموعة TBM الصناعية منذ عام 2007 في مجال التحكم بالطاقة الكهربائية وتثبيتها وتخزينها، وتقدم حلولاً لتطبيقات الطاقة الصناعية والتجارية.',
      image: images.manufacturing,
      primaryCta: 'استكشف المنتجات',
      secondaryCta: 'تواصل مع فريقنا',
      introTitle: 'من فهم مشكلة الكهرباء إلى اختيار الحل المناسب',
      introBody: [
        'تصمم مجموعة TBM الصناعية وتصنع معدات إلكترونيات القدرة وتورد المكونات الإلكترونية. وتشمل مجموعات منتجاتها الرئيسية مثبتات الجهد وأنظمة UPS والمعدات الكهربائية المرتبطة بها.',
        'يبدأ نهجنا من ظروف التشغيل الفعلية. فنوع الحمل والقدرة المطلوبة وظروف جهد الإدخال وخصائص الكابلات عوامل مهمة عند اختيار الجهاز المناسب.',
        'إلى جانب تصميم المعدات وتوريدها، يمكن تنسيق خدمات التركيب والتشغيل والتدريب والدعم بعد البيع وفقاً للمنتج والطلب.',
      ],
      highlights: [
        { title: 'تأسست عام 2007', description: 'نشاط متخصص في التحكم بالطاقة الكهربائية وتثبيتها وتخزينها' },
        { title: 'التصميم والتصنيع', description: 'معدات إلكترونيات القدرة ومنتجات تحمل علامة TBM' },
        { title: 'استشارة فنية', description: 'مراجعة نوع الحمل والقدرة المطلوبة وظروف الكهرباء في الموقع' },
        { title: 'خدمات ما بعد البيع', description: 'ضمان حسب المنتج ومتابعة القطع والخدمات' },
      ],
      cardsTitle: 'مجالات النشاط الرئيسية',
      cardsIntro: 'تركز مجموعة TBM على عدة مجموعات من المنتجات وحلول الطاقة الكهربائية.',
      cards: [
        { title: 'مثبتات الجهد', description: 'حلول هجينة وسيرفو وريليه وستاتيكية لتثبيت الجهد', image: images.stabilizer, href: '/products' },
        { title: 'أنظمة UPS والطاقة الاحتياطية', description: 'تخزين الطاقة وتوفيرها عند انقطاع الكهرباء أو اضطرابها', image: images.ups, href: '/products' },
        { title: 'اللوحات والتحكم الصناعي', description: 'لوحات PLC وATS وبنوك المكثفات وأنظمة التحكم', image: images.panel, href: '/products' },
        { title: 'مولدات الديزل وقطعها', description: 'توريد وتركيب المولدات وقطع متخصصة مثل AVR', image: images.generator, href: '/products' },
      ],
      closingTitle: 'نحن مستعدون لمساعدتك في معرفة المزيد',
      closingText: 'يمكن لمتخصصي TBM مراجعة التطبيق واقتراح المنتج وفقاً للأحمال وظروف التركيب.',
    },
    products: {
      eyebrow: 'منتجات مجموعة TBM الصناعية',
      title: 'معدات إلكترونيات القدرة وحلول الطاقة الموثوقة',
      intro: 'من تنظيم الجهد إلى الطاقة غير المنقطعة والتحكم الكهربائي، تقدم TBM معدات للتطبيقات المنزلية والتجارية والصناعية.',
      metaDescription: 'تعرّف على مثبتات الجهد وأنظمة UPS والمولدات ولوحات TBM مع الاستشارة الفنية والدعم.',
      image: images.stabilizer,
      primaryCta: 'اطلب استشارة للمنتج',
      secondaryCta: 'استكشف الخدمات',
      introTitle: 'اختر المعدات بناءً على ظروف الكهرباء الفعلية',
      introBody: [
        'لا يعتمد اختيار مثبت الجهد أو UPS على القدرة الاسمية وحدها. فنوع الحمل ونظام الطور الواحد أو الثلاثي والحد الأدنى لجهد الإدخال والسعة المطلوبة وظروف الكابلات عوامل تؤثر في الاختيار.',
        'ينبغي مراجعة التفاصيل الفنية قبل الشراء. جهّز قائمة الأجهزة والقدرة أو التيار وظروف الكهرباء في الموقع ومدينة التركيب للحصول على توصية أكثر ملاءمة.',
      ],
      highlights: [
        { title: 'استشارة قبل الشراء', description: 'اختيار المنتج بناءً على الحمل وظروف التغذية' },
        { title: 'تقنيات متعددة', description: 'تقنيات مختلفة لمثبتات الجهد وحلول UPS' },
        { title: 'تطبيقات متنوعة', description: 'معدات للاحتياجات المنزلية والتجارية والصناعية' },
        { title: 'دعم الخدمات', description: 'تنسيق التركيب وخدمات ما بعد البيع' },
      ],
      cardsTitle: 'فئات المنتجات',
      cardsIntro: 'افتح صفحة المنتج للتعرف على المجموعة أو أرسل تفاصيل الاستخدام للحصول على استشارة فنية.',
      cards: [
        { title: 'مثبتات الجهد الهجينة', description: 'تقنية مركبة لتنظيم الجهد وفقاً لظروف الحمل', image: '/images/tbm/stabilizer-hybrid.webp', href: '/products/hybrid-stabilizer' },
        { title: 'مثبتات الجهد سيرفو', description: 'تثبيت الجهد بمحرك سيرفو للتطبيقات المناسبة', image: '/images/tbm/stabilizer-servo.webp', href: '/products/servo-stabilizer' },
        { title: 'مثبتات الجهد بالريليه', description: 'تنظيم الجهد على مراحل لبعض الأحمال الكهربائية', image: '/images/tbm/stabilizer-relay.webp', href: '/products/relay-stabilizer' },
        { title: 'مثبتات الجهد الاستاتيكية', description: 'تثبيت استاتيكي للجهد؛ يعتمد اختيار الطراز على بيانات الحمل', image: '/images/tbm/stabilizer-static.webp', href: '/products/static-stabilizer' },
        { title: 'أنظمة UPS', description: 'طاقة احتياطية مخزنة للمعدات الحساسة والضرورية', image: '/images/tbm/ups-online.webp', href: '/products/ups' },
        { title: 'أنظمة UPS خاصة وذكية', description: 'مراجعة المتطلبات الخاصة واختيار تكوين UPS', image: '/images/tbm/ups-industrial.webp', href: '/products/special-ups' },
        { title: 'مولدات الديزل وAVR', description: 'توريد وتركيب المولدات وقطع تنظيم الجهد', image: '/images/tbm/generator-diesel.webp', href: '/products/generator-avr' },
        { title: 'لوحات كهربائية صناعية', description: 'لوحات PLC وATS وبنوك المكثفات والتحكم بالمولدات', image: '/images/tbm/panel-room.webp', href: '/products/industrial-panels' },
      ],
      closingTitle: 'اطلب استشارة حول السعة والسعر الحالي',
      closingText: 'تواصل مع فريق المبيعات لمعرفة الأسعار والتوفر ومواعيد التسليم.',
      faqTitle: 'أسئلة قبل اختيار المعدات',
      faqs: [
        { question: 'ما المعلومات المطلوبة لاختيار مثبت الجهد؟', answer: 'يساعد نوع الحمل والقدرة أو التيار ونظام الطور الواحد أو الثلاثي والحد الأدنى لجهد الإدخال وبيانات الكابلات في تحديد السعة والطراز المناسبين.' },
        { question: 'ما الفرق بين مثبت الجهد ونظام UPS؟', answer: 'ينظم مثبت الجهد جهد الإدخال، بينما يوفر نظام UPS أيضاً طاقة مخزنة للحمل المتصل عند انقطاع التيار الكهربائي.' },
        { question: 'هل تُعرض أسعار المنتجات عبر الإنترنت؟', answer: 'يرجى التواصل مع فريق المبيعات لمعرفة الأسعار الحالية والتوفر والتسليم. ويجب اختيار الطراز بعد مراجعة التطبيق.' },
      ],
    },
    services: {
      eyebrow: 'الخدمات الفنية من TBM',
      title: 'من الاستشارة الفنية إلى التركيب والتشغيل والدعم',
      intro: 'الحل الكهربائي الموثوق لا يقتصر على اختيار جهاز. فتقييم الاحتياجات وتوريد المعدات والتركيب والدعم المستمر مراحل مهمة في العمل مع TBM.',
      image: images.electrician,
      primaryCta: 'تسجيل طلب خدمة',
      secondaryCta: 'استكشف المنتجات',
      introTitle: 'خدمات تتناسب مع المعدات وظروف التركيب',
      introBody: [
        'قبل اقتراح مثبت جهد أو UPS، يجب مراجعة نوع الحمل والقدرة المطلوبة والمعدات المتصلة وظروف جهد الإدخال. تساعد المعلومات الدقيقة في تجنب اختيار سعة غير مناسبة.',
        'بعد اختيار المعدات وتوريدها، يمكن تنسيق التركيب والتشغيل وتدريب المستخدم عندما تكون هذه الخدمات ضمن الطلب. ويجب تأكيد النطاق والوقت وشروط الخدمة لكل عملية شراء.',
      ],
      highlights: [
        { title: 'التقييم الفني', description: 'جمع بيانات الحمل وظروف التغذية قبل اختيار المنتج' },
        { title: 'توريد المعدات', description: 'الإرشاد وتوريد المنتجات والمكونات الكهربائية المرتبطة' },
        { title: 'التركيب والتشغيل', description: 'تنسيق التركيب من قبل المختصين وتدريب المستخدم' },
        { title: 'الضمان والدعم', description: 'متابعة الخدمة والقطع وفق شروط كل منتج' },
      ],
      cardsTitle: 'مراحل الخدمة',
      cardsIntro: 'يمكنك تسجيل طلب في أي مرحلة ليتم توجيهه إلى الفريق المختص.',
      cards: [
        { title: 'الاستشارة الفنية', description: 'مراجعة الحمل والسعة المطلوبة وظروف الموقع قبل الشراء', image: images.stabilizer, href: '/contact' },
        { title: 'التركيب والتشغيل', description: 'تنسيق إعداد المعدات وتشغيلها وتدريب المستخدم', image: images.electrician, href: '/contact' },
        { title: 'خدمات ما بعد البيع', description: 'متابعة الضمان والخدمات للمعدات المشتراة', image: images.panelsInstalled, href: '/contact' },
        { title: 'القطع والإصلاح', description: 'تقديم طلب لمراجعة القطع وصيانة المعدات', image: images.electronics, href: '/contact' },
      ],
      closingTitle: 'سجّل طلب الخدمة الخاص بك',
      closingText: 'لتسريع المتابعة، جهّز اسم الجهاز وطرازه والرقم التسلسلي وتاريخ الشراء ووصف المشكلة.',
    },
    projects: {
      eyebrow: 'مجالات الاستخدام والحلول',
      title: 'حلول طاقة تناسب بيئات تشغيل مختلفة',
      intro: 'تختلف احتياجات خط الإنتاج عن المعدات الطبية أو مركز البيانات أو المبنى التجاري. ويجب أن يعكس اختيار المعدات نوع الحمل وحساسيته وظروف التغذية.',
      metaDescription: 'حلول TBM للطاقة الصناعية للمصانع ومراكز البيانات والمعدات الطبية والمباني التجارية حسب نوع الحمل وظروف التغذية.',
      image: images.solar,
      primaryCta: 'ناقش تطبيقك',
      secondaryCta: 'استكشف المنتجات',
      introTitle: 'يبدأ الحل المناسب بتقييم دقيق للأحمال',
      introBody: [
        'توضح هذه الصفحة مجالات الاستخدام الشائعة لمعدات إلكترونيات القدرة. وتمثل البطاقات أمثلة للتطبيقات وليست ادعاءً بتنفيذ مشروع أو التعامل مع عميل محدد.',
        'ينبغي أن يراعي المقترح الفني المعدات المتصلة والقدرة والتيار ونظام الأطوار والحد الأدنى والأقصى لجهد الإدخال وظروف التركيب.',
      ],
      highlights: [
        { title: 'تحليل الحمل', description: 'مراجعة المعدات المتصلة وحساسيتها لانقطاع التيار أو تغير الجهد' },
        { title: 'تحديد السعة', description: 'اختيار سعة المعدات وفقاً للحمل وظروف التشغيل' },
        { title: 'نهج متكامل', description: 'مراعاة تثبيت الجهد والطاقة الاحتياطية والتحكم الكهربائي' },
        { title: 'الدعم الفني', description: 'تنسيق التركيب والدعم حسب الطلب' },
      ],
      cardsTitle: 'مجالات الاستخدام',
      cardsIntro: 'أمثلة لبيئات قد تحتاج إلى تثبيت الجهد أو الطاقة الاحتياطية.',
      cards: [
        { title: 'المصانع وخطوط الإنتاج', description: 'استقرار الطاقة للآلات واللوحات وأنظمة التحكم', image: images.factory },
        { title: 'المعدات الطبية والمختبرية', description: 'مراعاة حساسية المعدات واستمرارية الأحمال الضرورية', image: images.medical },
        { title: 'الخوادم والبنية التقنية', description: 'تقييم الطاقة الاحتياطية وحماية معدات الشبكات والحوسبة', image: images.server },
        { title: 'المباني والمنشآت التجارية', description: 'مراجعة انخفاض الجهد واحتياجات التكييف والمعدات المكتبية', image: images.office },
        { title: 'المنشآت الصناعية', description: 'مراعاة أحمال المحركات ومعدات التحكم وظروف التشغيل', image: images.oil },
        { title: 'ورش العمل والأحمال الخاصة', description: 'اختيار المعدات وفق نوع الجهاز ودورة العمل وبيانات التغذية', image: images.motor },
      ],
      closingTitle: 'ناقش تطبيقك مع متخصصي TBM',
      closingText: 'شارك بيانات الأحمال وظروف الموقع ليتمكن الفريق من مراجعة الحل الفني المناسب.',
    },
  },
}

export type ProductData = {
  metaTitle?: string
  metaDescription?: string
  slug: string
  title: string
  excerpt: string
  description: string[]
  image: string
  features: string[]
  applications: string[]
  faqs: MarketingFaq[]
  category: string
}

export const productCatalog: Record<Locale, ProductData[]> = {
  fa: [
    { slug: 'hybrid-stabilizer', title: 'استابلایزر هایبرید TBM', category: 'استابلایزر و تثبیت ولتاژ', excerpt: 'راهکار تثبیت ولتاژ با فناوری هایبرید برای کاربردهای متناسب با مشخصات فنی دستگاه.', description: ['استابلایزر هایبرید در گروه محصولات تثبیت‌کننده ولتاژ TBM قرار دارد. فناوری هایبرید در توضیحات منتشرشده شرکت به‌عنوان ترکیبی از الکترونیک دیجیتال، مکانیک و الکترونیک صنعتی معرفی شده است.', 'برای انتخاب ظرفیت و مدل، نوع بار، توان مصرفی، محدوده ولتاژ محل، تک‌فاز یا سه‌فاز بودن و شرایط کابل‌کشی باید بررسی شوند. مشخصات هر مدل و قیمت روز را از واحد فروش استعلام کنید.'], image: '/images/tbm/stabilizer-hybrid.webp', features: ['بررسی نوع بار و ظرفیت موردنیاز پیش از انتخاب', 'ارائه در مدل‌های متناسب با کاربرد و شرایط برق', 'امکان دریافت مشاوره فنی پیش از خرید', 'هماهنگی خدمات نصب و پشتیبانی طبق سفارش'], applications: ['تجهیزات الکتریکی خانگی و تجاری', 'مصرف‌کننده‌های دارای حساسیت به نوسان ولتاژ', 'کاربردهای صنعتی پس از بررسی بار و ظرفیت'], faqs: [{ question: 'برای انتخاب استابلایزر هایبرید چه اطلاعاتی لازم است؟', answer: 'نوع بار، مجموع توان یا جریان، حداقل ولتاژ ورودی، تک‌فاز یا سه‌فاز بودن و شرایط کابل‌کشی را برای بررسی فنی آماده کنید.' }, { question: 'آیا این مدل برای هر دستگاهی مناسب است؟', answer: 'انتخاب نهایی به نوع مصرف‌کننده و مشخصات شبکه بستگی دارد؛ پیش از خرید باید شرایط فنی بررسی شود.' } ] },
    { slug: 'servo-stabilizer', title: 'استابلایزر سرووموتوری TBM', category: 'استابلایزر و تثبیت ولتاژ', excerpt: 'تثبیت‌کننده ولتاژ با فناوری سرووموتوری؛ انتخاب مدل بر اساس مشخصات بار و شبکه.', description: ['استابلایزر سرووموتوری یکی از گروه‌های تثبیت‌کننده ولتاژ معرفی‌شده توسط TBM است. این خانواده برای کاربردهایی بررسی می‌شود که تنظیم پیوسته ولتاژ و مشخصات بار در انتخاب تجهیز اهمیت دارد.', 'برای پیشنهاد مدل مناسب، توان و جریان مصرف‌کننده‌ها، حداقل ولتاژ ورودی، نوع برق و شرایط محل نصب باید در اختیار کارشناس قرار گیرد.'], image: '/images/tbm/stabilizer-servo.webp', features: ['انتخاب بر اساس توان و نوع بار مصرفی', 'بررسی حداقل ولتاژ ورودی و شرایط شبکه', 'امکان بررسی کاربردهای تک‌فاز و سه‌فاز بر اساس مدل', 'مشاوره پیش از خرید و خدمات پس از فروش'], applications: ['کاربری‌های تجاری و اداری', 'تجهیزات الکتریکی با حساسیت به تغییر ولتاژ', 'مصارف صنعتی متناسب با ظرفیت مدل'], faqs: [{ question: 'تفاوت مدل سرووموتوری با مدل رله‌ای چیست؟', answer: 'این دو گروه از فناوری‌های متفاوتی برای تنظیم ولتاژ استفاده می‌کنند. انتخاب به نوع بار، دقت و شرایط کاری موردنیاز بستگی دارد.' }, { question: 'آیا برای انتخاب ظرفیت باید جریان مصرفی را بدانم؟', answer: 'بله؛ توان یا جریان مصرف‌کننده‌ها و شرایط ولتاژ ورودی از اطلاعات مهم برای انتخاب ظرفیت هستند.' }] },
    { slug: 'relay-stabilizer', title: 'استابلایزر رله‌ای TBM', category: 'استابلایزر و تثبیت ولتاژ', excerpt: 'تنظیم پله‌ای ولتاژ برای مصارف سازگار با مشخصات و محدوده عملکرد مدل.', description: ['استابلایزر رله‌ای از گروه محصولات تثبیت ولتاژ TBM است. در این فناوری تنظیم ولتاژ به‌صورت پله‌ای انجام می‌شود و مناسب بودن آن باید بر اساس نوع مصرف‌کننده و محدوده نوسان شبکه بررسی شود.', 'پیش از سفارش، نوع بار و حساسیت دستگاه، توان مصرفی، محدوده ولتاژ و شرایط نصب را با واحد فروش مطرح کنید.'], image: '/images/tbm/stabilizer-relay.webp', features: ['فناوری تنظیم پله‌ای ولتاژ', 'انتخاب مدل متناسب با مصرف‌کننده', 'بررسی توان و محدوده ولتاژ پیش از خرید', 'امکان دریافت مشاوره فنی'], applications: ['مصارف الکتریکی سازگار با تنظیم پله‌ای', 'کاربری‌های خانگی و اداری طبق ظرفیت مدل', 'تجهیزات عمومی با مشخصات برق قابل بررسی'], faqs: [{ question: 'آیا استابلایزر رله‌ای برای تجهیزات حساس مناسب است؟', answer: 'مناسب بودن آن به حساسیت دستگاه و مشخصات عملکرد مدل بستگی دارد. پیش از انتخاب، نوع مصرف‌کننده را با کارشناس بررسی کنید.' }] },
    { slug: 'static-stabilizer', title: 'استابلایزر استاتیک TBM', category: 'استابلایزر و تثبیت ولتاژ', excerpt: 'راهکار تثبیت ولتاژ استاتیک؛ انتخاب مدل بر اساس بار و نیاز فنی.', description: ['استابلایزر استاتیک یکی از گروه‌های محصول معرفی‌شده در مجموعه تثبیت‌کننده‌های ولتاژ TBM است. مشخصات دقیق هر مدل باید با نیاز مصرف‌کننده و شرایط برق ورودی تطبیق داده شود.', 'برای بررسی فنی، اطلاعات توان، جریان، نوع فاز، حداقل و حداکثر ولتاژ و نوع بار را آماده کنید.'], image: '/images/tbm/stabilizer-static.webp', features: ['گروه محصول تثبیت‌کننده ولتاژ استاتیک', 'انتخاب مدل بر اساس مشخصات فنی مصرف‌کننده', 'بررسی محدوده ولتاژ و توان پیش از خرید', 'دریافت اطلاعات فنی از واحد فروش'], applications: ['بارهای الکتریکی نیازمند تثبیت ولتاژ', 'کاربری‌های صنعتی با مشخصات قابل ارزیابی', 'تجهیزات ویژه پس از بررسی مهندسی'], faqs: [{ question: 'چطور متوجه شوم مدل استاتیک برای کار من مناسب است؟', answer: 'باید مشخصات مدل با نوع بار، توان، محدوده ولتاژ و شرایط شبکه مقایسه شود. برای انتخاب با واحد فنی مشورت کنید.' }] },
    { slug: 'ups', title: 'دستگاه یو پی اس (UPS) هوشمند TBM', category: 'برق پشتیبان و UPS', excerpt: 'ذخیره و تأمین برق پشتیبان برای زمان قطع برق و حفاظت از مصرف‌کننده‌های متناسب.', description: ['UPS یا منبع تغذیه بدون وقفه، انرژی را در زمان وجود برق ذخیره می‌کند تا در زمان قطع یا اختلال برق، توان موردنیاز بارهای متصل را تأمین کند. TBM دستگاه‌های UPS هوشمند و مدل‌های مختلف را در سبد محصولات خود معرفی می‌کند.', 'انتخاب UPS به توان مصرفی، مدت زمان پشتیبانی موردنیاز، نوع بار، تک‌فاز یا سه‌فاز بودن و شرایط باتری وابسته است. برای تعیین ظرفیت، فهرست تجهیزات و زمان پشتیبانی موردانتظار را ارائه کنید.'], image: '/images/tbm/ups-online.webp', features: ['تأمین برق پشتیبان هنگام قطع برق', 'بررسی ظرفیت بر اساس توان و مدت پشتیبانی', 'انتخاب متناسب با حساسیت مصرف‌کننده', 'مشاوره فنی برای تعیین ساختار مناسب'], applications: ['تجهیزات شبکه و سرورها', 'تجهیزات پزشکی و آزمایشگاهی', 'سیستم‌های کنترلی و اداری ضروری'], faqs: [{ question: 'برای انتخاب UPS چه اطلاعاتی باید ارائه کنم؟', answer: 'توان یا جریان مصرفی، نوع بار، تک‌فاز یا سه‌فاز بودن و مدت زمان پشتیبانی موردنیاز را مشخص کنید.' }, { question: 'آیا UPS جایگزین استابلایزر است؟', answer: 'کارکرد اصلی UPS تأمین برق پشتیبان و مدیریت تغذیه است؛ استابلایزر برای تثبیت ولتاژ طراحی شده است. انتخاب به نیاز سیستم بستگی دارد.' }] },
    { slug: 'special-ups', title: 'یو پی اس خاص و هوشمند', category: 'برق پشتیبان و UPS', excerpt: 'بررسی نیازهای ویژه و انتخاب ساختار UPS متناسب با بار و شرایط بهره‌برداری.', description: ['برای برخی کاربردها، انتخاب UPS به بررسی دقیق‌تری از نوع بار، حساسیت تجهیزات، مدت پشتیبانی و شرایط بهره‌برداری نیاز دارد. TBM گروه UPSهای خاص و هوشمند را نیز معرفی می‌کند.', 'برای شروع بررسی، فهرست مصرف‌کننده‌ها، توان، نوع فاز، مدت زمان پشتیبانی و شرایط محیطی را ارسال کنید تا نیاز فنی مشخص شود.'], image: '/images/tbm/ups-industrial.webp', features: ['بررسی شرایط ویژه مصرف‌کننده', 'تعیین زمان پشتیبانی موردنیاز', 'تحلیل نوع بار و شرایط بهره‌برداری', 'مشاوره برای انتخاب ساختار مناسب'], applications: ['زیرساخت‌های فناوری و شبکه', 'تجهیزات حساس و تخصصی', 'بارهای کنترلی و عملیاتی ضروری'], faqs: [{ question: 'چه زمانی به UPS خاص نیاز دارم؟', answer: 'وقتی نوع بار، شرایط بهره‌برداری یا نیاز پشتیبانی با کاربردهای عمومی تفاوت دارد، لازم است ساختار UPS به‌صورت تخصصی بررسی شود.' }] },
    { slug: 'generator-avr', title: 'دیزل ژنراتور و قطعات AVR', category: 'تولید برق و قطعات ژنراتور', excerpt: 'تأمین و نصب انواع دیزل ژنراتور و قطعات مرتبط با تنظیم ولتاژ از جمله AVR.', description: ['گروه صنعتی TBM عرضه و نصب انواع دیزل ژنراتور و تأمین قطعات مرتبط را در حوزه فعالیت خود معرفی می‌کند. AVR یا رگولاتور ولتاژ اتوماتیک از قطعات مهم در سامانه تنظیم ولتاژ ژنراتور است.', 'برای بررسی ژنراتور یا قطعه مناسب، توان موردنیاز، نوع کاربرد، مشخصات آلترناتور و مدل قطعه موجود را اعلام کنید. موجودی و سازگاری قطعات باید پیش از سفارش تأیید شود.'], image: '/images/tbm/generator-diesel.webp', features: ['بررسی نیاز توان و شرایط کاربری', 'عرضه و نصب دیزل ژنراتور طبق سفارش', 'تأمین قطعات تخصصی AVR', 'بررسی سازگاری قطعه با مدل ژنراتور'], applications: ['تأمین برق پشتیبان', 'کارگاه‌ها و تأسیسات صنعتی', 'سامانه‌های ژنراتوری نیازمند قطعات تنظیم ولتاژ'], faqs: [{ question: 'برای استعلام AVR چه اطلاعاتی لازم است؟', answer: 'مدل ژنراتور، سازنده و مدل آلترناتور، مشخصات رگولاتور قبلی و تصاویر پلاک فنی به بررسی سازگاری کمک می‌کنند.' }] },
    { slug: 'industrial-panels', title: 'تابلو برق صنعتی و سیستم‌های کنترل', category: 'تابلو برق و کنترل', excerpt: 'تابلوهای PLC، ATS، بانک خازنی و سیستم‌های کنترل و سنکرون ژنراتور.', description: ['گروه صنعتی TBM در معرفی فعالیت‌های خود به تابلوهای PLC، بانک خازنی، تابلوهای ATS، سیستم‌های سنکرون شبکه با دیزل ژنراتور و تابلوهای هوشمند اشاره کرده است.', 'طراحی و انتخاب تابلو باید بر اساس نقشه تک‌خطی، جریان و سطح اتصال کوتاه، شرایط محیط نصب، نوع بار و الزامات کنترلی انجام شود. برای بررسی اولیه، شرح نیاز و مدارک فنی را ارسال کنید.'], image: '/images/tbm/panel-room.webp', features: ['تابلوهای کنترل PLC', 'تابلوهای ATS و برق اضطراری', 'تابلوهای بانک خازنی', 'کنترل و سنکرون ژنراتور طبق نیاز پروژه'], applications: ['خطوط تولید و ماشین‌آلات', 'سامانه‌های برق اضطراری', 'تأسیسات و توزیع برق صنعتی'], faqs: [{ question: 'برای استعلام ساخت تابلو برق چه مدارکی نیاز است؟', answer: 'نقشه تک‌خطی، لیست بار، جریان نامی، سطح اتصال کوتاه، شرایط محیط نصب و شرح منطق کنترلی برای بررسی اولیه مفید هستند.' }] },
  ],
  en: [
    { slug: 'hybrid-stabilizer', title: 'TBM Hybrid Voltage Stabilizer', category: 'Voltage stabilization', excerpt: 'Hybrid voltage regulation selected according to equipment specifications and load conditions.', description: ['The hybrid stabilizer is part of TBM’s voltage regulation product range. TBM describes its hybrid technology as combining digital electronics, mechanical systems and industrial electronics.', 'Capacity and model selection should consider load type, power demand, site voltage range, phase configuration and cable conditions. Contact the sales team for model-specific specifications and current pricing.'], image: '/images/tbm/stabilizer-hybrid.webp', features: ['Load and capacity review before selection', 'Models for different applications and supply conditions', 'Technical advice before purchase', 'Installation and support coordination by order'], applications: ['Residential and commercial electrical equipment', 'Loads sensitive to voltage variations', 'Industrial applications after load assessment'], faqs: [{ question: 'What information is needed to select a hybrid stabilizer?', answer: 'Share load type, total power or current, minimum input voltage, phase configuration and cable details for a technical review.' }, { question: 'Is this model suitable for every device?', answer: 'Final suitability depends on the load and supply specifications. Review the application with a specialist before purchase.' }] },
    { slug: 'servo-stabilizer', title: 'TBM Servo-Motor Voltage Stabilizer', category: 'Voltage stabilization', excerpt: 'Servo-motor voltage regulation selected according to load and mains specifications.', description: ['Servo-motor stabilizers are part of TBM’s voltage regulation range. This technology should be considered alongside the load profile and the operating conditions of the electrical supply.', 'For a suitable recommendation, provide connected load power and current, minimum input voltage, phase configuration and installation details.'], image: '/images/tbm/stabilizer-servo.webp', features: ['Selection based on load type and capacity', 'Review of input voltage and mains conditions', 'Single- or three-phase options subject to model', 'Pre-purchase advice and after-sales support'], applications: ['Commercial and office applications', 'Electrical equipment sensitive to voltage variation', 'Industrial loads within model capacity'], faqs: [{ question: 'How does a servo stabilizer differ from a relay stabilizer?', answer: 'The two categories use different voltage regulation technologies. Selection depends on the load, required performance and operating conditions.' }] },
    { slug: 'relay-stabilizer', title: 'TBM Relay Voltage Stabilizer', category: 'Voltage stabilization', excerpt: 'Step-based voltage regulation for loads compatible with the model specifications.', description: ['Relay stabilizers are part of TBM’s voltage stabilization product categories. This technology regulates voltage in steps, and suitability should be checked against the load and the supply voltage range.', 'Before ordering, discuss load sensitivity, rated power, input voltage and installation conditions with the sales team.'], image: '/images/tbm/stabilizer-relay.webp', features: ['Step-based voltage regulation technology', 'Model selection based on the connected load', 'Capacity and input-voltage review before purchase', 'Technical consultation available'], applications: ['Electrical loads compatible with step regulation', 'Residential and office applications within model capacity', 'General equipment with verified supply specifications'], faqs: [{ question: 'Is a relay stabilizer suitable for sensitive equipment?', answer: 'Suitability depends on the equipment sensitivity and model performance. Review the load with a specialist before selection.' }] },
    { slug: 'static-stabilizer', title: 'TBM Static Voltage Stabilizer', category: 'Voltage stabilization', excerpt: 'Static voltage stabilization with model selection based on load and technical requirements.', description: ['Static stabilizers are included in TBM’s voltage stabilization range. The specifications of each model should be matched to the connected load and the input supply conditions.', 'Prepare rated power, current, phase configuration and the minimum and maximum input voltage for a technical review.'], image: '/images/tbm/stabilizer-static.webp', features: ['Static voltage stabilization category', 'Model selection based on connected load', 'Input voltage and capacity review', 'Technical information from the sales team'], applications: ['Electrical loads requiring voltage regulation', 'Industrial applications subject to engineering review', 'Special equipment after technical assessment'], faqs: [{ question: 'How do I know whether a static model fits my application?', answer: 'Compare the model specifications with load type, capacity, supply voltage range and site conditions. Ask the technical team to review the application.' }] },
    { slug: 'ups', title: 'TBM Smart UPS Systems', category: 'Backup power and UPS', excerpt: 'Stored-energy backup for power interruptions and selected critical loads.', description: ['An uninterruptible power supply stores energy while mains power is available and provides backup to connected loads during an outage or supply disturbance. TBM lists smart UPS systems and different configurations in its product range.', 'Selection depends on connected load, required backup time, load type, phase configuration and battery requirements. Share the equipment list and target backup duration for a capacity review.'], image: '/images/tbm/ups-online.webp', features: ['Backup power during mains outages', 'Capacity assessment based on load and runtime', 'Selection for sensitive equipment', 'Technical consultation on system configuration'], applications: ['Network and server equipment', 'Medical and laboratory equipment', 'Essential control and office systems'], faqs: [{ question: 'What information is needed to select a UPS?', answer: 'Provide load power or current, load type, phase configuration and the required backup duration.' }, { question: 'Does a UPS replace a voltage stabilizer?', answer: 'A UPS provides stored-energy backup and manages power delivery. A stabilizer focuses on regulating input voltage. The right solution depends on system requirements.' }] },
    { slug: 'special-ups', title: 'Special and Smart UPS Systems', category: 'Backup power and UPS', excerpt: 'Application-specific UPS review and configuration based on load requirements.', description: ['Some applications need a more detailed UPS assessment based on load type, equipment sensitivity, backup runtime and operating conditions. TBM also lists special and smart UPS systems.', 'To begin a review, share connected equipment, rated power, phase configuration, expected runtime and site conditions.'], image: '/images/tbm/ups-industrial.webp', features: ['Application-specific load assessment', 'Backup runtime planning', 'Review of load and operating conditions', 'Consultation on suitable system configuration'], applications: ['IT and network infrastructure', 'Sensitive and specialist equipment', 'Essential control and operational loads'], faqs: [{ question: 'When is a special UPS required?', answer: 'When load type, operating conditions or backup requirements differ from general applications, the UPS configuration should be reviewed technically.' }] },
    { slug: 'generator-avr', title: 'Diesel Generators and AVR Parts', category: 'Power generation and generator parts', excerpt: 'Diesel generator supply and installation plus parts related to voltage regulation, including AVR.', description: ['TBM lists diesel generator supply and installation and related parts among its business areas. An automatic voltage regulator (AVR) is a key component in a generator voltage control system.', 'To check a generator or part, share the required capacity, application, alternator details and the existing part model. Availability and compatibility should be confirmed before ordering.'], image: '/images/tbm/generator-diesel.webp', features: ['Review of capacity and application', 'Diesel generator supply and installation by order', 'Specialist AVR parts', 'Compatibility check against generator model'], applications: ['Backup power supply', 'Industrial workshops and facilities', 'Generator systems requiring voltage regulation parts'], faqs: [{ question: 'What details are needed to quote an AVR?', answer: 'The generator model, alternator manufacturer and model, existing regulator specifications and clear photos of the rating plate help check compatibility.' }] },
    { slug: 'industrial-panels', title: 'Industrial Electrical Panels and Control Systems', category: 'Electrical panels and control', excerpt: 'PLC, ATS, capacitor bank and generator synchronization control panels.', description: ['TBM identifies PLC panels, capacitor banks, ATS panels, generator-to-mains synchronization systems and smart control panels among its activities.', 'Panel design and selection should be based on the single-line diagram, current and short-circuit level, installation environment, load type and control requirements. Share your technical documents for an initial review.'], image: '/images/tbm/panel-room.webp', features: ['PLC control panels', 'ATS and emergency power panels', 'Capacitor bank panels', 'Generator control and synchronization by requirement'], applications: ['Production lines and machinery', 'Emergency power systems', 'Industrial electrical distribution'], faqs: [{ question: 'What documents are needed for an industrial panel quotation?', answer: 'A single-line diagram, load list, rated current, short-circuit level, installation conditions and control sequence are useful for an initial review.' }] },
  ],
  ar: [
    { slug: 'hybrid-stabilizer', title: 'مثبت الجهد الهجين من TBM', category: 'تثبيت الجهد', excerpt: 'تنظيم هجين للجهد يتم اختياره وفق مواصفات المعدات وظروف الحمل.', description: ['يندرج المثبت الهجين ضمن مجموعة منتجات تنظيم الجهد لدى TBM. وتصف الشركة التقنية الهجينة بأنها تجمع بين الإلكترونيات الرقمية والأنظمة الميكانيكية والإلكترونيات الصناعية.', 'يجب أن يراعي اختيار السعة والطراز نوع الحمل والقدرة المطلوبة ونطاق جهد الموقع ونظام الأطوار وظروف الكابلات. تواصل مع المبيعات للحصول على مواصفات الطراز والسعر الحالي.'], image: '/images/tbm/stabilizer-hybrid.webp', features: ['مراجعة الحمل والسعة قبل الاختيار', 'طرازات لتطبيقات وظروف تغذية مختلفة', 'استشارة فنية قبل الشراء', 'تنسيق التركيب والدعم حسب الطلب'], applications: ['المعدات الكهربائية المنزلية والتجارية', 'الأحمال الحساسة لتغير الجهد', 'التطبيقات الصناعية بعد تقييم الحمل'], faqs: [{ question: 'ما المعلومات المطلوبة لاختيار المثبت الهجين؟', answer: 'يرجى تقديم نوع الحمل والقدرة أو التيار الإجمالي والحد الأدنى لجهد الإدخال ونظام الأطوار وبيانات الكابلات للمراجعة الفنية.' }] },
    { slug: 'servo-stabilizer', title: 'مثبت الجهد سيرفو من TBM', category: 'تثبيت الجهد', excerpt: 'تنظيم الجهد بمحرك سيرفو وفق مواصفات الحمل والشبكة الكهربائية.', description: ['تُعد مثبتات الجهد سيرفو جزءاً من مجموعة تنظيم الجهد لدى TBM. وينبغي دراسة هذه التقنية إلى جانب طبيعة الحمل وظروف التغذية الكهربائية.', 'للحصول على توصية مناسبة، يرجى تقديم قدرة وتيار الأحمال والحد الأدنى لجهد الإدخال ونظام الأطوار وتفاصيل التركيب.'], image: '/images/tbm/stabilizer-servo.webp', features: ['اختيار حسب نوع الحمل والسعة', 'مراجعة جهد الإدخال وظروف الشبكة', 'خيارات أحادية أو ثلاثية الطور حسب الطراز', 'استشارة قبل الشراء وخدمات ما بعد البيع'], applications: ['التطبيقات التجارية والمكتبية', 'المعدات الحساسة لتغير الجهد', 'الأحمال الصناعية ضمن سعة الطراز'], faqs: [{ question: 'ما الفرق بين المثبت سيرفو ومثبت الريليه؟', answer: 'تستخدم الفئتان تقنيات مختلفة لتنظيم الجهد، ويعتمد الاختيار على الحمل والأداء المطلوب وظروف التشغيل.' }] },
    { slug: 'relay-stabilizer', title: 'مثبت الجهد بالريليه من TBM', category: 'تثبيت الجهد', excerpt: 'تنظيم مرحلي للجهد للأحمال المتوافقة مع مواصفات الطراز.', description: ['تندرج مثبتات الريليه ضمن فئات تثبيت الجهد لدى TBM. وتعتمد هذه التقنية على تنظيم الجهد على مراحل، ويجب التحقق من ملاءمتها لنوع الحمل ونطاق جهد التغذية.', 'قبل الطلب، يرجى مناقشة حساسية الحمل والقدرة الاسمية وجهد الإدخال وظروف التركيب مع فريق المبيعات.'], image: '/images/tbm/stabilizer-relay.webp', features: ['تقنية تنظيم الجهد على مراحل', 'اختيار الطراز وفق الحمل المتصل', 'مراجعة السعة وجهد الإدخال قبل الشراء', 'إمكانية الحصول على استشارة فنية'], applications: ['الأحمال المتوافقة مع التنظيم المرحلي', 'التطبيقات المنزلية والمكتبية ضمن سعة الطراز', 'المعدات العامة ذات مواصفات التغذية المعروفة'], faqs: [{ question: 'هل يناسب مثبت الريليه المعدات الحساسة؟', answer: 'تعتمد الملاءمة على حساسية المعدات وأداء الطراز. يرجى مراجعة الحمل مع المختص قبل الاختيار.' }] },
    { slug: 'static-stabilizer', title: 'مثبت الجهد الاستاتيكي من TBM', category: 'تثبيت الجهد', excerpt: 'حل لتثبيت الجهد استاتيكياً؛ يتم اختيار الطراز بناءً على الحمل والمتطلبات الفنية.', description: ['تُدرج مثبتات الجهد الاستاتيكية ضمن مجموعة تثبيت الجهد لدى TBM. وينبغي مطابقة مواصفات كل طراز مع الحمل وظروف التغذية الكهربائية.', 'جهّز القدرة والتيار ونظام الأطوار والحد الأدنى والأقصى لجهد الإدخال للمراجعة الفنية.'], image: '/images/tbm/stabilizer-static.webp', features: ['فئة تثبيت الجهد الاستاتيكي', 'اختيار الطراز وفق الحمل المتصل', 'مراجعة الجهد والسعة', 'الحصول على المعلومات الفنية من المبيعات'], applications: ['الأحمال التي تتطلب تنظيم الجهد', 'التطبيقات الصناعية بعد مراجعة هندسية', 'المعدات الخاصة بعد التقييم الفني'], faqs: [{ question: 'كيف أعرف أن الطراز الاستاتيكي مناسب لتطبيقي؟', answer: 'تتم مقارنة مواصفات الطراز بنوع الحمل والسعة ونطاق جهد التغذية وظروف الموقع. اطلب مراجعة التطبيق من الفريق الفني.' }] },
    { slug: 'ups', title: 'أنظمة UPS الذكية من TBM', category: 'الطاقة الاحتياطية وUPS', excerpt: 'طاقة احتياطية مخزنة عند انقطاع الكهرباء للأحمال الحساسة والمختارة.', description: ['يخزن نظام UPS الطاقة أثناء توفر الكهرباء، ثم يوفر طاقة احتياطية للأحمال المتصلة عند الانقطاع أو اضطراب التغذية. وتعرض TBM أنظمة UPS ذكية وتكوينات مختلفة ضمن مجموعة منتجاتها.', 'يعتمد الاختيار على الحمل المتصل ومدة الدعم المطلوبة ونوع الحمل ونظام الأطوار ومتطلبات البطارية. شارك قائمة الأجهزة ومدة الدعم المطلوبة لمراجعة السعة.'], image: '/images/tbm/ups-online.webp', features: ['توفير طاقة احتياطية عند انقطاع الشبكة', 'تقييم السعة وفق الحمل ومدة التشغيل', 'الاختيار للمعدات الحساسة', 'استشارة فنية حول تكوين النظام'], applications: ['معدات الشبكات والخوادم', 'المعدات الطبية والمختبرية', 'أنظمة التحكم والمكاتب الضرورية'], faqs: [{ question: 'ما المعلومات المطلوبة لاختيار UPS؟', answer: 'يرجى تقديم قدرة أو تيار الحمل ونوعه ونظام الأطوار ومدة التشغيل الاحتياطي المطلوبة.' }] },
    { slug: 'special-ups', title: 'أنظمة UPS الخاصة والذكية', category: 'الطاقة الاحتياطية وUPS', excerpt: 'مراجعة متطلبات التطبيقات الخاصة وتكوين UPS حسب الحمل.', description: ['تحتاج بعض التطبيقات إلى تقييم أكثر تفصيلاً لنظام UPS وفق نوع الحمل وحساسية المعدات ومدة الدعم وظروف التشغيل. وتعرض TBM أيضاً أنظمة UPS خاصة وذكية.', 'لبدء المراجعة، شارك المعدات المتصلة والقدرة الاسمية ونظام الأطوار ومدة الدعم والظروف في الموقع.'], image: '/images/tbm/ups-industrial.webp', features: ['تقييم الحمل حسب التطبيق', 'تخطيط مدة الطاقة الاحتياطية', 'مراجعة ظروف التشغيل', 'استشارة حول تكوين النظام المناسب'], applications: ['البنية التحتية لتقنية المعلومات والشبكات', 'المعدات الحساسة والمتخصصة', 'أحمال التحكم والتشغيل الضرورية'], faqs: [{ question: 'متى أحتاج إلى UPS خاص؟', answer: 'عندما يختلف نوع الحمل أو ظروف التشغيل أو متطلبات الدعم عن التطبيقات العامة، ينبغي مراجعة تكوين النظام فنياً.' }] },
    { slug: 'generator-avr', title: 'مولدات الديزل وقطع AVR', category: 'توليد الطاقة وقطع المولدات', excerpt: 'توريد وتركيب مولدات الديزل وقطع تنظيم الجهد، بما في ذلك AVR.', description: ['تذكر TBM توريد وتركيب مولدات الديزل والقطع المرتبطة بها ضمن مجالات نشاطها. ويعد منظم الجهد الآلي AVR مكوناً مهماً في نظام التحكم بجهد المولد.', 'لمراجعة المولد أو القطعة، يرجى تقديم القدرة المطلوبة ونوع الاستخدام وبيانات المولد وقطعة التنظيم الحالية. يجب تأكيد التوفر والتوافق قبل الطلب.'], image: '/images/tbm/generator-diesel.webp', features: ['مراجعة القدرة والاستخدام', 'توريد وتركيب مولدات الديزل حسب الطلب', 'قطع AVR متخصصة', 'التحقق من التوافق مع طراز المولد'], applications: ['توفير الطاقة الاحتياطية', 'الورش والمنشآت الصناعية', 'أنظمة المولدات التي تحتاج إلى قطع تنظيم الجهد'], faqs: [{ question: 'ما البيانات المطلوبة للاستفسار عن AVR؟', answer: 'يساعد طراز المولد والشركة المصنعة للمولد والبيانات الفنية لمنظم الجهد وصور لوحة البيانات في التحقق من التوافق.' }] },
    { slug: 'industrial-panels', title: 'اللوحات الكهربائية وأنظمة التحكم الصناعية', category: 'اللوحات والتحكم الكهربائي', excerpt: 'لوحات PLC وATS وبنوك المكثفات والتحكم ومزامنة المولدات.', description: ['تشير TBM إلى لوحات PLC وبنوك المكثفات ولوحات ATS وأنظمة مزامنة المولد مع الشبكة ولوحات التحكم الذكية ضمن أنشطتها.', 'يجب أن يعتمد تصميم اللوحة واختيارها على المخطط الأحادي وقيم التيار ومستوى القصر وبيئة التركيب ونوع الحمل ومتطلبات التحكم. أرسل المستندات الفنية للمراجعة الأولية.'], image: '/images/tbm/panel-room.webp', features: ['لوحات تحكم PLC', 'لوحات ATS والطاقة الطارئة', 'لوحات بنوك المكثفات', 'التحكم بالمولدات ومزامنتها حسب المتطلبات'], applications: ['خطوط الإنتاج والآلات', 'أنظمة الطاقة الطارئة', 'توزيع الكهرباء الصناعي'], faqs: [{ question: 'ما الوثائق المطلوبة لطلب عرض سعر لوحة صناعية؟', answer: 'المخطط الأحادي وقائمة الأحمال والتيار الاسمي ومستوى القصر وظروف التركيب وتسلسل التحكم مفيدة للمراجعة الأولية.' }] },
  ],
}
