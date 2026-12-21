import { getSupportPhones } from '@/data/support'
import type { AdvisorIntent, AdvisorLocale, AdvisorProfile } from './types'

type ConversationMessage = { role: 'user' | 'assistant'; content: string }

type FallbackCopy = {
  notice: string
  supportTitle: string
  callbackHint: string
  labels: {
    tehran: string
    sales: string
    afterSales: string
    emergency: string
  }
  greeting: string
  defaultQuestion: string
  thanks: string
  confirm: string
  price: string
  priceQuestion: string
  stock: string
  afterSales: string
  afterSalesQuestion: string
  human: string
  industrial: string
  industrialQuestion: string
  powerProblem: string
  powerQuestion: string
  categories: Record<
    'stabilizer' | 'ups' | 'generator' | 'solar' | 'panel' | 'avr' | 'protector',
    { text: string; question: string; href: string }
  >
  continuation: string
  productLinkLabel: string
}

const copy: Record<AdvisorLocale, FallbackCopy> = {
  fa: {
    notice: 'راهنمای سریع TBM — پاسخ‌گویی هوشمند در حال حاضر موقتاً در دسترس نیست، اما مسیر تماس و راهنمایی اولیه را برایتان می‌نویسم:',
    supportTitle: 'راه‌های تماس مستقیم با کارشناسان TBM:',
    callbackHint: 'می‌توانید از دکمه «ثبت درخواست تماس با کارشناس» در پایین همین پنجره هم استفاده کنید.',
    labels: {
      tehran: 'دفتر تهران',
      sales: 'فروش و مشاوره خرید',
      afterSales: 'خدمات پس از فروش',
      emergency: 'پشتیبانی اضطراری',
    },
    greeting:
      'سلام! به گروه صنعتی TBM خوش آمدید. ما از سال ۱۳۸۶ در طراحی و تولید استابلایزر، UPS، تابلو برق صنعتی، دیزل ژنراتور و راهکارهای خورشیدی فعال هستیم.',
    defaultQuestion:
      'لطفاً بفرمایید به کدام محصول یا خدمات نیاز دارید؛ مثلاً انتخاب استابلایزر یا UPS، استعلام قیمت، مشاوره پروژه صنعتی یا خدمات پس از فروش؟',
    thanks: 'خواهش می‌کنم. اگر سؤال دیگری داشتید در خدمتم.',
    confirm:
      'ممنون از تأیید شما. برای اعلام قیمت، موجودی و هماهنگی نهایی، لطفاً با واحد فروش تماس بگیرید یا درخواست تماس ثبت کنید.',
    price:
      'قیمت و موجودی محصولات بر اساس مدل، ظرفیت و زمان سفارش تغییر می‌کند و توسط واحد فروش TBM به‌صورت به‌روز اعلام می‌شود.',
    priceQuestion:
      'برای استعلام قیمت، لطفاً نام محصول، مدل یا ظرفیت و تعداد موردنیاز را بفرمایید؛ یا مستقیم با واحد فروش تماس بگیرید.',
    stock:
      'موجودی و زمان تحویل باید توسط کارشناسان فروش TBM تأیید شود؛ برای استعلام دقیق، نام محصول و تعداد موردنیاز را آماده داشته باشید.',
    afterSales:
      'برای گارانتی، تعمیرات، سرویس دوره‌ای و تأمین قطعات، کارشناسان خدمات پس از فروش TBM در کنار شما هستند.',
    afterSalesQuestion:
      'لطفاً مدل دستگاه، شماره سریال (در صورت وجود) و شرح مشکل را بفرمایید تا بررسی سریع‌تر انجام شود. قوانین گارانتی را می‌توانید در این صفحه ببینید: /fa/warranty',
    human:
      'برای ارتباط مستقیم با کارشناسان TBM، از شماره‌های زیر تماس بگیرید یا از دکمه «ثبت درخواست تماس با کارشناس» در پایین همین پنجره استفاده کنید.',
    industrial:
      'گروه صنعتی TBM برای پروژه‌های صنعتی از طراحی و مهندسی تا تأمین تجهیزات، نصب، راه‌اندازی و پشتیبانی همراه شماست.',
    industrialQuestion:
      'لطفاً نوع پروژه، نوع و توان بارهای اصلی، شهر محل اجرا و زمان‌بندی موردنظر را بفرمایید تا کارشناسان ما بررسی کنند.',
    powerProblem:
      'اگر ولتاژ برق محل پایین یا بالا می‌رود، استابلایزر ولتاژ را تثبیت می‌کند؛ اگر مشکل قطعی برق است، UPS برق پشتیبان فراهم می‌کند؛ و محافظ برق فقط در برابر ولتاژ خطرناک مدار را قطع می‌کند.',
    powerQuestion:
      'لطفاً بفرمایید مشکل اصلی کدام است: ولتاژ پایین، ولتاژ بالا، قطعی‌های مکرر یا نیاز به برق پشتیبان؟ و برق محل تک‌فاز است یا سه‌فاز؟',
    categories: {
      stabilizer: {
        text: 'استابلایزر ولتاژ، نوسان برق ورودی را تثبیت می‌کند و در مدل‌های رله‌ای، سرووموتوری، استاتیک و هایبرید برای مصارف تک‌فاز و سه‌فاز ارائه می‌شود.',
        question:
          'برای انتخاب ظرفیت استابلایزر، لطفاً بفرمایید برق محل تک‌فاز است یا سه‌فاز، چه دستگاه‌هایی دارید و ولتاژ برق حدوداً چقدر پایین یا بالا می‌رود؟',
        href: '/products/hybrid-stabilizer',
      },
      ups: {
        text: 'UPS برق پشتیبان بدون وقفه برای تجهیزات حساس فراهم می‌کند؛ مدل‌های آنلاین و لاین‌اینتراکتیو در ظرفیت‌های مختلف برای مصارف خانگی، اداری و صنعتی ارائه می‌شود.',
        question:
          'برای انتخاب ظرفیت UPS، لطفاً بفرمایید برق محل تک‌فاز است یا سه‌فاز، چه دستگاه‌هایی باید روشن بمانند و چند دقیقه یا ساعت پشتیبانی لازم دارید؟',
        href: '/products/ups',
      },
      generator: {
        text: 'گروه صنعتی TBM موتور برق، دیزل ژنراتور و قطعات تخصصی از جمله رگولاتور AVR را تأمین و نصب می‌کند.',
        question:
          'برای پیشنهاد موتور برق یا دیزل ژنراتور، لطفاً بفرمایید چه بارهایی باید در زمان قطعی روشن بمانند و توان تقریبی آن‌ها چقدر است؟',
        href: '/products/generator-avr',
      },
      solar: {
        text: 'راهکارهای خورشیدی TBM شامل طراحی، تأمین و نصب سیستم‌های متصل به شبکه و مستقل از شبکه است.',
        question:
          'برای راهکار خورشیدی، لطفاً بفرمایید متصل به شبکه است یا مستقل، مصرف ماهانه حدوداً چقدر است و چه فضایی برای نصب در اختیار دارید؟',
        href: '/products',
      },
      panel: {
        text: 'تابلوهای برق صنعتی شامل تابلوهای کنترل PLC، ATS، بانک خازنی و توزیع برق برای پروژه‌های صنعتی طراحی و ساخته می‌شوند.',
        question:
          'برای تابلو برق صنعتی، لطفاً نوع پروژه، تعداد و توان مصرف‌کننده‌ها و نیازهای کنترلی (PLC، ATS یا بانک خازنی) را بفرمایید؟',
        href: '/products/industrial-panels',
      },
      avr: {
        text: 'رگولاتورهای ولتاژ AVR برای کنترل و تثبیت ولتاژ خروجی ژنراتور استفاده می‌شوند.',
        question:
          'برای انتخاب رگولاتور AVR مناسب، لطفاً مدل و توان ژنراتور را بفرمایید.',
        href: '/products/generator-avr',
      },
      protector: {
        text: 'محافظ برق در برابر ولتاژ غیرمجاز، برق را قطع می‌کند اما ولتاژ را تثبیت نمی‌کند؛ اگر نوسان ولتاژ مداوم دارید، استابلایزر گزینه مناسب‌تری است.',
        question:
          'لطفاً بفرمایید مشکل اصلی نوسان ولتاژ است یا قطعی برق، و چه دستگاه‌هایی باید محافظت شوند؟',
        href: '/products',
      },
    },
    continuation:
      'ادامه پاسخ هوشمند در دسترس نبود. برای دریافت راهنمایی کامل و استعلام قیمت، لطفاً با کارشناسان TBM تماس بگیرید:',
    productLinkLabel: 'جزئیات بیشتر:',
  },
  en: {
    notice: 'TBM Quick Guide — the AI assistant is temporarily unavailable, but here is guidance and the right contact line:',
    supportTitle: 'Direct TBM support lines:',
    callbackHint: 'You can also use the “Request a callback from a specialist” button at the bottom of this window.',
    labels: {
      tehran: 'Tehran office',
      sales: 'Sales & product advice',
      afterSales: 'After-sales service',
      emergency: 'Emergency support',
    },
    greeting:
      'Welcome to TBM Industrial Group. Since 2007 we have designed and supplied voltage stabilizers, UPS systems, industrial panels, diesel generators and solar solutions.',
    defaultQuestion:
      'How can we help today? For example: choosing a stabilizer or UPS, requesting a price, industrial project consulting, or after-sales service.',
    thanks: 'You are welcome. Let me know if you have another question.',
    confirm:
      'Thank you for confirming. For pricing, availability and final coordination, please call the sales team or request a callback.',
    price:
      'Prices and availability depend on the model, capacity and order timing. The TBM sales team provides the current quotation.',
    priceQuestion:
      'Please share the product name, model or capacity and quantity, or call the sales line directly.',
    stock:
      'Stock and delivery time must be confirmed by TBM sales specialists. Please have the product name and quantity ready.',
    afterSales:
      'TBM after-sales specialists support you with warranty, repairs, periodic service and spare parts.',
    afterSalesQuestion:
      'Please share the device model, serial number (if available) and a clear description of the issue. You can also review the warranty terms here: /en/warranty',
    human:
      'To speak directly with a TBM specialist, call one of the numbers below or use the callback request button at the bottom of this window.',
    industrial:
      'TBM Industrial Group supports industrial projects from design and engineering through supply, installation, commissioning and maintenance.',
    industrialQuestion:
      'Please share the project type, main loads and their capacity, the project city and your preferred timeline.',
    powerProblem:
      'A stabilizer regulates low or high incoming voltage, a UPS provides backup power during outages, and a protector only disconnects the circuit at dangerous voltage levels.',
    powerQuestion:
      'What is the main issue: low voltage, high voltage, repeated outages or the need for backup power? And is the supply single-phase or three-phase?',
    categories: {
      stabilizer: {
        text: 'Voltage stabilizers keep incoming voltage stable. Relay, servo-motor, static and hybrid models are available in single-phase and three-phase versions.',
        question:
          'To select the right stabilizer, please tell us whether the supply is single- or three-phase, what equipment you have and how low or high the voltage goes.',
        href: '/products/hybrid-stabilizer',
      },
      ups: {
        text: 'UPS systems provide uninterrupted backup power for sensitive equipment. Online and line-interactive models are available in a range of capacities for home, office and industrial use.',
        question:
          'To select the right UPS, please tell us whether the supply is single- or three-phase, which equipment must stay on, and how many minutes or hours of backup you need.',
        href: '/products/ups',
      },
      generator: {
        text: 'TBM supplies and installs portable generators, diesel generator sets and specialized parts including AVR voltage regulators.',
        question:
          'For a generator recommendation, please tell us which loads must run during an outage and their approximate capacity.',
        href: '/products/generator-avr',
      },
      solar: {
        text: 'TBM solar solutions cover design, supply and installation of on-grid and off-grid systems.',
        question:
          'For a solar solution, please tell us whether it is on-grid or off-grid, your approximate monthly consumption and the available installation space.',
        href: '/products',
      },
      panel: {
        text: 'Industrial electrical panels include PLC control panels, ATS, capacitor banks and power distribution panels built for industrial projects.',
        question:
          'For an industrial panel, please share the project type, number and capacity of loads, and control requirements (PLC, ATS or capacitor bank).',
        href: '/products/industrial-panels',
      },
      avr: {
        text: 'AVR voltage regulators control and stabilize the output voltage of generators.',
        question: 'To choose the right AVR, please share the generator model and capacity.',
        href: '/products/generator-avr',
      },
      protector: {
        text: 'A surge protector disconnects power at dangerous voltage levels but does not regulate voltage; a stabilizer is the right choice for continuous voltage fluctuation.',
        question:
          'Is the main issue voltage fluctuation or power outages, and which devices need protection?',
        href: '/products',
      },
    },
    continuation:
      'The rest of the AI response is unavailable. For full guidance and a quotation, please call TBM support:',
    productLinkLabel: 'Product details:',
  },
  ar: {
    notice: 'الدليل السريع من TBM — المساعد الذكي غير متاح مؤقتاً، وهذه إرشادات أولية وأرقام التواصل المناسبة:',
    supportTitle: 'خطوط التواصل المباشر مع TBM:',
    callbackHint: 'يمكنكم أيضاً استخدام زر «طلب اتصال من مختص» أسفل هذه النافذة.',
    labels: {
      tehran: 'مكتب طهران',
      sales: 'المبيعات والاستشارة',
      afterSales: 'خدمات ما بعد البيع',
      emergency: 'الدعم الطارئ',
    },
    greeting:
      'مرحباً بكم في مجموعة TBM الصناعية. نعمل منذ عام 2007 في تصميم وتوريد مثبتات الجهد وأنظمة UPS واللوحات الصناعية ومولدات الديزل وحلول الطاقة الشمسية.',
    defaultQuestion:
      'كيف يمكننا مساعدتكم؟ مثلاً: اختيار مثبت جهد أو UPS، طلب عرض سعر، استشارة مشروع صناعي، أو خدمات ما بعد البيع.',
    thanks: 'العفو. إذا كان لديكم سؤال آخر فنحن في الخدمة.',
    confirm:
      'شكراً لتأكيدكم. لمعرفة السعر والتوفر والتنسيق النهائي، يرجى الاتصال بقسم المبيعات أو تسجيل طلب اتصال.',
    price:
      'يعتمد السعر والتوفر على الطراز والسعة ووقت الطلب، ويقدم قسم المبيعات في TBM العرض المحدث.',
    priceQuestion:
      'يرجى ذكر اسم المنتج والطراز أو السعة والكمية المطلوبة، أو الاتصال بخط المبيعات مباشرة.',
    stock:
      'يجب تأكيد المخزون وموعد التسليم من قبل مختصي المبيعات في TBM؛ يرجى تجهيز اسم المنتج والكمية.',
    afterSales:
      'مختصو خدمات ما بعد البيع في TBM يقدمون الدعم في الضمان والإصلاح والصيانة الدورية وتوفير قطع الغيار.',
    afterSalesQuestion:
      'يرجى ذكر طراز الجهاز والرقم التسلسلي (إن وجد) ووصف المشكلة بوضوح. يمكنكم أيضاً مراجعة شروط الضمان هنا: /ar/warranty',
    human:
      'للتواصل المباشر مع مختصي TBM، اتصلوا بأحد الأرقام التالية أو استخدموا زر طلب الاتصال أسفل هذه النافذة.',
    industrial:
      'ترافق مجموعة TBM الصناعية المشاريع الصناعية من التصميم والهندسة إلى التوريد والتركيب والتشغيل والصيانة.',
    industrialQuestion:
      'يرجى ذكر نوع المشروع والأحمال الرئيسية وقدرتها ومدينة التنفيذ والجدول الزمني المطلوب.',
    powerProblem:
      'مثبت الجهد ينظم الجهد المنخفض أو المرتفع، وUPS يوفر طاقة احتياطية أثناء الانقطاع، أما الواقي فيقطع الدائرة فقط عند مستوى جهد خطير.',
    powerQuestion:
      'ما هي المشكلة الأساسية: جهد منخفض، جهد مرتفع، انقطاعات متكررة أم الحاجة إلى طاقة احتياطية؟ وهل التغذية أحادية أم ثلاثية الطور؟',
    categories: {
      stabilizer: {
        text: 'مثبت الجهد يحافظ على ثبات جهد التغذية، ويتوفر بأنواع الريليه والسيرفو والستاتيك والهجين أحادي وثلاثي الطور.',
        question:
          'لاختيار السعة المناسبة، يرجى ذكر ما إذا كانت التغذية أحادية أم ثلاثية الطور، والأجهزة المستخدمة، ومدى انخفاض أو ارتفاع الجهد.',
        href: '/products/hybrid-stabilizer',
      },
      ups: {
        text: 'يوفر نظام UPS طاقة احتياطية غير منقطعة للأجهزة الحساسة، وتتوفر طرازات Online وLine-Interactive بسعات مختلفة للاستخدام المنزلي والمكتبي والصناعي.',
        question:
          'لاختيار سعة UPS، يرجى ذكر ما إذا كانت التغذية أحادية أم ثلاثية الطور، والأجهزة التي يجب أن تبقى قيد التشغيل، ومدة الدعم المطلوبة بالدقائق أو الساعات.',
        href: '/products/ups',
      },
      generator: {
        text: 'توفر مجموعة TBM المولدات المحمولة ومولدات الديزل والقطع المتخصصة بما فيها منظمات الجهد AVR.',
        question:
          'لاقتراح المولد المناسب، يرجى ذكر الأحمال التي يجب تشغيلها أثناء الانقطاع وقدرتها التقريبية.',
        href: '/products/generator-avr',
      },
      solar: {
        text: 'تشمل حلول الطاقة الشمسية من TBM التصميم والتوريد والتركيب للأنظمة المتصلة بالشبكة والمستقلة عنها.',
        question:
          'للحلول الشمسية، يرجى ذكر ما إذا كان النظام متصلاً بالشبكة أم مستقلاً، والاستهلاك الشهري التقريبي، والمساحة المتاحة للتركيب.',
        href: '/products',
      },
      panel: {
        text: 'تشمل اللوحات الكهربائية الصناعية لوحات تحكم PLC وATS وبنوك المكثفات ولوحات التوزيع للمشاريع الصناعية.',
        question:
          'للحصول على لوحة صناعية، يرجى ذكر نوع المشروع وعدد الأحمال وقدرتها ومتطلبات التحكم (PLC أو ATS أو بنك مكثفات).',
        href: '/products/industrial-panels',
      },
      avr: {
        text: 'تُستخدم منظمات الجهد AVR للتحكم في جهد خرج المولد وتثبيته.',
        question: 'لاختيار منظم AVR المناسب، يرجى ذكر طراز المولد وقدرته.',
        href: '/products/generator-avr',
      },
      protector: {
        text: 'واقي الجهد يقطع الكهرباء عند مستوى جهد خطير لكنه لا يثبت الجهد؛ إذا كان هناك تذبذب مستمر فمثبت الجهد هو الخيار الأنسب.',
        question:
          'هل المشكلة الأساسية تذبذب الجهد أم انقطاع الكهرباء، وما الأجهزة التي تحتاج إلى حماية؟',
        href: '/products',
      },
    },
    continuation:
      'تعذر استكمال الرد الذكي. للحصول على إرشاد كامل وعرض سعر، يرجى الاتصال بدعم TBM:',
    productLinkLabel: 'تفاصيل المنتج:',
  },
}

const normalize = (value: string) =>
  value
    .toLocaleLowerCase()
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const matches = (text: string, pattern: RegExp) => pattern.test(text)

function supportLines(
  locale: AdvisorLocale,
  include: Array<'tehran' | 'sales' | 'afterSales' | 'emergency'>,
) {
  const c = copy[locale]
  const phones = getSupportPhones(locale)
  const values: Record<(typeof include)[number], string> = {
    tehran: phones.tehran,
    sales: phones.salesPrimary,
    afterSales: phones.afterSales,
    emergency: phones.emergency,
  }
  return [
    c.supportTitle,
    ...include.map((key) => `• ${c.labels[key]}: ${values[key]}`),
  ].join('\n')
}

/**
 * Deterministic, localized quick-guide reply used when the Anthropic-compatible
 * provider is not configured, unreachable, rate-limited or returns an error.
 * It never invents prices, stock or model names; it routes visitors to verified
 * product pages and the real TBM support phone lines.
 */
export function buildFallbackReply(input: {
  locale: AdvisorLocale
  intent: AdvisorIntent
  messages: ConversationMessage[]
  profile?: AdvisorProfile | null
  continuation?: boolean
}): string {
  const { locale, intent, messages, profile } = input
  const c = copy[locale] ?? copy.fa

  if (input.continuation) {
    return `${c.continuation}\n${supportLines(locale, ['tehran', 'sales', 'afterSales'])}`
  }

  const userMessages = messages.filter((message) => message.role === 'user').map((message) => message.content)
  const lastUser = userMessages[userMessages.length - 1] || ''
  const allUserText = normalize(userMessages.join(' '))
  const lastNormalized = normalize(lastUser)
  const hasPriorAssistant = messages.some((message) => message.role === 'assistant' && message.content.trim())
  const previousAssistantCount = messages.filter(
    (message) => message.role === 'assistant' && message.content.trim(),
  ).length

  const lines: string[] = []
  if (!hasPriorAssistant && userMessages.length <= 1) {
    lines.push(c.notice, '')
  }

  const isThanks = matches(lastNormalized, /^(ممنون|متشکر|متشکرم|سپاس|مرسی|thanks|thank you|thank u|شكرا|شكراً|العفو)\b/) ||
    matches(allUserText, /(ممنونم|متشکرم|سپاسگزارم)/)
  const isConfirm = /^(بله|اره|آره|درسته|درست است|باشه|yes|yeah|ok|okay|correct|نعم|اجل|طيب|حسنا)$/.test(
    lastNormalized,
  )

  const wantsInvoice = matches(allUserText, /(پیش[\s-]?فاکتور|پیشفاکتور|proforma|invoice|فاتورة|فاتوره)/)
  const wantsPrice = matches(allUserText, /(قیمت|استعلام|هزینه|how much|what price|\bprice\b|\bquote\b|quotation|\bcost\b|سعر|السعر|بكم|كم سعر|عرض سعر)/)
  const wantsStock = matches(allUserText, /(موجودی|موجود|زمان تحویل|تحویل|ارسال|\bstock\b|availability|delivery|shipping|مخزون|التسليم|الشحن)/)
  const wantsEmergency = matches(allUserText, /(اضطرار|فوری|قطعی کامل|\bsos\b|emergency|urgent|طارئ|عاجل)/)
  const wantsHuman = matches(allUserText, /(کارشناس|اپراتور|انسان|پشتیبانی|تماس|\bsupport\b|\bhuman\b|\bexpert\b|\bagent\b|\bcall\b|اتصال|تواصل|دعم|مختص|بشری)/)
  const wantsAfterSales = matches(allUserText, /(تعمیر|خراب|گارانتی|خدمات پس از فروش|سرویس|قطعه|\brepair\b|warranty|\bservice\b|\bfault\b|maintenance|صيانة|ضمان|خدمة|عطل|قطع غيار)/)
  const wantsIndustrial = matches(allUserText, /(پروژه|کارخانه|کارگاه|بیمارستان|مشاوره مهندسی|\bproject\b|industrial|factory|hospital|مشروع|مصنع|صناعي|مستشفى)/)
  const wantsPowerProblem = matches(allUserText, /(نوسان|ولتاژ|برق کم|برق ضعیف|افت ولتاژ|قطعی|قطع برق|خاموش|voltage|fluctuat|outage|power cut|\bdip\b|surge|انقطاع|هبوط|ارتفاع|كهرباء)/)

  type CategoryKey = keyof FallbackCopy['categories']
  const categoryChecks: Array<[CategoryKey, RegExp]> = [
    ['ups', /(\bups\b|یو\s?پی\s?اس|یوپی‌اس|برق پشتیبان|بک\s?آپ|\bbackup\b|باتری|طاقة احتياطية|يو بي إس)/],
    ['avr', /(\bavr\b|رگولاتور|\bregulator\b|منظم الجهد|منظم)/],
    ['stabilizer', /(استابلایزر|تثبیت|تثبیت‌کننده|\bstabilizer\b|\bstabiliser\b|مثبت|منظم الجهد)/],
    ['generator', /(ژنراتور|موتور برق|دیزل|\bgenerator\b|\bgenset\b|ديزل|مولد)/],
    ['solar', /(خورشیدی|سولار|پنل خورشیدی|فتوولتائیک|\bsolar\b|photovoltaic|شمسي|طاقة شمسية)/],
    ['panel', /(تابلو|\bplc\b|\bats\b|بانک خازنی|\bpanel\b|لوحة|لوحات)/],
    ['protector', /(محافظ|\bprotector\b|\bsurge\b|واقي|واقى)/],
  ]
  let category: CategoryKey | null = null
  for (const [key, pattern] of categoryChecks) {
    if (matches(allUserText, pattern)) {
      category = key
      break
    }
  }
  if (!category && profile?.productCategory) {
    const fromProfile: Partial<Record<string, CategoryKey>> = {
      stabilizer: 'stabilizer',
      ups: 'ups',
      protector: 'protector',
      generator: 'generator',
      diesel_project: 'generator',
      solar: 'solar',
    }
    category = fromProfile[profile.productCategory] ?? null
  }

  const addSupport = (include: Array<'tehran' | 'sales' | 'afterSales' | 'emergency'>) => {
    lines.push('', supportLines(locale, include))
  }
  const addCallbackHint = () => {
    lines.push('', c.callbackHint)
  }

  if (isThanks) {
    lines.push(c.thanks)
    addSupport(['tehran', 'sales'])
  } else if (isConfirm && previousAssistantCount > 0) {
    lines.push(c.confirm)
    addSupport(['tehran', 'sales'])
    addCallbackHint()
  } else if (wantsInvoice || wantsPrice || wantsStock) {
    lines.push(wantsInvoice || wantsPrice ? c.price : c.stock, '', c.priceQuestion)
    addSupport(['tehran', 'sales'])
    addCallbackHint()
  } else if (wantsAfterSales) {
    lines.push(c.afterSales, '', c.afterSalesQuestion)
    addSupport(['afterSales', 'tehran', 'sales'])
    addCallbackHint()
  } else if (wantsEmergency) {
    lines.push(c.powerProblem, '', c.powerQuestion)
    addSupport(['emergency', 'tehran', 'sales'])
    addCallbackHint()
  } else if (category) {
    const item = c.categories[category]
    lines.push(item.text, '', item.question, '', `${c.productLinkLabel} /${locale}${item.href}`)
    addSupport(['tehran', 'sales', 'afterSales'])
    addCallbackHint()
  } else if (wantsIndustrial && intent !== 'product_selection') {
    lines.push(c.industrial, '', c.industrialQuestion)
    addSupport(['tehran', 'sales', 'afterSales'])
    addCallbackHint()
  } else if (wantsPowerProblem || intent === 'power_problem') {
    lines.push(c.powerProblem, '', c.powerQuestion)
    addSupport(['tehran', 'sales', 'afterSales'])
    addCallbackHint()
  } else if (wantsHuman || intent === 'human_expert') {
    lines.push(c.human)
    addSupport(['tehran', 'sales', 'afterSales', 'emergency'])
    addCallbackHint()
  } else {
    lines.push(c.greeting, '', c.defaultQuestion)
    addSupport(['tehran', 'sales', 'afterSales'])
    addCallbackHint()
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}
