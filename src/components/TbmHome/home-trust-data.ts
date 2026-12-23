import type { Locale } from '@/i18n/routing'

type TrustStep = { title: string; description: string }
type TrustCard = { title: string; description: string }

export type HomeTrustCopy = {
  eyebrow: string
  title: string
  intro: string
  cards: TrustCard[]
  sealTitle: string
  sealText: string
  callTitle: string
  callText: string
  callButton: string
  processTitle: string
  processIntro: string
  steps: TrustStep[]
  faqEyebrow: string
  faqTitle: string
  faqIntro: string
  faqLink: string
}

export const homeTrustCopy: Record<Locale, HomeTrustCopy> = {
  fa: {
    eyebrow: 'اعتماد شما، اولویت ما',
    title: 'چرا گروه صنعتی TBM؟',
    intro:
      'بیش از ۱۸ سال است که در کنار صنایع و کسب‌وکارها هستیم؛ با شفافیت در هر مرحله، از نخستین مشاوره تا سال‌ها پس از نصب.',
    cards: [
      {
        title: 'بیش از ۱۸ سال تجربه',
        description:
          'فعال از سال ۱۳۸۶ در طراحی و تولید ادوات الکترونیک قدرت و تأمین تجهیزات برق صنعتی.',
      },
      {
        title: 'گارانتی رسمی محصولات',
        description:
          '۱ تا ۲ سال گارانتی بسته به مدل محصول، همراه با پشتیبانی مستقیم کارشناسان TBM.',
      },
      {
        title: 'خدمات پس از فروش تا ۵ سال',
        description: 'تأمین قطعات تخصصی، تعمیرات و پشتیبانی اعلام‌شده پس از فروش.',
      },
      {
        title: 'نصب سریع و مطمئن',
        description: 'آمادگی نصب، راه‌اندازی و آموزش تا ۲۴ ساعت پس از ارسال دستگاه.',
      },
    ],
    sealTitle: 'نماد اعتماد الکترونیکی',
    sealText: 'برای مشاهده مجوز رسمی، روی نماد اعتماد کلیک کنید.',
    callTitle: 'مشاوره رایگان پیش از خرید',
    callText: 'کارشناسان TBM آماده پاسخ‌گویی به پرسش‌های فنی شما هستند.',
    callButton: 'تماس با کارشناسان',
    processTitle: 'مسیر همراهی با TBM',
    processIntro: 'در هر مرحله یک کارشناس پاسخگوی شماست؛ از اولین تماس تا سال‌ها پس از نصب.',
    steps: [
      {
        title: 'تماس یا ثبت درخواست',
        description: 'نیاز خود را تلفنی یا از طریق فرم ثبت درخواست برای ما بگویید.',
      },
      {
        title: 'بررسی فنی و پیشنهاد',
        description:
          'بار مصرفی، شرایط برق محل و نیاز شما بررسی و گزینه مناسب پیشنهاد می‌شود.',
      },
      {
        title: 'ارسال، نصب و آموزش',
        description: 'پس از تأیید سفارش، ارسال و هماهنگی نصب و راه‌اندازی انجام می‌شود.',
      },
      {
        title: 'پشتیبانی و خدمات پس از فروش',
        description: 'در دوره گارانتی و پس از آن، قطعات و خدمات پشتیبانی در کنار شماست.',
      },
    ],
    faqEyebrow: 'پاسخ پرسش‌های شما',
    faqTitle: 'پرسش‌های متداول درباره تجهیزات برق و انرژی',
    faqIntro:
      'پیش از تماس، پاسخ رایج‌ترین پرسش‌های مشتریان درباره انتخاب، خرید، نصب و پشتیبانی را ببینید.',
    faqLink: 'مشاهده همه پرسش‌ها',
  },
  en: {
    eyebrow: 'YOUR TRUST COMES FIRST',
    title: 'Why TBM Industrial Group?',
    intro:
      'For more than 18 years we have worked alongside industries and businesses — transparently at every step, from the first consultation to years after installation.',
    cards: [
      {
        title: '18+ years of experience',
        description:
          'Operating since 2007 in the design and manufacturing of power electronics and industrial power equipment.',
      },
      {
        title: 'Official product warranty',
        description:
          '1–2 years warranty depending on the model, backed by direct support from TBM specialists.',
      },
      {
        title: 'Up to 5 years of after-sales service',
        description: 'Specialized spare parts, repairs and published after-sales support.',
      },
      {
        title: 'Fast, reliable installation',
        description:
          'Installation, commissioning and training readiness within 24 hours after shipment.',
      },
    ],
    sealTitle: 'Electronic trust seal',
    sealText: 'Click the trust seal to view the official license.',
    callTitle: 'Free consultation before purchase',
    callText: 'TBM specialists are ready to answer your technical questions.',
    callButton: 'Call our specialists',
    processTitle: 'How we work with you',
    processIntro:
      'A specialist is with you at every stage — from the first call to years after installation.',
    steps: [
      {
        title: 'Call or submit a request',
        description: 'Tell us what you need by phone or through the request form.',
      },
      {
        title: 'Technical review & proposal',
        description:
          'We review your load, site power conditions and requirements, then recommend the right option.',
      },
      {
        title: 'Delivery, installation & training',
        description: 'Once the order is confirmed, delivery and installation are coordinated.',
      },
      {
        title: 'Support & after-sales service',
        description:
          'During the warranty period and beyond, spare parts and support stay by your side.',
      },
    ],
    faqEyebrow: 'ANSWERS TO YOUR QUESTIONS',
    faqTitle: 'Frequently asked questions about power equipment',
    faqIntro:
      'Before you call, see the most common customer questions about selection, purchasing, installation and support.',
    faqLink: 'View all FAQs',
  },
  ar: {
    eyebrow: 'ثقتكم أولويتنا',
    title: 'لماذا مجموعة TBM الصناعية؟',
    intro:
      'منذ أكثر من 18 عاماً نرافق الصناعات والأعمال؛ بشفافية في كل مرحلة من الاستشارة إلى خدمات ما بعد البيع.',
    cards: [
      {
        title: 'أكثر من 18 عاماً من الخبرة',
        description:
          'نشاط منذ عام 2007 في تصميم وتصنيع معدات إلكترونيات القدرة وتوريد تجهيزات الطاقة الصناعية.',
      },
      {
        title: 'ضمان رسمي للمنتجات',
        description: 'ضمان من سنة إلى سنتين حسب الطراز، بدعم مباشر من متخصصي TBM.',
      },
      {
        title: 'خدمات ما بعد البيع حتى 5 سنوات',
        description: 'توريد قطع الغيار المتخصصة والإصلاح والدعم المعلن بعد البيع.',
      },
      {
        title: 'تركيب سريع وموثوق',
        description: 'جاهزية التركيب والتشغيل والتدريب خلال 24 ساعة من شحن الجهاز.',
      },
    ],
    sealTitle: 'شارة الثقة الإلكترونية',
    sealText: 'اضغطوا على شارة الثقة لعرض الترخيص الرسمي.',
    callTitle: 'استشارة مجانية قبل الشراء',
    callText: 'متخصصو TBM جاهزون للإجابة عن أسئلتكم الفنية.',
    callButton: 'تواصل مع المتخصصين',
    processTitle: 'كيف نرافقكم',
    processIntro: 'متخصص معكم في كل مرحلة، من أول اتصال إلى سنوات بعد التركيب.',
    steps: [
      {
        title: 'اتصال أو تسجيل طلب',
        description: 'أخبرونا باحتياجكم هاتفياً أو عبر نموذج الطلب.',
      },
      {
        title: 'دراسة فنية وعرض مناسب',
        description: 'نراجع الحمل وظروف الكهرباء في الموقع ثم نقترح الخيار المناسب.',
      },
      {
        title: 'الشحن والتركيب والتدريب',
        description: 'بعد تأكيد الطلب، يتم تنسيق الشحن والتركيب والتشغيل.',
      },
      {
        title: 'الدعم وخدمات ما بعد البيع',
        description: 'خلال فترة الضمان وبعدها، نبقى إلى جانبكم بالقطع والدعم.',
      },
    ],
    faqEyebrow: 'إجابات عن أسئلتكم',
    faqTitle: 'الأسئلة الشائعة حول معدات الطاقة والكهرباء',
    faqIntro:
      'قبل الاتصال، اطلعوا على أكثر أسئلة العملاء شيوعاً حول الاختيار والشراء والتركيب والدعم.',
    faqLink: 'عرض جميع الأسئلة',
  },
}

export const homeFaq: Record<Locale, { q: string; a: string }[]> = {
  fa: [
    {
      q: 'تفاوت استابلایزر و UPS چیست؟',
      a: 'استابلایزر برای تنظیم و تثبیت ولتاژ برق ورودی به کار می‌رود. UPS علاوه بر مدیریت تغذیه، انرژی ذخیره‌شده را هنگام قطع برق در اختیار مصرف‌کننده قرار می‌دهد. انتخاب بین این دو به نیاز شما و حساسیت تجهیزات بستگی دارد.',
    },
    {
      q: 'برای انتخاب استابلایزر مناسب چه اطلاعاتی لازم است؟',
      a: 'نوع مصرف‌کننده، توان یا جریان مصرفی، تک‌فاز یا سه‌فاز بودن، حداقل ولتاژ برق ورودی، طول و جنس کابل و شرایط محل نصب برای انتخاب ظرفیت و مدل مناسب اهمیت دارند. برای دریافت پیشنهاد دقیق، این اطلاعات را در فرم مشاوره ثبت کنید.',
    },
    {
      q: 'مدت گارانتی و خدمات پس از فروش محصولات چقدر است؟',
      a: 'طبق اطلاعات منتشرشده در وب‌سایت شرکت، محصولات یک سال گارانتی دارند و برای برخی محصولات گارانتی دو ساله در نظر گرفته شده است. همچنین پنج سال خدمات پس از فروش و تأمین قطعات اعلام شده؛ شرایط دقیق هر مدل را هنگام خرید بررسی کنید.',
    },
    {
      q: 'آیا خدمات نصب و راه‌اندازی ارائه می‌شود؟',
      a: 'در وب‌سایت رسمی TBM اعلام شده است که پس از ارسال دستگاه، امکان هماهنگی اعزام نیروی متخصص برای نصب، راه‌اندازی و آموزش وجود دارد. زمان و محدوده خدمات برای هر سفارش باید با کارشناسان تأیید شود.',
    },
    {
      q: 'برای استعلام قیمت و موجودی چه کار کنم؟',
      a: 'قیمت و موجودی ممکن است با مدل، ظرفیت و زمان سفارش تغییر کند. برای دریافت اطلاعات به‌روز با واحد فروش تماس بگیرید یا فرم درخواست مشاوره را تکمیل کنید.',
    },
  ],
  en: [
    {
      q: 'What is the difference between a stabilizer and a UPS?',
      a: 'A stabilizer regulates incoming voltage. A UPS also provides stored energy to connected equipment when mains power fails. The right option depends on the application and equipment sensitivity.',
    },
    {
      q: 'What information is needed to select a voltage stabilizer?',
      a: 'Load type, power or current, single- or three-phase supply, minimum input voltage, cable length and type, and installation conditions help determine the right capacity and model. Share these details in the consultation form for an accurate recommendation.',
    },
    {
      q: 'How long is the product warranty and after-sales service?',
      a: 'The company website states a one-year warranty, with a two-year warranty for some products, and five years of after-sales service and parts support. Confirm the exact terms for the selected model.',
    },
    {
      q: 'Does TBM provide installation and commissioning?',
      a: 'The official TBM website states that specialist installation, commissioning and user training can be arranged after equipment shipment. Confirm the timing and service scope for each order.',
    },
    {
      q: 'How can I check current pricing and availability?',
      a: 'Prices and availability may vary by model, capacity and order timing. Contact the sales team or submit a consultation request for current information.',
    },
  ],
  ar: [
    {
      q: 'ما الفرق بين مثبت الجهد ونظام UPS؟',
      a: 'ينظم مثبت الجهد جهد التغذية الداخلة، بينما يوفر نظام UPS أيضاً طاقة مخزنة للمعدات عند انقطاع الكهرباء. يعتمد الاختيار على التطبيق وحساسية المعدات.',
    },
    {
      q: 'ما المعلومات المطلوبة لاختيار مثبت الجهد المناسب؟',
      a: 'يساعد نوع الحمل والقدرة أو التيار ونظام الطور الواحد أو الثلاثي والحد الأدنى لجهد الإدخال وطول الكابل ونوعه وظروف التركيب في تحديد السعة والطراز المناسبين. شاركوا هذه المعلومات في نموذج الاستشارة للحصول على توصية دقيقة.',
    },
    {
      q: 'ما مدة الضمان وخدمات ما بعد البيع؟',
      a: 'يذكر موقع الشركة ضماناً لمدة سنة، وضماناً لمدة سنتين لبعض المنتجات، وخمس سنوات لخدمات ما بعد البيع والقطع. يرجى تأكيد الشروط الدقيقة للطراز المختار.',
    },
    {
      q: 'هل توفر TBM خدمة التركيب والتشغيل؟',
      a: 'يذكر الموقع الرسمي لـ TBM إمكانية تنسيق التركيب والتشغيل وتدريب المستخدم بعد شحن الجهاز. يرجى تأكيد الوقت ونطاق الخدمة لكل طلب.',
    },
    {
      q: 'كيف يمكن معرفة السعر والتوفر الحاليين؟',
      a: 'قد تختلف الأسعار والتوفر حسب الطراز والسعة وتوقيت الطلب. تواصلوا مع المبيعات أو أرسلوا طلب استشارة للحصول على المعلومات الحالية.',
    },
  ],
}

export type HomeTrustRibbonCopy = {
  label: string
  items: { title: string; hint: string }[]
}

export const homeTrustRibbon: Record<Locale, HomeTrustRibbonCopy> = {
  fa: {
    label: 'شاخص‌های اعتماد گروه صنعتی TBM',
    items: [
      { title: 'بیش از ۱۸ سال تجربه', hint: 'فعال در الکترونیک قدرت از سال ۱۳۸۶' },
      { title: 'گارانتی رسمی ۱ تا ۲ سال', hint: 'بسته به مدل محصول' },
      { title: 'تا ۵ سال خدمات پس از فروش', hint: 'قطعات، تعمیر و پشتیبانی' },
      { title: 'پاسخ‌گویی در ساعات کاری', hint: 'شنبه تا پنجشنبه، ۸ تا ۱۷' },
    ],
  },
  en: {
    label: 'TBM Industrial Group trust highlights',
    items: [
      { title: '18+ years of experience', hint: 'Power electronics since 2007' },
      { title: 'Official 1–2 year warranty', hint: 'Depending on the product model' },
      { title: 'Up to 5 years after-sales', hint: 'Spare parts, repair and support' },
      { title: 'Response during working hours', hint: 'Saturday–Thursday, 08:00–17:00' },
    ],
  },
  ar: {
    label: 'مؤشرات الثقة لدى مجموعة TBM الصناعية',
    items: [
      { title: 'أكثر من 18 عاماً من الخبرة', hint: 'إلكترونيات القدرة منذ عام 2007' },
      { title: 'ضمان رسمي من سنة إلى سنتين', hint: 'حسب طراز المنتج' },
      { title: 'حتى 5 سنوات خدمات ما بعد البيع', hint: 'قطع الغيار والإصلاح والدعم' },
      { title: 'الاستجابة خلال ساعات العمل', hint: 'السبت إلى الخميس، 8:00–17:00' },
    ],
  },
}

export type HomeCommitmentsCopy = {
  eyebrow: string
  title: string
  intro: string
  items: { title: string; text: string; tag: string }[]
  cta: string
}

export const homeCommitments: Record<Locale, HomeCommitmentsCopy> = {
  fa: {
    eyebrow: 'تعهد ما به مشتریان',
    title: 'اعتماد شما، نتیجهٔ همکاری شفاف است',
    intro:
      'آنچه مشتریان در همکاری با TBM تجربه می‌کنند: مشاورهٔ فنی پیش از خرید، شرایط روشن گارانتی و پشتیبانی واقعی پس از نصب.',
    items: [
      {
        title: 'مشاورهٔ فنی پیش از خرید',
        text: 'قبل از انتخاب محصول، شرایط برق محل و نیاز واقعی شما بررسی می‌شود تا گزینهٔ مناسب پیشنهاد شود، نه صرفاً یک فروش سریع.',
        tag: 'کارشناسان فنی TBM',
      },
      {
        title: 'گارانتی شفاف و خدمات پس از فروش',
        text: 'شرایط گارانتی و خدمات پس از فروش از ابتدا روشن است؛ ۱ تا ۲ سال گارانتی بسته به محصول و تا ۵ سال خدمات پس از فروش اعلام‌شده.',
        tag: 'تعهدنامه گارانتی TBM',
      },
      {
        title: 'همراهی از نصب تا بهره‌برداری',
        text: 'از هماهنگی نصب، راه‌اندازی و آموزش تا تأمین قطعات و پشتیبانی، کارشناسان TBM در کنار شما هستند.',
        tag: 'پشتیبانی و خدمات پس از فروش',
      },
    ],
    cta: 'ثبت درخواست مشاوره',
  },
  en: {
    eyebrow: 'OUR COMMITMENT TO CUSTOMERS',
    title: 'Your trust is built on transparent cooperation',
    intro:
      'What customers experience with TBM: technical advice before purchase, clear warranty terms and real support after installation.',
    items: [
      {
        title: 'Technical advice before purchase',
        text: 'Before choosing a product, we review your site power conditions and actual need so the right option is recommended — not just a quick sale.',
        tag: 'TBM technical specialists',
      },
      {
        title: 'Clear warranty and after-sales service',
        text: 'Warranty and service terms are clear from the start: 1–2 years warranty depending on the product and up to 5 years of published after-sales service.',
        tag: 'TBM warranty commitment',
      },
      {
        title: 'Support from installation to operation',
        text: 'From installation coordination, commissioning and training to spare parts and support, TBM specialists stay by your side.',
        tag: 'Support & after-sales service',
      },
    ],
    cta: 'Request a consultation',
  },
  ar: {
    eyebrow: 'تعهدنا للعملاء',
    title: 'ثقتكم نتيجة تعاون شفاف',
    intro:
      'ما يختبره العملاء في التعامل مع TBM: استشارة فنية قبل الشراء وشروط ضمان واضحة ودعم حقيقي بعد التركيب.',
    items: [
      {
        title: 'استشارة فنية قبل الشراء',
        text: 'قبل اختيار المنتج نراجع ظروف الكهرباء في موقعكم والاحتياج الفعلي لاقتراح الخيار المناسب، وليس مجرد بيع سريع.',
        tag: 'متخصصو TBM الفنيون',
      },
      {
        title: 'ضمان واضح وخدمات ما بعد البيع',
        text: 'شروط الضمان والخدمة واضحة من البداية: ضمان من سنة إلى سنتين حسب المنتج وحتى 5 سنوات من خدمات ما بعد البيع المعلنة.',
        tag: 'التزام الضمان في TBM',
      },
      {
        title: 'مرافقة من التركيب إلى التشغيل',
        text: 'من تنسيق التركيب والتشغيل والتدريب إلى توفير قطع الغيار والدعم، يبقى متخصصو TBM إلى جانبكم.',
        tag: 'الدعم وخدمات ما بعد البيع',
      },
    ],
    cta: 'تسجيل طلب استشارة',
  },
}
