import type { Locale } from '@/i18n/routing'

export type ProductKey =
  | 'stabilizer'
  | 'stabilizer-single'
  | 'stabilizer-three'
  | 'ups-online'
  | 'ups-line'
  | 'honda'
  | 'senci'
  | 'cummins'
  | 'volvo'
  | 'generator'
  | 'diesel-project'
  | 'solar-system'
  | 'solar-panel'
  | 'panel'
  | 'general'

type LocalizedText = Record<Locale, string>
type LocalizedList = Record<Locale, string[]>

type ProductKnowledgeEntry = {
  title: LocalizedText
  description: LocalizedText
  features: LocalizedList
  image: string
  href: string
}

export type ProductDialogSeries = { title: string; items: string[] }

export type ProductDialogData = {
  id: string
  title: string
  groupTitle: string
  eyebrow: string
  description: string
  image: string
  features: string[]
  href: string
  capacities?: string[]
  series?: ProductDialogSeries[]
  table?: { headers: string[]; rows: string[][] }
}

// A strongly typed record so missing locales or entries are caught at build time.
export const productKnowledge = {
  'stabilizer-single': {
    title: { fa: 'استابلایزر تک‌فاز', en: 'Single-phase stabilizer', ar: 'مثبت الجهد أحادي الطور' },
    description: {
      fa: 'استابلایزر تک‌فاز ولتاژ ناپایدار شبکه را کنترل و در محدوده ایمن برای تجهیزات نگه می‌دارد. مدل‌های رله، سرووموتور، استاتیک و هایبرید با ظرفیت‌های متنوع، گزینه‌ای مناسب برای منزل، دفتر کار و کسب‌وکارهای کوچک هستند.',
      en: 'A single-phase voltage stabilizer keeps fluctuating mains voltage within a safe range for connected equipment. Relay, servo motor, static and hybrid models are available in a wide range of capacities for homes, offices and small businesses.',
      ar: 'يثبت مثبت الجهد أحادي الطور جهد الشبكة المتغير ضمن نطاق آمن للمعدات المتصلة. تتوفر طرازات الريليه والسيرفو والستاتيك والهجينة بسعات متعددة تناسب المنازل والمكاتب والأعمال الصغيرة.',
    },
    features: {
      fa: [
        'انتخاب فناوری از میان رله، سرووموتور، استاتیک و هایبرید',
        'محافظت از تجهیزات در برابر افت و افزایش ولتاژ',
        'مناسب مصارف خانگی، اداری و تجاری',
        'ظرفیت از ۲۰۰۰VA تا ۳۰۰۰۰VA',
        'نصب آسان همراه با پشتیبانی خدمات پس از فروش TBM',
      ],
      en: [
        'Choose from relay, servo motor, static and hybrid technologies',
        'Protects equipment against voltage dips and surges',
        'Suitable for residential, office and commercial loads',
        'Capacities from 2,000VA up to 30,000VA',
        'Straightforward installation with TBM after-sales support',
      ],
      ar: [
        'اختيار التقنية من الريليه أو السيرفو أو الستاتيك أو الهجين',
        'حماية المعدات من انخفاض الجهد وارتفاعه',
        'مناسب للأحمال السكنية والمكتبية والتجارية',
        'سعات من 2,000VA حتى 30,000VA',
        'تركيب سهل مع دعم خدمات ما بعد البيع من TBM',
      ],
    },
    image: '/images/tbm/stabilizer-hybrid.webp',
    href: '/products/hybrid-stabilizer',
  },
  'stabilizer-three': {
    title: { fa: 'استابلایزر سه‌فاز', en: 'Three-phase stabilizer', ar: 'مثبت الجهد ثلاثي الطور' },
    description: {
      fa: 'استابلایزر سه‌فاز برای تثبیت ولتاژ در کاربردهای صنعتی و بارهای سنگین طراحی شده است. مدل‌های سرووموتوری و استاتیک با ظرفیت‌های بالا، راهکاری مطمئن برای کارخانه‌ها، خطوط تولید و تأسیسات صنعتی هستند.',
      en: 'Three-phase stabilizers are designed for industrial loads and heavy power conditions. Servo motor and static models with high capacities provide a dependable solution for factories, production lines and industrial facilities.',
      ar: 'صُممت مثبتات الجهد ثلاثية الطور لتثبيت الجهد في التطبيقات الصناعية والأحمال الثقيلة. توفر الطرازات السيرفو والستاتيكية بسعات عالية حلاً موثوقاً للمصانع وخطوط الإنتاج والمنشآت الصناعية.',
    },
    features: {
      fa: [
        'طراحی صنعتی برای بارهای سه‌فاز و مصرف بالا',
        'فناوری سرووموتور و استاتیک متناسب با شرایط شبکه',
        'ظرفیت از ۲۰KVA تا ۱۰۰۰KVA',
        'مناسب کارخانه‌ها، خطوط تولید و تأسیسات صنعتی',
        'مشاوره فنی، انتخاب ظرفیت و همراهی در نصب',
      ],
      en: [
        'Industrial design for three-phase, high-consumption loads',
        'Servo motor and static technologies suited to site conditions',
        'Capacities from 20KVA up to 1000KVA',
        'Suitable for factories, production lines and industrial facilities',
        'Technical advice, capacity selection and installation support',
      ],
      ar: [
        'تصميم صناعي للأحمال ثلاثية الطور عالية الاستهلاك',
        'تقنيات السيرفو والستاتيك تناسب ظروف الشبكة',
        'سعات من 20KVA حتى 1000KVA',
        'مناسب للمصانع وخطوط الإنتاج والمنشآت الصناعية',
        'استشارة فنية واختيار السعة والمرافقة أثناء التركيب',
      ],
    },
    image: '/images/tbm/stabilizer-hybrid-3phase.webp',
    href: '/products/static-stabilizer',
  },
  stabilizer: {
    title: { fa: 'استابلایزر و تثبیت ولتاژ', en: 'Voltage stabilizers', ar: 'مثبتات الجهد' },
    description: {
      fa: 'استابلایزرها نوسانات، افت و افزایش ولتاژ شبکه را کنترل می‌کنند تا تجهیزات با برق پایدار و ایمن کار کنند. گروه صنعتی TBM مدل‌های رله، سرووموتور، استاتیک و هایبرید را در نسخه‌های تک‌فاز و سه‌فاز عرضه می‌کند.',
      en: 'Stabilizers control voltage dips, surges and fluctuations so connected equipment receives stable, safe power. TBM Industrial Group offers relay, servo motor, static and hybrid models in single- and three-phase versions.',
      ar: 'تتحكم مثبتات الجهد في انخفاض الجهد وارتفاعه وتقلباته لتعمل المعدات بطاقة مستقرة وآمنة. تقدم مجموعة TBM الصناعية طرازات الريليه والسيرفو والستاتيك والهجين بنسختين أحادية وثلاثية الطور.',
    },
    features: {
      fa: [
        'تثبیت ولتاژ برای مصارف خانگی، اداری و صنعتی',
        'چهار فناوری رله، سرووموتور، استاتیک و هایبرید',
        'نسخه‌های تک‌فاز و سه‌فاز با ظرفیت‌های متنوع',
        'کاهش خطر آسیب به تجهیزات حساس',
        'انتخاب ظرفیت با راهنمایی کارشناسان TBM',
      ],
      en: [
        'Voltage regulation for residential, office and industrial loads',
        'Four technologies: relay, servo motor, static and hybrid',
        'Single- and three-phase versions in a wide capacity range',
        'Reduces the risk of damage to sensitive equipment',
        'Capacity selection guided by TBM specialists',
      ],
      ar: [
        'تثبيت الجهد للأحمال السكنية والمكتبية والصناعية',
        'أربع تقنيات: الريليه والسيرفو والستاتيك والهجين',
        'نسخ أحادية وثلاثية الطور بسعات متنوعة',
        'تقليل خطر تلف المعدات الحساسة',
        'اختيار السعة بإرشاد متخصصي TBM',
      ],
    },
    image: '/images/tbm/stabilizer-hybrid.webp',
    href: '/products',
  },
  'ups-online': {
    title: { fa: 'یو پی اس آنلاین (UPS ONLINE)', en: 'UPS ONLINE', ar: 'نظام UPS ONLINE' },
    description: {
      fa: 'یو پی اس آنلاین برق پایدار و بدون وقفه را برای تجهیزات حساس تأمین می‌کند و اختلالات شبکه را از خروجی جدا می‌سازد. این سیستم‌ها در مدل‌های تک‌فاز و سه‌فاز برای سرورها، مراکز داده، تجهیزات پزشکی و کاربردهای صنعتی عرضه می‌شوند.',
      en: 'An online UPS supplies stable, uninterrupted power to sensitive equipment and isolates the output from mains disturbances. Single- and three-phase models are available for servers, data centers, medical equipment and industrial applications.',
      ar: 'يوفر نظام UPS Online طاقة مستقرة وغير منقطعة للمعدات الحساسة ويعزل الخرج عن اضطرابات الشبكة. تتوفر الطرازات أحادية وثلاثية الطور للخوادم ومراكز البيانات والمعدات الطبية والتطبيقات الصناعية.',
    },
    features: {
      fa: [
        'خروجی پایدار و محافظت‌شده در برابر نوسان و قطعی برق',
        'مناسب سرورها، مراکز داده و تجهیزات پزشکی',
        'مدل‌های تک‌فاز از ۱۲۰۰VA تا ۱۰۰۰۰VA',
        'مدل‌های سه‌فاز از ۱۰KVA تا ۳۰۰KVA',
        'امکان طراحی بانک باتری متناسب با مدت پشتیبانی',
      ],
      en: [
        'Stable, protected output against fluctuations and outages',
        'Suitable for servers, data centers and medical equipment',
        'Single-phase models from 1,200VA up to 10,000VA',
        'Three-phase models from 10KVA up to 300KVA',
        'Battery bank sizing for the required backup duration',
      ],
      ar: [
        'خرج مستقر ومحمي من التقلبات وانقطاع الكهرباء',
        'مناسب للخوادم ومراكز البيانات والمعدات الطبية',
        'طرازات أحادية الطور من 1,200VA حتى 10,000VA',
        'طرازات ثلاثية الطور من 10KVA حتى 300KVA',
        'إمكانية تصميم بنك البطاريات حسب مدة الدعم المطلوبة',
      ],
    },
    image: '/images/tbm/ups-online.webp',
    href: '/products/ups',
  },
  'ups-line': {
    title: { fa: 'یو پی اس لاین اینتراکتیو', en: 'UPS LINE INTERACTIVE', ar: 'نظام UPS LINE INTERACTIVE' },
    description: {
      fa: 'یو پی اس لاین اینتراکتیو گزینه‌ای اقتصادی برای تأمین برق پشتیبان رایانه‌ها، تجهیزات اداری و شبکه‌های کوچک است. این مدل با ساختار ساده‌تر، هنگام قطع برق انرژی ذخیره‌شده باتری را در اختیار مصرف‌کننده قرار می‌دهد.',
      en: 'A line-interactive UPS is an economical backup power option for computers, office equipment and small networks. Its simpler design delivers stored battery energy to connected loads when mains power fails.',
      ar: 'يوفر نظام UPS Line Interactive خياراً اقتصادياً للطاقة الاحتياطية للحواسيب ومعدات المكاتب والشبكات الصغيرة. يقدم تصميمه الأبسط الطاقة المخزنة في البطارية للأحمال عند انقطاع الكهرباء.',
    },
    features: {
      fa: [
        'راهکار اقتصادی برای برق پشتیبان',
        'مناسب رایانه، تجهیزات اداری و دوربین مداربسته',
        'ظرفیت از ۱۲۰۰VA تا ۱۰۰۰۰VA',
        'نصب و راه‌اندازی آسان',
        'پشتیبانی قطعات و خدمات پس از فروش TBM',
      ],
      en: [
        'Economical solution for backup power',
        'Suitable for computers, office equipment and CCTV',
        'Capacities from 1,200VA up to 10,000VA',
        'Easy installation and commissioning',
        'Parts supply and TBM after-sales support',
      ],
      ar: [
        'حل اقتصادي للطاقة الاحتياطية',
        'مناسب للحواسيب ومعدات المكاتب وكاميرات المراقبة',
        'سعات من 1,200VA حتى 10,000VA',
        'تركيب وتشغيل سهل',
        'توفير القطع ودعم خدمات ما بعد البيع من TBM',
      ],
    },
    image: '/images/tbm/ups-tower.webp',
    href: '/products/special-ups',
  },
  honda: {
    title: { fa: 'موتور برق هوندا (HONDA)', en: 'HONDA generator', ar: 'مولد HONDA' },
    description: {
      fa: 'موتور برق‌های هوندا گزینه‌ای قابل اعتماد برای تأمین برق مستقل در مصارف خانگی، کارگاهی و اضطراری هستند. این ژنراتورها با راه‌اندازی آسان و مصرف بهینه سوخت، در ظرفیت‌های مختلف عرضه می‌شوند.',
      en: 'HONDA portable generators are a reliable choice for independent power in residential, workshop and emergency applications. They offer easy starting and efficient fuel use across a range of capacities.',
      ar: 'مولدات HONDA خيار موثوق لتوفير طاقة مستقلة للاستخدامات المنزلية والورشات والطوارئ. تتميز بسهولة التشغيل والاستهلاك الاقتصادي للوقود وتتوفر بسعات متعددة.',
    },
    features: {
      fa: [
        'برند شناخته‌شده HONDA با عملکرد پایدار',
        'مناسب مصارف خانگی، کارگاهی و اضطراری',
        'ظرفیت از ۱۰۰۰VA تا ۱۲۰۰۰VA',
        'راه‌اندازی آسان و مصرف بهینه سوخت',
        'تأمین قطعات و پشتیبانی خدمات پس از فروش TBM',
      ],
      en: [
        'Established HONDA brand with dependable performance',
        'Suitable for home, workshop and emergency use',
        'Capacities from 1,000VA up to 12,000VA',
        'Easy starting and efficient fuel consumption',
        'Parts supply and TBM after-sales support',
      ],
      ar: [
        'علامة HONDA المعروفة بأداء موثوق',
        'مناسب للاستخدام المنزلي والورشات والطوارئ',
        'سعات من 1,000VA حتى 12,000VA',
        'تشغيل سهل واستهلاك اقتصادي للوقود',
        'توفير القطع ودعم خدمات ما بعد البيع من TBM',
      ],
    },
    image: '/images/tbm/generator-diesel.webp',
    href: '/products/generator-avr',
  },
  senci: {
    title: { fa: 'موتور برق سنچی (SENCI)', en: 'SENCI generator', ar: 'مولد SENCI' },
    description: {
      fa: 'موتور برق‌های سنچی برای تأمین برق مستقل و اقتصادی در مصارف خانگی، کشاورزی و کارگاهی مناسب هستند. این ژنراتورها در ظرفیت‌های مختلف برای نیازهای روزمره و شرایط اضطراری عرضه می‌شوند.',
      en: 'SENCI generators provide economical independent power for residential, agricultural and workshop use. They are available in several capacities for everyday needs and emergency backup.',
      ar: 'توفر مولدات SENCI طاقة مستقلة واقتصادية للاستخدام المنزلي والزراعي والورشات. تتوفر بعدة سعات لتناسب الاحتياجات اليومية وحالات الطوارئ.',
    },
    features: {
      fa: [
        'گزینه‌ای اقتصادی برای برق مستقل',
        'مناسب مصارف خانگی، کشاورزی و کارگاهی',
        'ظرفیت از ۱۰۰۰VA تا ۱۲۰۰۰VA',
        'مناسب استفاده روزمره و شرایط اضطراری',
        'همراهی TBM در تأمین قطعات و پشتیبانی',
      ],
      en: [
        'Economical option for independent power',
        'Suitable for residential, agricultural and workshop use',
        'Capacities from 1,000VA up to 12,000VA',
        'Suited to everyday needs and emergency conditions',
        'TBM parts supply and support',
      ],
      ar: [
        'خيار اقتصادي للطاقة المستقلة',
        'مناسب للاستخدام المنزلي والزراعي والورشات',
        'سعات من 1,000VA حتى 12,000VA',
        'مناسب للاستخدام اليومي وظروف الطوارئ',
        'مرافقة TBM في توفير القطع والدعم',
      ],
    },
    image: '/images/tbm/generator-diesel.webp',
    href: '/products/generator-avr',
  },
  cummins: {
    title: { fa: 'دیزل ژنراتور استمفورد + کامینز', en: 'Stamford + Cummins genset', ar: 'مولد Stamford + Cummins' },
    description: {
      fa: 'دیزل ژنراتورهای صنعتی با موتور کامینز و آلترناتور استمفورد برای تأمین برق پیوسته و پشتیبان در پروژه‌های صنعتی طراحی شده‌اند. توان‌های ۱۲۰ تا 2500 کیلووات همراه با مدل موتور و آلترناتور انتخاب‌شده در جدول مشخصات آمده است.',
      en: 'Industrial diesel generator sets pairing Cummins engines with Stamford alternators are built for continuous and standby power in industrial projects. Outputs from 120kW up to 2500kW with the selected engine and alternator models are listed in the specifications table.',
      ar: 'صُممت مجموعات مولدات الديزل الصناعية بمحركات Cummins ومولدات Stamford للطاقة المستمرة والاحتياطية في المشاريع الصناعية. تتراوح القدرات من 120kW حتى 2500kW مع طرازات المحرك والمولد المحددة في جدول المواصفات.',
    },
    features: {
      fa: [
        'ترکیب موتور Cummins و آلترناتور Stamford',
        'توان از ۱۲۰kW تا ۲۵۰۰kW',
        'مناسب پروژه‌های صنعتی، درمانی و زیرساختی',
        'انتخاب مدل بر اساس توان و نوع بار',
        'پشتیبانی در نصب، راه‌اندازی و نگهداری',
      ],
      en: [
        'Cummins engine paired with a Stamford alternator',
        'Output from 120kW up to 2500kW',
        'Suitable for industrial, healthcare and infrastructure projects',
        'Model selection based on load and required output',
        'Support for installation, commissioning and maintenance',
      ],
      ar: [
        'محرك Cummins مع مولد Stamford',
        'قدرة من 120kW حتى 2500kW',
        'مناسب للمشاريع الصناعية والصحية والبنية التحتية',
        'اختيار الطراز حسب القدرة ونوع الحمل',
        'دعم في التركيب والتشغيل والصيانة',
      ],
    },
    image: '/images/tbm/diesel-generator.webp',
    href: '/products/generator-avr',
  },
  volvo: {
    title: { fa: 'دیزل ژنراتور استمفورد + ولوو', en: 'Stamford + Volvo genset', ar: 'مولد Stamford + Volvo' },
    description: {
      fa: 'دیزل ژنراتورهای صنعتی با موتور ولوو و آلترناتور استمفورد برای تأمین برق پایدار در پروژه‌های بزرگ و پشتیبان صنایع طراحی شده‌اند. توان‌های ۱۲۰ تا ۲۵۰۰ کیلووات با مدل‌های موتور و آلترناتور در جدول مشخصات ارائه شده است.',
      en: 'Industrial generator sets combining Volvo engines with Stamford alternators are designed for reliable power in large projects and industrial backup. Outputs from 120kW up to 2500kW with engine and alternator models are shown in the specifications table.',
      ar: 'صُممت مجموعات المولدات الصناعية بمحركات Volvo ومولدات Stamford لتوفير طاقة موثوقة في المشاريع الكبيرة والطاقة الاحتياطية الصناعية. تظهر القدرات من 120kW حتى 2500kW وطرازات المحرك والمولد في جدول المواصفات.',
    },
    features: {
      fa: [
        'ترکیب موتور Volvo و آلترناتور Stamford',
        'توان از ۱۲۰kW تا ۲۵۰۰kW',
        'مناسب پروژه‌های بزرگ و برق پشتیبان صنایع',
        'انتخاب مدل بر اساس توان و شرایط پروژه',
        'همراهی در نصب، راه‌اندازی و نگهداری',
      ],
      en: [
        'Volvo engine paired with a Stamford alternator',
        'Output from 120kW up to 2500kW',
        'Suitable for large projects and industrial backup power',
        'Model selection based on output and project conditions',
        'Support for installation, commissioning and maintenance',
      ],
      ar: [
        'محرك Volvo مع مولد Stamford',
        'قدرة من 120kW حتى 2500kW',
        'مناسب للمشاريع الكبيرة والطاقة الاحتياطية الصناعية',
        'اختيار الطراز حسب القدرة وظروف المشروع',
        'المرافقة في التركيب والتشغيل والصيانة',
      ],
    },
    image: '/images/tbm/diesel-generator.webp',
    href: '/products/generator-avr',
  },
  generator: {
    title: { fa: 'موتور برق و ژنراتور', en: 'Generators', ar: 'المولدات الكهربائية' },
    description: {
      fa: 'موتور برق‌ها و ژنراتورهای TBM برق مستقل و پشتیبان را برای مصارف خانگی، کارگاهی و صنعتی تأمین می‌کنند. انتخاب ظرفیت مناسب بر اساس توان مصرفی، نوع بار و شرایط محل استفاده انجام می‌شود.',
      en: 'TBM generators provide independent and backup power for residential, workshop and industrial needs. The right capacity is selected based on connected load, load type and site conditions.',
      ar: 'توفر مولدات TBM طاقة مستقلة واحتياطية للاحتياجات المنزلية والورشات والصناعية. يتم اختيار السعة المناسبة حسب القدرة المتصلة ونوع الحمل وظروف الموقع.',
    },
    features: {
      fa: [
        'تأمین برق مستقل و پشتیبان',
        'مدل‌های قابل حمل و صنعتی',
        'انتخاب ظرفیت بر اساس توان مصرفی و نوع بار',
        'تأمین قطعات و پشتیبانی فنی',
      ],
      en: [
        'Independent and backup power supply',
        'Portable and industrial models',
        'Capacity selection based on load and application',
        'Parts supply and technical support',
      ],
      ar: [
        'توفير طاقة مستقلة واحتياطية',
        'طرازات محمولة وصناعية',
        'اختيار السعة حسب الحمل والتطبيق',
        'توفير القطع والدعم الفني',
      ],
    },
    image: '/images/tbm/generator-diesel.webp',
    href: '/products/generator-avr',
  },
  'diesel-project': {
    title: { fa: 'دیزل ژنراتور پروژه‌محور', en: 'Project-based diesel genset', ar: 'مولد ديزل حسب المشروع' },
    description: {
      fa: 'دیزل ژنراتورهای پروژه‌محور بر اساس توان موردنیاز، نوع بار و شرایط محل نصب انتخاب و تأمین می‌شوند. از مشاوره و طراحی تا تأمین، نصب، راه‌اندازی و نگهداری، تیم TBM در کنار پروژه شماست.',
      en: 'Project-based diesel generator sets are selected and supplied according to required output, load type and installation conditions. From consultation and design to supply, installation, commissioning and maintenance, the TBM team stands with your project.',
      ar: 'يتم اختيار وتوريد مولدات الديزل حسب المشروع وفق القدرة المطلوبة ونوع الحمل وظروف التركيب. من الاستشارة والتصميم إلى التوريد والتركيب والتشغيل والصيانة، يقف فريق TBM إلى جانب مشروعكم.',
    },
    features: {
      fa: [
        'انتخاب ژنراتور متناسب با توان، نوع بار و شرایط پروژه',
        'تأمین و نصب تجهیزات و قطعات اصلی',
        'راه‌اندازی، تست و آموزش بهره‌برداری',
        'امکان قراردادهای سرویس و نگهداری دوره‌ای',
        'پشتیبانی فنی در طول بهره‌برداری',
      ],
      en: [
        'Genset selection based on output, load type and project conditions',
        'Supply and installation of equipment and original parts',
        'Commissioning, testing and operator training',
        'Routine service and maintenance contracts',
        'Technical support throughout operation',
      ],
      ar: [
        'اختيار المولد حسب القدرة ونوع الحمل وظروف المشروع',
        'توريد وتركيب المعدات والقطع الأصلية',
        'التشغيل والاختبار وتدريب المشغلين',
        'إمكانية عقود الخدمة والصيانة الدورية',
        'دعم فني طوال فترة التشغيل',
      ],
    },
    image: '/images/tbm/diesel-generator.webp',
    href: '/products/generator-avr',
  },
  'solar-system': {
    title: { fa: 'سیستم خورشیدی', en: 'Solar system', ar: 'النظام الشمسي' },
    description: {
      fa: 'سیستم‌های خورشیدی در سه کاربری متصل به شبکه (On Grid)، مستقل از شبکه (Off Grid) و پمپ خورشیدی برای پروژه‌های ۲۰ تا ۵۰۰ کیلووات طراحی و اجرا می‌شوند. نوع سیستم بر اساس دسترسی به شبکه و نیاز پروژه انتخاب می‌شود.',
      en: 'Solar systems are designed and delivered for On Grid, Off Grid and solar pumping applications from 20kW up to 500kW. The system type is selected based on grid access and project requirements.',
      ar: 'تُصمم الأنظمة الشمسية وتُنفذ لتطبيقات متصلة بالشبكة (On Grid) ومستقلة عنها (Off Grid) ومضخات شمسية بقدرات من 20kW حتى 500kW. يُختار نوع النظام حسب توفر الشبكة واحتياج المشروع.',
    },
    features: {
      fa: [
        'سه کاربری: On Grid، Off Grid و پمپ خورشیدی',
        'ظرفیت از ۲۰kW تا ۵۰۰kW',
        'انتخاب اینورتر و مبدل متناسب با پروژه',
        'مناسب مصارف کشاورزی، صنعتی و تأسیساتی',
        'مشاوره، طراحی و همراهی در اجرا',
      ],
      en: [
        'Three applications: On Grid, Off Grid and solar pumping',
        'Capacities from 20kW up to 500kW',
        'Inverter and converter selection matched to the project',
        'Suitable for agricultural, industrial and facility loads',
        'Consultation, design and execution support',
      ],
      ar: [
        'ثلاثة تطبيقات: On Grid وOff Grid والمضخات الشمسية',
        'قدرات من 20kW حتى 500kW',
        'اختيار العاكس والمحول المناسبين للمشروع',
        'مناسب للأحمال الزراعية والصناعية والمنشآت',
        'الاستشارة والتصميم والمرافقة في التنفيذ',
      ],
    },
    image: '/images/tbm/solar-farm.webp',
    href: '/products',
  },
  'solar-panel': {
    title: { fa: 'پنل خورشیدی', en: 'Solar panels', ar: 'الألواح الشمسية' },
    description: {
      fa: 'پنل‌های خورشیدی از برندهای LONGi (مدل‌های Hi-MO 7 و Hi-MO X6) و Trina Solar (مدل‌های Vertex N و Vertex S+) برای پروژه‌های خورشیدی تأمین می‌شوند. انتخاب پنل بر اساس توان موردنیاز و شرایط پروژه انجام می‌شود.',
      en: 'Solar panels from LONGi (Hi-MO 7 and Hi-MO X6) and Trina Solar (Vertex N and Vertex S+) are supplied for solar projects. Panel selection is based on required output and project conditions.',
      ar: 'تُورَّد الألواح الشمسية من LONGi (طرازات Hi-MO 7 وHi-MO X6) وTrina Solar (طرازات Vertex N وVertex S+) لمشاريع الطاقة الشمسية. يتم اختيار اللوح حسب القدرة المطلوبة وظروف المشروع.',
    },
    features: {
      fa: [
        'برندهای LONGi و Trina Solar',
        'مدل‌های Hi-MO 7، Hi-MO X6، Vertex N و Vertex S+',
        'تأمین متناسب با ظرفیت پروژه خورشیدی',
        'همراهی در انتخاب و تأمین تجهیزات',
      ],
      en: [
        'LONGi and Trina Solar brands',
        'Hi-MO 7, Hi-MO X6, Vertex N and Vertex S+ models',
        'Supply matched to the solar project capacity',
        'Support in equipment selection and supply',
      ],
      ar: [
        'علامتا LONGi وTrina Solar',
        'طرازات Hi-MO 7 وHi-MO X6 وVertex N وVertex S+',
        'توريد يتناسب مع سعة المشروع الشمسي',
        'المرافقة في اختيار المعدات وتوريدها',
      ],
    },
    image: '/images/tbm/solar-panels.webp',
    href: '/products',
  },
  panel: {
    title: { fa: 'تابلو برق صنعتی', en: 'Industrial electrical panels', ar: 'اللوحات الكهربائية الصناعية' },
    description: {
      fa: 'تابلوهای برق صنعتی TBM برای کنترل، توزیع و اتوماسیون تأسیسات طراحی و ساخته می‌شوند. تابلوهای PLC، ATS، بانک خازنی و سامانه‌های کنترل و توزیع برق متناسب با نیاز هر پروژه تأمین می‌شوند.',
      en: 'TBM industrial panels are designed and built for facility control, distribution and automation. PLC, ATS, capacitor bank and power control and distribution panels are supplied to project requirements.',
      ar: 'تُصمم وتُصنع لوحات TBM الصناعية للتحكم والتوزيع والأتمتة في المنشآت. تُورَّد لوحات PLC وATS وبنوك المكثفات وأنظمة التحكم والتوزيع الكهربائية حسب متطلبات كل مشروع.',
    },
    features: {
      fa: [
        'تابلوهای PLC، ATS، بانک خازنی و کنترل',
        'طراحی متناسب با نیاز و شرایط پروژه',
        'مناسب کارخانه‌ها، ساختمان‌ها و تأسیسات صنعتی',
        'همراهی در تأمین، نصب و راه‌اندازی',
      ],
      en: [
        'PLC, ATS, capacitor bank and control panels',
        'Designed around project requirements and conditions',
        'Suitable for factories, buildings and industrial facilities',
        'Support for supply, installation and commissioning',
      ],
      ar: [
        'لوحات PLC وATS وبنوك المكثفات والتحكم',
        'تصميم حسب احتياجات المشروع وظروفه',
        'مناسب للمصانع والمباني والمنشآت الصناعية',
        'المرافقة في التوريد والتركيب والتشغيل',
      ],
    },
    image: '/images/tbm/panel-room.webp',
    href: '/products/industrial-panels',
  },
  general: {
    title: { fa: 'محصولات گروه صنعتی TBM', en: 'TBM Industrial Group products', ar: 'منتجات مجموعة TBM الصناعية' },
    description: {
      fa: 'محصولات گروه صنعتی TBM با تمرکز بر کیفیت، پایداری و نیاز واقعی مشتری طراحی و تأمین می‌شوند. برای انتخاب دقیق، مشخصات فنی و شرایط محل استفاده را با کارشناسان ما بررسی کنید.',
      en: 'TBM Industrial Group products are designed and supplied with a focus on quality, reliability and real customer requirements. Review technical specifications and site conditions with our specialists to choose accurately.',
      ar: 'تُصمم منتجات مجموعة TBM الصناعية وتُورَّد مع التركيز على الجودة والموثوقية واحتياجات العملاء الفعلية. لاختيار دقيق، راجعوا المواصفات الفنية وظروف الموقع مع متخصصينا.',
    },
    features: {
      fa: [
        'مشاوره فنی برای انتخاب محصول متناسب با نیاز',
        'گارانتی رسمی محصولات، بسته به مدل',
        'نصب، راه‌اندازی و آموزش بهره‌برداری',
        'تأمین قطعات تخصصی و خدمات پس از فروش',
        'پشتیبانی کارشناسان TBM در چرخه بهره‌برداری',
      ],
      en: [
        'Technical advice for selecting the right product',
        'Official product warranty depending on the model',
        'Installation, commissioning and operator training',
        'Specialized parts supply and after-sales service',
        'TBM specialist support throughout operation',
      ],
      ar: [
        'استشارة فنية لاختيار المنتج المناسب',
        'ضمان رسمي للمنتجات حسب الطراز',
        'التركيب والتشغيل وتدريب المستخدم',
        'توفير القطع المتخصصة وخدمات ما بعد البيع',
        'دعم متخصصي TBM طوال فترة التشغيل',
      ],
    },
    image: '/images/tbm/power-electronics.webp',
    href: '/products',
  },
} satisfies Record<ProductKey, ProductKnowledgeEntry>

const normalize = (value: string) => value.toLowerCase().replace(/\u200c/g, ' ').trim()

export function resolveProductKey(title: string, groupIcon?: string, groupTitle?: string): ProductKey {
  const t = normalize(title)
  const g = normalize(groupTitle || '')

  if (/honda|هوندا/.test(t)) return 'honda'
  if (/senci|سنچی|سنسی|سِنچی/.test(t)) return 'senci'
  if (/cummins|کامینز|کومینز/.test(t)) return 'cummins'
  if (/volvo|ولوو/.test(t)) return 'volvo'

  if (groupIcon === 'ups' || /\bups\b|یو\s*پی\s*اس|يو\s*بي\s*اس/.test(t)) {
    if (/line|interactive|لاین|تفاعل/.test(t)) return 'ups-line'
    return 'ups-online'
  }

  if (/خورشیدی|شمسي|شمسية|solar/.test(t) || groupIcon === 'solar') {
    if (/پمپ|pump|مضخ/.test(t)) return 'solar-system'
    if (/پنل|panel|لوح|برند|brand/.test(t)) return 'solar-panel'
    return 'solar-system'
  }

  if (groupIcon === 'project') return 'diesel-project'
  if (groupIcon === 'generator') return 'generator'
  if (groupIcon === 'stabilizer') {
    if (/سه|three|3|ثلاث/.test(t)) return 'stabilizer-three'
    return 'stabilizer-single'
  }
  if (groupIcon === 'panel') return 'panel'

  if (/استابلایزر|stabilizer|مثبت/.test(t) || /استابلایزر/.test(g)) return 'stabilizer'
  if (/ژنراتور|generator|مولد/.test(t)) return 'diesel-project'
  return 'general'
}

export function buildProductDialogData(args: {
  id?: string
  locale: Locale
  title: string
  groupTitle?: string
  groupIcon?: string
  groupImage?: string
  description?: string
  capacities?: string[]
  series?: ProductDialogSeries[]
  table?: { headers: string[]; rows: string[][] }
}): ProductDialogData {
  const locale = args.locale ?? 'fa'
  const key = resolveProductKey(args.title, args.groupIcon, args.groupTitle)
  const knowledge: ProductKnowledgeEntry = productKnowledge[key] ?? productKnowledge.general
  const cleanSeries = (args.series ?? [])
    .map((series) => ({ title: series.title, items: series.items.filter(Boolean) }))
    .filter((series) => series.items.length > 0)
  const cleanCapacities = (args.capacities ?? []).filter(Boolean)
  const cleanTable =
    args.table && args.table.headers.length > 0 && args.table.rows.length > 0 ? args.table : undefined
  const fallbackDescription = args.description?.trim()
  const description =
    key === 'general' && fallbackDescription
      ? `${fallbackDescription} ${knowledge.description[locale]}`
      : knowledge.description[locale]

  return {
    id: args.id || `${key}-${args.title}`,
    title: args.title,
    groupTitle: args.groupTitle?.trim() || knowledge.title[locale],
    eyebrow: knowledge.title[locale],
    description,
    image: knowledge.image || args.groupImage || productKnowledge.general.image,
    features: knowledge.features[locale],
    href: knowledge.href,
    ...(cleanCapacities.length ? { capacities: cleanCapacities } : {}),
    ...(cleanSeries.length ? { series: cleanSeries } : {}),
    ...(cleanTable ? { table: cleanTable } : {}),
  }
}
