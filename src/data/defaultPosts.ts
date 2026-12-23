import type { Locale } from '@/i18n/routing'
import type { Category, Media, Post } from '@/payload-types'

/**
 * Built-in technical knowledge base.
 *
 * The production CMS starts empty, so these articles are rendered as the
 * default content whenever the CMS has no matching entry. Once an editor
 * publishes an article with the same slug from the admin panel, the CMS
 * version takes precedence automatically.
 */

export type DefaultCategorySlug =
  | 'voltage-stabilizers'
  | 'ups-backup-power'
  | 'power-generation'
  | 'power-quality-guides'
  | 'industrial-control'

type LocalizedText = Record<Locale, string>

export type ArticleSection = { heading: string; body: string }

export type LocalizedArticle = {
  title: string
  description: string
  intro: string
  sections: ArticleSection[]
}

type DefaultArticleSeed = {
  id: number
  slug: string
  categorySlugs: DefaultCategorySlug[]
  image: string
  imageAlt: LocalizedText
  publishedAt: string
  locales: Record<Locale, LocalizedArticle>
}

const categorySeeds: {
  id: number
  slug: DefaultCategorySlug
  title: LocalizedText
}[] = [
  {
    id: -1,
    slug: 'voltage-stabilizers',
    title: { fa: 'استابلایزر و تثبیت ولتاژ', en: 'Voltage stabilizers', ar: 'مثبتات الجهد' },
  },
  {
    id: -2,
    slug: 'ups-backup-power',
    title: { fa: 'برق پشتیبان و UPS', en: 'UPS & backup power', ar: 'الطاقة الاحتياطية و UPS' },
  },
  {
    id: -3,
    slug: 'power-generation',
    title: { fa: 'تولید برق و ژنراتور', en: 'Power generation', ar: 'توليد الطاقة والمولدات' },
  },
  {
    id: -4,
    slug: 'power-quality-guides',
    title: { fa: 'کیفیت برق و راهنمای خرید', en: 'Power quality & buying guides', ar: 'جودة الطاقة وأدلة الشراء' },
  },
  {
    id: -5,
    slug: 'industrial-control',
    title: { fa: 'تجهیزات کنترل صنعتی', en: 'Industrial control', ar: 'معدات التحكم الصناعي' },
  },
]

const authorName: Record<Locale, string> = {
  fa: 'تیم فنی گروه صنعتی TBM',
  en: 'TBM Industrial Group Technical Team',
  ar: 'الفريق الفني لمجموعة TBM الصناعية',
}

export const editorialProfileByLocale: Record<
  Locale,
  {
    authorName: string
    authorRole: string
    authorBio: string
    reviewerName: string
    reviewerRole: string
    reviewNote: string
  }
> = {
  fa: {
    authorName: authorName.fa,
    authorRole: 'کارشناسان فنی و مهندسی برق و الکترونیک قدرت',
    authorBio:
      'این راهنما توسط تیم فنی گروه صنعتی TBM با تکیه بر تجربه در طراحی، تأمین، نصب و پشتیبانی تجهیزات الکترونیک قدرت و برق صنعتی تهیه شده است.',
    reviewerName: 'واحد بازبینی فنی TBM',
    reviewerRole: 'کنترل کیفیت فنی و ایمنی محتوا',
    reviewNote:
      'مطالب فنی این مقاله از نظر ایمنی، دقت مفاهیم و پرهیز از ادعاهای تأییدنشده بازبینی شده است. مشخصات نهایی هر محصول را پیش از خرید با کارشناسان TBM تأیید کنید.',
  },
  en: {
    authorName: authorName.en,
    authorRole: 'Power electronics and electrical engineering specialists',
    authorBio:
      'This guide was prepared by the TBM technical team based on experience in designing, supplying, installing and supporting power electronics and industrial electrical equipment.',
    reviewerName: 'TBM Technical Review Desk',
    reviewerRole: 'Technical quality and content safety review',
    reviewNote:
      'The technical content of this article was reviewed for safety, conceptual accuracy and avoidance of unverified claims. Confirm exact product specifications with TBM specialists before purchase.',
  },
  ar: {
    authorName: authorName.ar,
    authorRole: 'متخصصو هندسة إلكترونيات القدرة والكهرباء',
    authorBio:
      'أُعد هذا الدليل بواسطة الفريق الفني لمجموعة TBM الصناعية استناداً إلى الخبرة في تصميم وتوريد وتركيب ودعم معدات إلكترونيات القدرة والكهرباء الصناعية.',
    reviewerName: 'مكتب المراجعة الفنية لمجموعة TBM',
    reviewerRole: 'مراجعة الجودة الفنية وسلامة المحتوى',
    reviewNote:
      'رُوجعت المضامين الفنية لهذا المقال من حيث السلامة ودقة المفاهيم وتجنب الادعاءات غير الموثقة. تأكدوا من المواصفات النهائية لكل منتج مع متخصصي TBM قبل الشراء.',
  },
}

export function getDefaultCategories(locale: Locale): Category[] {
  return categorySeeds.map((category) => ({
    id: category.id,
    title: category.title[locale],
    slug: category.slug,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  })) as unknown as Category[]
}

export function createStaticMedia(id: number, url: string, alt: string, width = 1200, height = 800): Media {
  const filename = url.split('/').pop() || 'image.webp'
  return {
    id,
    url,
    alt,
    width,
    height,
    filename,
    mimeType: url.toLowerCase().endsWith('.png') ? 'image/png' : 'image/webp',
    filesize: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  } as unknown as Media
}

type LexicalTextNode = {
  type: 'text'
  detail: number
  format: number
  mode: 'normal'
  style: string
  text: string
  version: number
}

type LexicalBlockNode = {
  type: 'paragraph' | 'heading'
  children: LexicalTextNode[]
  direction: 'ltr' | 'rtl' | null
  format: ''
  indent: number
  version: number
  textFormat?: number
  tag?: 'h2'
}

const textNode = (text: string): LexicalTextNode => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

function buildRichText(article: LocalizedArticle, locale: Locale): Post['content'] {
  const direction: 'ltr' | 'rtl' = locale === 'en' ? 'ltr' : 'rtl'
  const paragraph = (text: string): LexicalBlockNode => ({
    type: 'paragraph',
    children: [textNode(text)],
    direction,
    format: '',
    indent: 0,
    textFormat: 0,
    version: 1,
  })
  const heading = (text: string): LexicalBlockNode => ({
    type: 'heading',
    children: [textNode(text)],
    direction,
    format: '',
    indent: 0,
    tag: 'h2',
    version: 1,
  })

  return {
    root: {
      type: 'root',
      children: [
        paragraph(article.intro),
        ...article.sections.flatMap((section) => [heading(section.heading), paragraph(section.body)]),
      ],
      direction,
      format: '',
      indent: 0,
      version: 1,
    },
  } as unknown as Post['content']
}

const articleSeeds: DefaultArticleSeed[] = [
  {
    id: -1,
    slug: 'how-to-choose-voltage-stabilizer',
    categorySlugs: ['power-quality-guides', 'voltage-stabilizers'],
    image: '/images/tbm/stabilizer-hybrid.webp',
    imageAlt: {
      fa: 'استابلایزر هایبرید گروه صنعتی TBM',
      en: 'TBM Industrial Group hybrid voltage stabilizer',
      ar: 'مثبت جهد هجين من مجموعة TBM الصناعية',
    },
    publishedAt: '2026-12-18T09:00:00.000Z',
    locales: {
      fa: {
        title: 'راهنمای کامل انتخاب استابلایزر مناسب',
        description:
          'چه اطلاعاتی برای انتخاب استابلایزر لازم است؟ بررسی توان و جریان بار، تعداد فاز، محدوده ولتاژ ورودی، فناوری‌های رله، سرووموتور، استاتیک و هایبرید و نکات مهم نصب.',
        intro:
          'انتخاب استابلایزر مناسب تنها به توان نامی دستگاه خلاصه نمی‌شود. نوع مصرف‌کننده، دامنه نوسان ولتاژ شبکه، تعداد فاز و شرایط محل نصب تعیین می‌کنند چه مدل و ظرفیتی برای شما مناسب است. در این راهنما، گام‌های اصلی انتخاب را مرور می‌کنیم.',
        sections: [
          {
            heading: '۱. مشخصات بار مصرفی را دقیق یادداشت کنید',
            body: 'فهرست تجهیزاتی که به استابلایزر وصل می‌شوند را همراه با توان یا جریان نامی هر کدام بنویسید. موتورها، کمپرسورها و دستگاه‌های دارای جریان راه‌اندازی بالا رفتار متفاوتی دارند و ممکن است به ظرفیت بیشتری نیاز داشته باشند.',
          },
          {
            heading: '۲. تعداد فاز و محدوده ولتاژ ورودی را بررسی کنید',
            body: 'مشخص کنید برق محل تک‌فاز است یا سه‌فاز و ولتاژ ورودی در ساعات مختلف شبانه‌روز چه محدوده‌ای دارد. اندازه‌گیری حداقل و حداکثر ولتاژ ورودی به انتخاب مدل با بازه کاری مناسب کمک می‌کند.',
          },
          {
            heading: '۳. فناوری تثبیت ولتاژ را بشناسید',
            body: 'استابلایزرهای رله‌ای، سرووموتوری، استاتیک و هایبرید هر کدام برای کاربرد و بودجه متفاوتی طراحی شده‌اند. دقت خروجی، سرعت پاسخ، توان تحمل بار و سرویس‌پذیری از معیارهای مقایسه این فناوری‌ها هستند.',
          },
          {
            heading: '۴. شرایط نصب و تهویه را در نظر بگیرید',
            body: 'دمای محیط، تهویه، گرد و غبار، رطوبت و فاصله استابلایزر تا مصرف‌کننده بر عملکرد و عمر دستگاه اثر دارد. فضای کافی برای عبور هوا و دسترسی برای سرویس دوره‌ای در نظر بگیرید.',
          },
          {
            heading: '۵. برای انتخاب نهایی با کارشناس مشورت کنید',
            body: 'پیش از خرید، مشخصات بار، محدوده ولتاژ ورودی، شهر محل نصب و شرایط محیطی را با کارشناسان TBM بررسی کنید تا ظرفیت و مدل مناسب با نیاز واقعی شما تعیین شود.',
          },
        ],
      },
      en: {
        title: 'How to Choose the Right Voltage Stabilizer',
        description:
          'What information do you need to select a voltage stabilizer? Load power and current, phase configuration, input voltage range, relay, servo, static and hybrid technologies, and installation tips.',
        intro:
          'Choosing a voltage stabilizer is not just a matter of matching a nominal power rating. Load type, mains voltage variation, number of phases and installation conditions all determine the right model and capacity. This guide walks through the key selection steps.',
        sections: [
          {
            heading: '1. Record the connected load accurately',
            body: 'List the equipment that will be connected together with each item’s rated power or current. Motors, compressors and devices with high starting current behave differently and may need additional capacity.',
          },
          {
            heading: '2. Check phase configuration and input voltage range',
            body: 'Confirm whether the supply is single-phase or three-phase and measure the minimum and maximum input voltage at different times of day. Knowing the real input range helps you select a model with a suitable operating window.',
          },
          {
            heading: '3. Understand the regulation technology',
            body: 'Relay, servo-motor, static and hybrid stabilizers are designed for different applications and budgets. Output accuracy, response speed, overload capability and serviceability are the main criteria for comparing them.',
          },
          {
            heading: '4. Consider installation and ventilation conditions',
            body: 'Ambient temperature, ventilation, dust, humidity and cable distance to the load affect performance and service life. Leave enough space for airflow and periodic maintenance access.',
          },
          {
            heading: '5. Confirm the final selection with a specialist',
            body: 'Before purchasing, review your load details, input voltage range, installation city and environmental conditions with TBM specialists so the capacity and model match your actual requirements.',
          },
        ],
      },
      ar: {
        title: 'الدليل الكامل لاختيار مثبت الجهد المناسب',
        description:
          'ما المعلومات المطلوبة لاختيار مثبت الجهد؟ مراجعة قدرة الحمل وتياره وعدد الأطوار ونطاق جهد الإدخال وتقنيات الريليه والسيرفو والستاتيك والهجين ونصائح التركيب.',
        intro:
          'لا يعتمد اختيار مثبت الجهد المناسب على القدرة الاسمية للجهاز وحده. نوع الحمل ومدى تقلب جهد الشبكة وعدد الأطوار وظروف موقع التركيب هي التي تحدد الطراز والسعة المناسبين. نستعرض في هذا الدليل الخطوات الأساسية للاختيار.',
        sections: [
          {
            heading: '١. سجّل مواصفات الحمل بدقة',
            body: 'أعد قائمة بالأجهزة التي ستتصل بمثبت الجهد مع القدرة أو التيار الاسمي لكل منها. تتصرف المحركات والضواغط والأجهزة ذات تيار البدء العالي بشكل مختلف وقد تحتاج إلى سعة إضافية.',
          },
          {
            heading: '٢. تحقق من عدد الأطوار ونطاق جهد الإدخال',
            body: 'حدد ما إذا كانت التغذية أحادية الطور أم ثلاثية الطور، وقس أقل وأعلى جهد إدخال في أوقات مختلفة من اليوم. معرفة النطاق الفعلي تساعد في اختيار طراز يتناسب مع ظروف الشبكة.',
          },
          {
            heading: '٣. تعرّف على تقنية تثبيت الجهد',
            body: 'صُممت مثبتات الجهد الريليّة والسيرفو والستاتيكية والهجينة لتطبيقات وميزانيات مختلفة. دقة الخرج وسرعة الاستجابة وقدرة تحمل الحمل وسهولة الصيانة هي أهم معايير المقارنة بينها.',
          },
          {
            heading: '٤. راعِ ظروف التركيب والتهوية',
            body: 'تؤثر درجة حرارة المحيط والتهوية والغبار والرطوبة وطول الكابل إلى الحمل على الأداء وعمر الجهاز. اترك مساحة كافية لمرور الهواء والوصول لأعمال الصيانة الدورية.',
          },
          {
            heading: '٥. استشر المختص قبل الاختيار النهائي',
            body: 'قبل الشراء، راجع تفاصيل الحمل ونطاق جهد الإدخال ومدينة التركيب والظروف البيئية مع مختصي TBM لتحديد السعة والطراز المناسبين لاحتياجكم الفعلي.',
          },
        ],
      },
    },
  },
  {
    id: -2,
    slug: 'stabilizer-vs-ups',
    categorySlugs: ['ups-backup-power', 'voltage-stabilizers'],
    image: '/images/tbm/ups-online.webp',
    imageAlt: {
      fa: 'دستگاه یو پی اس آنلاین TBM',
      en: 'TBM online UPS system',
      ar: 'نظام UPS Online من TBM',
    },
    publishedAt: '2026-12-10T09:00:00.000Z',
    locales: {
      fa: {
        title: 'تفاوت استابلایزر و یو پی اس: کدام را انتخاب کنیم؟',
        description:
          'استابلایزر ولتاژ را تثبیت می‌کند و یو پی اس در قطعی برق انرژی ذخیره‌شده را در اختیار تجهیزات می‌گذارد. با تفاوت‌ها، کاربردها و نکات انتخاب آشنا شوید.',
        intro:
          'استابلایزر و یو پی اس هر دو به بهبود کیفیت برق تجهیزات کمک می‌کنند، اما وظیفه اصلی آن‌ها یکسان نیست. شناخت این تفاوت‌ها مانع از خرید تجهیزاتی می‌شود که پاسخ‌گوی نیاز واقعی محل شما نیست.',
        sections: [
          {
            heading: 'استابلایزر چه کاری انجام می‌دهد؟',
            body: 'استابلایزر ولتاژ نوسانی ورودی را تنظیم و در محدوده‌ای پایدار برای تجهیزات نگه می‌دارد. این دستگاه در برابر افت و افزایش ولتاژ اثر محافظتی دارد، اما در صورت قطع کامل برق نمی‌تواند انرژی تحویل دهد.',
          },
          {
            heading: 'یو پی اس چه کاری انجام می‌دهد؟',
            body: 'یو پی اس از باتری یا ذخیره‌ساز انرژی برای تأمین برق پیوسته تجهیزات در زمان قطعی یا نوسان شدید شبکه استفاده می‌کند. مدت پشتیبانی به ظرفیت باتری، توان بار و وضعیت سلامت باتری‌ها بستگی دارد.',
          },
          {
            heading: 'چه زمانی استابلایزر کافی است؟',
            body: 'اگر مشکل اصلی محل، افت یا نوسان ولتاژ است و تجهیزات در زمان قطعی برق نیازی به ادامه کار ندارند، استابلایزر می‌تواند گزینه اقتصادی و مناسبی باشد؛ مشروط بر اینکه بار و دامنه نوسان با مشخصات دستگاه هماهنگ باشد.',
          },
          {
            heading: 'چه زمانی به یو پی اس نیاز داریم؟',
            body: 'برای سرورها، سیستم‌های اطلاعاتی، تجهیزات پزشکی، دوربین‌های امنیتی و هر بار حساسی که نباید حتی برای چند دقیقه خاموش شود، یو پی اس مناسب ضروری است. در برخی کاربردها ترکیب استابلایزر و یو پی اس نیز توصیه می‌شود.',
          },
          {
            heading: 'جمع‌بندی برای انتخاب',
            body: 'پیش از خرید، نوع بار، حساسیت تجهیزات، وضعیت ولتاژ شبکه و مدت زمان پشتیبان موردنیاز را مشخص کنید. کارشناسان TBM می‌توانند بر اساس این اطلاعات، راهکار ترکیبی یا تک‌دستگاهی مناسب را پیشنهاد دهند.',
          },
        ],
      },
      en: {
        title: 'Stabilizer vs UPS: Which One Should You Choose?',
        description:
          'A stabilizer regulates voltage while a UPS supplies stored energy during outages. Learn the differences, typical applications and key selection points.',
        intro:
          'Voltage stabilizers and UPS systems both improve power quality for connected equipment, but their primary jobs are different. Understanding the distinction prevents buying equipment that does not match the site’s real requirements.',
        sections: [
          {
            heading: 'What does a stabilizer do?',
            body: 'A stabilizer regulates fluctuating input voltage and keeps it within a stable range for connected equipment. It protects against voltage dips and surges, but it cannot supply energy when the mains is completely off.',
          },
          {
            heading: 'What does a UPS do?',
            body: 'A UPS uses batteries or another energy storage to provide continuous power during outages or severe disturbances. Backup time depends on battery capacity, load demand and battery health.',
          },
          {
            heading: 'When is a stabilizer enough?',
            body: 'If the main issue is low or fluctuating voltage and the equipment does not need to keep running during an outage, a stabilizer can be a practical and economical option, provided the load and voltage range match the unit’s specifications.',
          },
          {
            heading: 'When do you need a UPS?',
            body: 'Servers, IT systems, medical equipment, security cameras and any critical load that must not shut down even for a few minutes need a suitable UPS. In some installations, combining a stabilizer with a UPS is recommended.',
          },
          {
            heading: 'Summary for selection',
            body: 'Before buying, define the load type, equipment sensitivity, mains voltage conditions and required backup duration. TBM specialists can recommend the right standalone or combined solution based on these details.',
          },
        ],
      },
      ar: {
        title: 'الفرق بين مثبت الجهد و UPS: أيهما تختار؟',
        description:
          'يثبت مثبت الجهد الجهد الكهربائي بينما يوفر UPS الطاقة المخزنة أثناء انقطاع الكهرباء. تعرّف على الفروق والتطبيقات ومعايير الاختيار.',
        intro:
          'يساعد كل من مثبت الجهد ونظام UPS على تحسين جودة الطاقة للأجهزة، لكن وظيفتهما الأساسية مختلفة. فهم هذا الفرق يمنع شراء أجهزة لا تلبي الاحتياج الفعلي للموقع.',
        sections: [
          {
            heading: 'ماذا يفعل مثبت الجهد؟',
            body: 'ينظم مثبت الجهد الجهد المتقلب للإدخال ويحافظ عليه ضمن نطاق مستقر للأجهزة المتصلة. يحمي من انخفاض الجهد وارتفاعه، لكنه لا يستطيع تزويد الطاقة عند انقطاع الكهرباء تماماً.',
          },
          {
            heading: 'ماذا يفعل نظام UPS؟',
            body: 'يستخدم UPS البطاريات أو وسائط تخزين الطاقة لتوفير تغذية مستمرة أثناء الانقطاع أو الاضطرابات الشديدة. تعتمد مدة الدعم على سعة البطارية وقدرة الحمل وحالة البطاريات.',
          },
          {
            heading: 'متى يكفي مثبت الجهد؟',
            body: 'إذا كانت المشكلة الرئيسية هي انخفاض الجهد أو تقلبه، ولا تحتاج الأجهزة إلى الاستمرار في العمل وقت الانقطاع، فقد يكون مثبت الجهد خياراً اقتصادياً ومناسباً بشرط توافق الحمل ونطاق الجهد مع مواصفات الجهاز.',
          },
          {
            heading: 'متى نحتاج إلى UPS؟',
            body: 'تحتاج الخوادم وأنظمة المعلومات والأجهزة الطبية وكاميرات المراقبة وكل حمل حساس لا يجوز إيقافه ولو لدقائق إلى نظام UPS مناسب. وفي بعض التطبيقات يُنصح بالجمع بين مثبت الجهد و UPS.',
          },
          {
            heading: 'خلاصة الاختيار',
            body: 'قبل الشراء، حددوا نوع الحمل وحساسية الأجهزة وظروف جهد الشبكة ومدة الدعم المطلوبة. يستطيع مختصو TBM اقتراح الحل المنفرد أو المدمج المناسب بناءً على هذه المعلومات.',
          },
        ],
      },
    },
  },
  {
    id: -3,
    slug: 'online-ups-selection-guide',
    categorySlugs: ['ups-backup-power'],
    image: '/images/tbm/ups-industrial.webp',
    imageAlt: {
      fa: 'یو پی اس صنعتی TBM',
      en: 'TBM industrial UPS',
      ar: 'نظام UPS صناعي من TBM',
    },
    publishedAt: '2026-12-02T09:00:00.000Z',
    locales: {
      fa: {
        title: 'راهنمای انتخاب یو پی اس آنلاین برای تجهیزات حساس',
        description:
          'UPS آنلاین چگونه کار می‌کند و برای انتخاب ظرفیت، باتری و مدت پشتیبانی به چه اطلاعاتی نیاز دارید؟ نکات نصب و نگهداری را بخوانید.',
        intro:
          'یو پی اس آنلاین با جداسازی خروجی از شبکه ورودی، برق پایدار و بدون وقفه‌ای برای تجهیزات حساس فراهم می‌کند. انتخاب درست این سیستم به محاسبه دقیق بار، مدت پشتیبانی موردنیاز و شرایط نصب بستگی دارد.',
        sections: [
          {
            heading: 'UPS آنلاین چه تفاوتی با سایر انواع دارد؟',
            body: 'در ساختار آنلاین، برق ورودی ابتدا به جریان مستقیم تبدیل و سپس با اینورتر به خروجی با کیفیت تبدیل می‌شود. همین ساختار باعث می‌شود خروجی در برابر نوسان، هارمونیک و قطعی شبکه پایدارتر باشد و برای بارهای حساس مناسب است.',
          },
          {
            heading: 'توان ظاهری و توان واقعی بار را محاسبه کنید',
            body: 'توان مصرفی تجهیزات را بر حسب وات و ولت‌آمپر جمع کنید و ضریب قدرت را در نظر بگیرید. بهتر است ظرفیت UPS با حاشیه اطمینان متناسب انتخاب شود تا امکان توسعه بار در آینده وجود داشته باشد.',
          },
          {
            heading: 'مدت پشتیبانی و بانک باتری را تعیین کنید',
            body: 'مدت زمان موردنیاز پشتیبانی در زمان قطعی برق را مشخص کنید. ظرفیت بانک باتری بر اساس توان بار و زمان موردنظر محاسبه می‌شود و باید شرایط دمایی محل نگهداری باتری‌ها نیز در نظر گرفته شود.',
          },
          {
            heading: 'شرایط نصب و تهویه را فراهم کنید',
            body: 'UPS آنلاین گرما تولید می‌کند و به تهویه مناسب نیاز دارد. دمای اتاق، گردش هوا، فاصله از دیوار و تجهیزات دیگر و دسترسی به تابلو و باتری‌ها را از ابتدا در طراحی محل نصب لحاظ کنید.',
          },
          {
            heading: 'نگهداری و آزمون دوره‌ای را فراموش نکنید',
            body: 'بررسی دوره‌ای باتری‌ها، تمیز نگه داشتن مسیرهای تهویه و آزمون عملکرد در فواصل منظم به افزایش عمر سیستم کمک می‌کند. برای انتخاب مدل و خدمات پس از فروش با کارشناسان TBM مشورت کنید.',
          },
        ],
      },
      en: {
        title: 'Online UPS Selection Guide for Sensitive Equipment',
        description:
          'How does an online UPS work and what do you need to know to choose capacity, batteries and backup time? Read installation and maintenance tips.',
        intro:
          'An online UPS isolates the output from the incoming mains and delivers stable, uninterrupted power to sensitive equipment. Selecting the right system depends on an accurate load calculation, the required backup time and installation conditions.',
        sections: [
          {
            heading: 'How is an online UPS different?',
            body: 'In an online topology, incoming power is converted to DC and then reconstructed by an inverter into a clean output. This makes the output more resilient to voltage variation, harmonics and outages, which suits critical loads.',
          },
          {
            heading: 'Calculate apparent and real load power',
            body: 'Add up connected equipment demand in watts and volt-amperes and account for power factor. Selecting the UPS with an appropriate safety margin leaves room for future load growth.',
          },
          {
            heading: 'Define backup time and battery bank',
            body: 'Decide how long the load must keep running during an outage. Battery bank capacity is calculated from load power and required runtime, and the temperature of the battery location should also be considered.',
          },
          {
            heading: 'Prepare installation and ventilation',
            body: 'An online UPS generates heat and needs proper ventilation. Plan room temperature, airflow, clearances from walls and other equipment, and access to panels and batteries from the start.',
          },
          {
            heading: 'Do not skip periodic testing and maintenance',
            body: 'Regular battery checks, clean ventilation paths and periodic performance tests help extend system life. Talk to TBM specialists about model selection and after-sales service.',
          },
        ],
      },
      ar: {
        title: 'دليل اختيار نظام UPS Online للمعدات الحساسة',
        description:
          'كيف يعمل UPS Online وما المعلومات اللازمة لاختيار السعة والبطاريات ومدة الدعم؟ تعرّف على نصائح التركيب والصيانة.',
        intro:
          'يعزل نظام UPS Online الخرج عن الشبكة الداخلة ويوفر طاقة مستقرة وغير منقطعة للمعدات الحساسة. يعتمد اختيار النظام المناسب على حساب الحمل بدقة ومدة الدعم المطلوبة وظروف التركيب.',
        sections: [
          {
            heading: 'ما الذي يميز UPS Online؟',
            body: 'في البنية المتصلة Online، يُحوَّل جهد الإدخال أولاً إلى تيار مستمر ثم يعيد العاكس بناء خرج نظيف. يجعل هذا الخرج أكثر استقراراً أمام تقلبات الجهد والتوافقيات والانقطاع، ويناسب الأحمال الحساسة.',
          },
          {
            heading: 'احسب القدرة الظاهرية والفعلية للحمل',
            body: 'اجمع استهلاك الأجهزة بالواط وفولت أمبير وراعِ معامل القدرة. يُفضَّل اختيار سعة UPS بهامش أمان مناسب ليتيح إمكانية إضافة أحمال مستقبلية.',
          },
          {
            heading: 'حدد مدة الدعم وبنك البطاريات',
            body: 'حدد المدة التي يجب أن يستمر الحمل فيها بالعمل أثناء انقطاع الكهرباء. تُحسب سعة بنك البطاريات من قدرة الحمل ومدة التشغيل المطلوبة، مع مراعاة درجة حرارة مكان حفظ البطاريات.',
          },
          {
            heading: 'وفّر ظروف التركيب والتهوية',
            body: 'ينتج UPS Online حرارة ويحتاج إلى تهوية مناسبة. راعِ درجة حرارة الغرفة وتدفق الهواء والمسافات عن الجدران والمعدات الأخرى والوصول إلى اللوحات والبطاريات منذ مرحلة التصميم.',
          },
          {
            heading: 'لا تهمل الاختبار والصيانة الدورية',
            body: 'تساعد الفحوصات الدورية للبطاريات والحفاظ على مسارات التهوية نظيفة واختبار الأداء بانتظام على إطالة عمر النظام. تواصلوا مع مختصي TBM لاختيار الطراز وخدمات ما بعد البيع.',
          },
        ],
      },
    },
  },
  {
    id: -4,
    slug: 'generator-sizing-guide',
    categorySlugs: ['power-generation', 'power-quality-guides'],
    image: '/images/tbm/generator-diesel.webp',
    imageAlt: {
      fa: 'دیزل ژنراتور صنعتی',
      en: 'Industrial diesel generator set',
      ar: 'مجموعة مولد ديزل صناعية',
    },
    publishedAt: '2026-11-24T09:00:00.000Z',
    locales: {
      fa: {
        title: 'اصول انتخاب ظرفیت دیزل ژنراتور',
        description:
          'برای انتخاب دیزل ژنراتور مناسب باید توان بار، جریان راه‌اندازی موتورها، هماهنگی موتور و آلترناتور و شرایط محیطی را بررسی کنید. راهنمای گام‌به‌گام.',
        intro:
          'ظرفیت دیزل ژنراتور باید بر اساس بار واقعی و شرایط بهره‌برداری تعیین شود. انتخاب کوچک‌تر از نیاز، دستگاه را تحت فشار قرار می‌دهد و انتخاب بیش از حد بزرگ نیز هزینه و مصرف سوخت را افزایش می‌دهد.',
        sections: [
          {
            heading: '۱. فهرست بارهای اضطراری را تهیه کنید',
            body: 'مشخص کنید در زمان قطعی برق کدام تجهیزات باید روشن بمانند. توان روشنایی، تجهیزات اداری، موتورها و سیستم‌های تهویه را به تفکیک یادداشت کنید تا بار پایه مشخص شود.',
          },
          {
            heading: '۲. نوع بار و جریان راه‌اندازی را در نظر بگیرید',
            body: 'الکتروموتورها، پمپ‌ها و کمپرسورها هنگام راه‌اندازی چند برابر جریان نامی می‌کشند. اگر چند موتور هم‌زمان راه‌اندازی می‌شوند، ظرفیت ژنراتور باید با در نظر گرفتن بدترین سناریوی راه‌اندازی انتخاب شود.',
          },
          {
            heading: '۳. هماهنگی موتور و آلترناتور اهمیت دارد',
            body: 'توان مکانیکی موتور و توان الکتریکی آلترناتور باید با یکدیگر و با نوع بار هماهنگ باشند. بررسی منحنی‌های عملکرد و ضریب توان مجاز به پیش‌بینی رفتار ژنراتور در بارهای مختلف کمک می‌کند.',
          },
          {
            heading: '۴. شرایط محیطی محل نصب را بررسی کنید',
            body: 'ارتفاع از سطح دریا، دمای محیط، رطوبت و گرد و غبار بر توان قابل ارائه ژنراتور اثر می‌گذارند. اتاق ژنراتور باید تهویه، سیستم خروج دود و فضای سرویس مناسب داشته باشد.',
          },
          {
            heading: '۵. برنامه سرویس و نگهداری را از ابتدا مشخص کنید',
            body: 'تعویض منظم روغن و فیلترها، بررسی سطح مایعات و آزمون دوره‌ای ژنراتور زیر بار از خرابی‌های ناگهانی جلوگیری می‌کند. برای طراحی و تأمین تجهیزات با کارشناسان TBM مشورت کنید.',
          },
        ],
      },
      en: {
        title: 'Principles of Diesel Generator Sizing',
        description:
          'To select the right diesel generator, review load demand, motor starting current, engine and alternator matching, and site conditions. A step-by-step guide.',
        intro:
          'Diesel generator capacity should be based on the real load and operating conditions. An undersized set is placed under stress, while an oversized set increases cost and fuel consumption.',
        sections: [
          {
            heading: '1. Prepare a list of essential loads',
            body: 'Decide which equipment must remain powered during an outage. List lighting, office equipment, motors and ventilation systems separately to establish the base load.',
          },
          {
            heading: '2. Account for load type and starting current',
            body: 'Electric motors, pumps and compressors draw several times their rated current when starting. If multiple motors start together, generator capacity should be chosen for the worst-case starting scenario.',
          },
          {
            heading: '3. Engine and alternator matching matters',
            body: 'The engine’s mechanical output and the alternator’s electrical capacity must match each other and the load profile. Reviewing performance curves and allowable power factor helps predict behavior at different loads.',
          },
          {
            heading: '4. Review site environmental conditions',
            body: 'Altitude, ambient temperature, humidity and dust affect the generator’s available output. The generator room needs proper ventilation, exhaust routing and service clearances.',
          },
          {
            heading: '5. Plan service and maintenance from day one',
            body: 'Regular oil and filter changes, fluid checks and periodic load testing prevent unexpected failures. Talk to TBM specialists about system design and equipment supply.',
          },
        ],
      },
      ar: {
        title: 'أساسيات اختيار سعة مولد الديزل',
        description:
          'لاختيار مولد الديزل المناسب يجب مراجعة قدرة الحمل وتيار بدء المحركات وتوافق المحرك والمولد وظروف الموقع. دليل خطوة بخطوة.',
        intro:
          'تُحدَّد سعة مولد الديزل بناءً على الحمل الفعلي وظروف التشغيل. المولد الأصغر من الحاجة يتعرض لإجهاد زائد، والأكبر من اللازم يرفع التكلفة واستهلاك الوقود.',
        sections: [
          {
            heading: '١. أعد قائمة بالأحمال الضرورية',
            body: 'حدد الأجهزة التي يجب أن تبقى عاملة أثناء انقطاع الكهرباء. سجّل أحمال الإنارة ومعدات المكاتب والمحركات وأنظمة التهوية كلٌّ على حدة لتحديد الحمل الأساسي.',
          },
          {
            heading: '٢. راعِ نوع الحمل وتيار البدء',
            body: 'تسحب المحركات الكهربائية والمضخات والضواغط عدة أضعاف تيارها الاسمي عند البدء. إذا بدأت عدة محركات معاً، فيجب اختيار سعة المولد وفق أسوأ سيناريو للبدء.',
          },
          {
            heading: '٣. التوافق بين المحرك والمولد مهم',
            body: 'يجب أن تتوافق قدرة المحرك الميكانيكية مع قدرة المولد الكهربائية ومع طبيعة الحمل. تساعد مراجعة منحنيات الأداء ومعامل القدرة المسموح به على توقع سلوك المولد تحت الأحمال المختلفة.',
          },
          {
            heading: '٤. ادرس الظروف البيئية للموقع',
            body: 'يؤثر الارتفاع عن سطح البحر ودرجة حرارة المحيط والرطوبة والغبار على القدرة المتاحة للمولد. تحتاج غرفة المولد إلى تهوية مناسبة ومسارات عادم ومساحات كافية للصيانة.',
          },
          {
            heading: '٥. خطط للصيانة منذ البداية',
            body: 'تغيير الزيت والفلاتر بانتظام وفحص السوائل واختبار المولد تحت الحمل دورياً يمنع الأعطال المفاجئة. استشيروا مختصي TBM في تصميم النظام وتوريد المعدات.',
          },
        ],
      },
    },
  },
  {
    id: -5,
    slug: 'avr-generator-guide',
    categorySlugs: ['power-generation'],
    image: '/images/tbm/avr-module.webp',
    imageAlt: {
      fa: 'رگولاتور ولتاژ AVR ژنراتور',
      en: 'Generator automatic voltage regulator (AVR)',
      ar: 'منظم الجهد التلقائي AVR للمولد',
    },
    publishedAt: '2026-11-16T09:00:00.000Z',
    locales: {
      fa: {
        title: 'AVR ژنراتور چیست و چه نقشی در پایداری ولتاژ دارد؟',
        description:
          'رگولاتور ولتاژ خودکار (AVR) خروجی ژنراتور را کنترل می‌کند. با وظایف AVR، نشانه‌های خرابی و نکات بررسی و تعویض آن آشنا شوید.',
        intro:
          'AVR یا رگولاتور ولتاژ خودکار، ولتاژ تحریک آلترناتور را تنظیم می‌کند تا خروجی ژنراتور در محدوده موردنظر پایدار بماند. خرابی یا تنظیم نادرست این قطعه می‌تواند کیفیت برق و سلامت تجهیزات را تحت تأثیر قرار دهد.',
        sections: [
          {
            heading: 'AVR چه وظیفه‌ای دارد؟',
            body: 'AVR با پایش ولتاژ خروجی، جریان تحریک سیم‌پیچ آلترناتور را کم یا زیاد می‌کند تا ولتاژ در مقدار تنظیم‌شده باقی بماند. بسیاری از رگولاتورها امکان تنظیم ولتاژ، جبران افت بار و حفاظت در برابر اضافه‌تحریک دارند.',
          },
          {
            heading: 'نشانه‌های احتمالی خرابی AVR',
            body: 'نوسان یا افت شدید ولتاژ خروجی، بی‌ثباتی چراغ‌ها، داغ شدن غیرعادی یا عدم پاسخ ژنراتور به تغییر بار می‌تواند نشانه مشکل در سیستم تحریک یا AVR باشد. این علائم ممکن است از سیم‌پیچ، اتصالات یا موتور نیز ناشی شوند و باید بررسی تخصصی شوند.',
          },
          {
            heading: 'بررسی و عیب‌یابی چگونه انجام می‌شود؟',
            body: 'پیش از تعویض قطعه، اتصالات، مقاومت سیم‌پیچ تحریک، سرعت چرخش و در صورت وجود، فیوزها و سیم‌کشی‌ها بررسی می‌شوند. اندازه‌گیری‌های الکتریکی باید با تجهیزات مناسب و توسط فرد آشنا به ژنراتور انجام شود.',
          },
          {
            heading: 'انتخاب و تعویض AVR',
            body: 'AVR باید از نظر نوع تحریک، ولتاژ ورودی، جریان تحریک و سازگاری با آلترناتور دقیقاً با دستگاه شما هماهنگ باشد. استفاده از قطعه نامناسب ممکن است به آلترناتور یا سیستم کنترل آسیب بزند.',
          },
          {
            heading: 'نکات نگهداری برای افزایش عمر',
            body: 'تمیز نگه داشتن تابلو و اتصالات، جلوگیری از ورود گرد و غبار و رطوبت و بازدید دوره‌ای سیم‌کشی‌ها به پایداری سیستم کمک می‌کند. برای تأمین AVR سازگار با ژنراتور خود با کارشناسان TBM مشورت کنید.',
          },
        ],
      },
      en: {
        title: 'What Is a Generator AVR and How Does It Stabilize Voltage?',
        description:
          'An automatic voltage regulator (AVR) controls generator output. Learn what an AVR does, common failure signs, and tips for inspection and replacement.',
        intro:
          'The AVR, or automatic voltage regulator, adjusts the alternator’s excitation voltage so generator output remains stable within the desired range. A faulty or incorrectly configured AVR can affect both power quality and equipment health.',
        sections: [
          {
            heading: 'What does the AVR do?',
            body: 'By monitoring output voltage, the AVR raises or lowers excitation current to the alternator winding to hold voltage at the set value. Many regulators also offer voltage adjustment, load compensation and protection against over-excitation.',
          },
          {
            heading: 'Possible signs of an AVR problem',
            body: 'Output voltage swings or severe dips, unstable lighting, unusual heating or failure to respond to load changes may indicate an excitation-system or AVR issue. These symptoms can also come from windings, connections or the engine and require specialist inspection.',
          },
          {
            heading: 'How are inspection and troubleshooting performed?',
            body: 'Before replacing parts, connections, excitation winding resistance, rotational speed and any fuses or wiring are checked. Electrical measurements must be performed with suitable instruments by someone familiar with generators.',
          },
          {
            heading: 'Selecting and replacing an AVR',
            body: 'The AVR must match the generator’s excitation type, input voltage, excitation current and alternator compatibility. An unsuitable part can damage the alternator or control system.',
          },
          {
            heading: 'Maintenance tips for longer life',
            body: 'Keeping the panel and terminals clean, preventing dust and moisture ingress and periodically inspecting wiring help improve stability. Contact TBM specialists to source an AVR compatible with your generator.',
          },
        ],
      },
      ar: {
        title: 'ما هو AVR في المولد وما دوره في استقرار الجهد؟',
        description:
          'ينظم منظم الجهد التلقائي AVR خرج المولد. تعرّف على وظائفه وعلامات الأعطال المحتملة ونصائح الفحص والاستبدال.',
        intro:
          'يقوم AVR أو منظم الجهد التلقائي بضبط جهد الإثارة للمولد ليبقى الخرج مستقراً ضمن النطاق المطلوب. قد يؤثر تعطل هذا القطاع أو ضبطه الخاطئ على جودة الطاقة وسلامة المعدات.',
        sections: [
          {
            heading: 'ما وظيفة AVR؟',
            body: 'يراقب AVR جهد الخرج فيزيد أو ينقص تيار الإثارة في ملف المولد للحفاظ على الجهد عند القيمة المضبوطة. توفر كثير من المنظمات أيضاً إمكانية ضبط الجهد وتعويض الحمل والحماية من فرط الإثارة.',
          },
          {
            heading: 'علامات محتملة لعطل AVR',
            body: 'تذبذب جهد الخرج أو انخفاضه الشديد أو عدم استقرار الإضاءة أو السخونة غير المعتادة أو عدم استجابة المولد لتغير الحمل قد تشير إلى مشكلة في نظام الإثارة أو AVR. قد تنشأ هذه الأعراض أيضاً من الملفات أو التوصيلات أو المحرك وتحتاج إلى فحص متخصص.',
          },
          {
            heading: 'كيف يتم الفحص وتشخيص العطل؟',
            body: 'قبل استبدال القطع، تُفحص التوصيلات ومقاومة ملف الإثارة وسرعة الدوران وأي فيوزات أو أسلاك إن وُجدت. يجب إجراء القياسات الكهربائية بأجهزة مناسبة وبواسطة شخص ملم بالمولدات.',
          },
          {
            heading: 'اختيار AVR واستبداله',
            body: 'يجب أن يتوافق AVR من حيث نوع الإثارة وجهد الإدخال وتيار الإثارة مع المولد الموجود لديكم. استخدام قطعة غير مناسبة قد يضر بالمولد أو نظام التحكم.',
          },
          {
            heading: 'نصائح للصيانة وإطالة العمر',
            body: 'الحفاظ على نظافة اللوحة والتوصيلات ومنع دخول الغبار والرطوبة وفحص الأسلاك دورياً يساعد على استقرار النظام. تواصلوا مع مختصي TBM لتوريد AVR المتوافق مع مولدكم.',
          },
        ],
      },
    },
  },
  {
    id: -6,
    slug: 'industrial-panel-types',
    categorySlugs: ['industrial-control'],
    image: '/images/tbm/panel-room.webp',
    imageAlt: {
      fa: 'تابلو برق صنعتی و اتاق کنترل',
      en: 'Industrial electrical panels and control room',
      ar: 'لوحات كهربائية صناعية وغرفة تحكم',
    },
    publishedAt: '2026-11-08T09:00:00.000Z',
    locales: {
      fa: {
        title: 'انواع تابلو برق صنعتی و کاربردهای آن‌ها',
        description:
          'تابلو کنترل PLC، تابلو ATS، بانک خازنی و تابلو توزیع چه کاربردی دارند؟ با انواع تابلو برق صنعتی و نکات طراحی و سفارش آشنا شوید.',
        intro:
          'تابلوهای برق صنعتی قلب توزیع، کنترل و حفاظت تأسیسات الکتریکی هستند. شناخت انواع تابلو و وظیفه هر یک به شما کمک می‌کند نیاز پروژه را دقیق‌تر تعریف کنید و در انتخاب و سفارش، تصمیم درست بگیرید.',
        sections: [
          {
            heading: 'تابلو کنترل و اتوماسیون (PLC)',
            body: 'این تابلوها فرمان‌های منطقی سیستم را اجرا و تجهیزات مانند موتورها، شیرها و خطوط تولید را کنترل می‌کنند. ساختار تابلو شامل PLC، تجهیزات حفاظتی، رله‌ها و رابط اپراتور است و بر اساس سناریوی کنترل پروژه طراحی می‌شود.',
          },
          {
            heading: 'تابلو انتقال خودکار (ATS)',
            body: 'تابلو ATS در صورت قطع برق شهری، بار را به‌صورت خودکار به ژنراتور پشتیبان منتقل می‌کند و پس از بازگشت برق، تغییر مسیر را برمی‌گرداند. این تابلو برای اماکنی که تداوم برق در آن‌ها اهمیت دارد کاربرد دارد.',
          },
          {
            heading: 'بانک خازنی و اصلاح ضریب قدرت',
            body: 'بانک خازنی برای کاهش توان راکتیو و بهبود ضریب قدرت استفاده می‌شود. طراحی صحیح پله‌های خازنی، انتخاب کنتاکتور و رله مناسب و بررسی هارمونیک‌های شبکه از نکات مهم در ساخت این تابلو است.',
          },
          {
            heading: 'تابلو توزیع اصلی و فرعی',
            body: 'تابلوهای توزیع برق ورودی را بین feeders مختلف تقسیم و از مدارها در برابر اضافه‌بار و اتصال کوتاه محافظت می‌کنند. انتخاب کلیدها، شینه‌بندی و فضای تابلو باید متناسب با جریان و شرایط بهره‌برداری باشد.',
          },
          {
            heading: 'نکات سفارش تابلو برق',
            body: 'برای دریافت پیشنهاد دقیق، نقشه تک‌خطی، لیست بارها، توان و جریان هر مدار، شرایط محیطی و اتوماسیون موردنیاز را آماده کنید. کارشناسان TBM در طراحی، ساخت و راه‌اندازی تابلوها همراه شما هستند.',
          },
        ],
      },
      en: {
        title: 'Types of Industrial Electrical Panels and Their Uses',
        description:
          'What are PLC control panels, ATS panels, capacitor banks and distribution boards used for? Learn the main industrial panel types and ordering tips.',
        intro:
          'Industrial electrical panels are the heart of power distribution, control and protection for electrical facilities. Understanding panel types and their functions helps you define project requirements clearly and make informed ordering decisions.',
        sections: [
          {
            heading: 'PLC and automation control panels',
            body: 'These panels execute logical commands and control equipment such as motors, valves and production lines. A panel typically includes a PLC, protection devices, relays and an operator interface, designed around the project control sequence.',
          },
          {
            heading: 'Automatic transfer switch (ATS) panels',
            body: 'When mains power fails, an ATS panel automatically transfers the load to a backup generator and returns it after power is restored. It is used in facilities where power continuity is important.',
          },
          {
            heading: 'Capacitor banks and power factor correction',
            body: 'Capacitor banks reduce reactive power and improve power factor. Correct sizing of capacitor steps, suitable contactors and relays, and checking network harmonics are important design considerations.',
          },
          {
            heading: 'Main and sub-distribution boards',
            body: 'Distribution boards divide incoming power among outgoing feeders and protect circuits against overload and short circuits. Switchgear selection, busbar design and panel space should match the current and operating conditions.',
          },
          {
            heading: 'Tips for ordering an electrical panel',
            body: 'To get an accurate proposal, prepare the single-line diagram, load list, power and current of each circuit, environmental conditions and required automation. TBM specialists support panel design, manufacturing and commissioning.',
          },
        ],
      },
      ar: {
        title: 'أنواع اللوحات الكهربائية الصناعية واستخداماتها',
        description:
          'ما استخدامات لوحات تحكم PLC ولوحات ATS وبنوك المكثفات ولوحات التوزيع؟ تعرّف على أنواع اللوحات الصناعية ونصائح الطلب.',
        intro:
          'اللوحات الكهربائية الصناعية هي قلب توزيع الطاقة والتحكم والحماية في المنشآت الكهربائية. يساعد فهم أنواع اللوحات ووظائفها على تحديد متطلبات المشروع بدقة واتخاذ قرار الشراء الصحيح.',
        sections: [
          {
            heading: 'لوحات التحكم والأتمتة PLC',
            body: 'تنفذ هذه اللوحات الأوامر المنطقية وتتحكم في المعدات مثل المحركات والصمامات وخطوط الإنتاج. تتضمن اللوحة عادةً وحدة PLC وأجهزة الحماية والمرحّلات وواجهة المشغل، وتُصمم وفق سيناريو التحكم في المشروع.',
          },
          {
            heading: 'لوحات التحويل التلقائي ATS',
            body: 'عند انقطاع كهرباء الشبكة، تنقل لوحة ATS الحمل تلقائياً إلى المولد الاحتياطي ثم تعيده بعد عودة الكهرباء. تُستخدم في الأماكن التي تكون فيها استمرارية الطاقة مهمة.',
          },
          {
            heading: 'بنوك المكثفات وتحسين معامل القدرة',
            body: 'تُستخدم بنوك المكثفات لتقليل القدرة غير الفعالة وتحسين معامل القدرة. يعتبر اختيار سعات المكثفات والكونتاكتورات والمرحّلات المناسبة وفحص توافقيات الشبكة من أهم نقاط التصميم.',
          },
          {
            heading: 'لوحات التوزيع الرئيسية والفرعية',
            body: 'تقسم لوحات التوزيع الطاقة الداخلة بين المغذيات المختلفة وتحمي الدوائر من الحمل الزائد والقصر. يجب أن يتناسب اختيار القواطع وتصميم القضبان ومساحة اللوحة مع التيار وظروف التشغيل.',
          },
          {
            heading: 'نصائح لطلب اللوحة الكهربائية',
            body: 'للحصول على عرض دقيق، جهز المخطط أحادي الخط وقائمة الأحمال وقدرة وتيار كل دائرة والظروف البيئية ومتطلبات الأتمتة. يرافق مختصو TBM العملاء في تصميم اللوحات وتصنيعها وتشغيلها.',
          },
        ],
      },
    },
  },
  {
    id: -7,
    slug: 'power-quality-problems',
    categorySlugs: ['power-quality-guides', 'industrial-control'],
    image: '/images/tbm/power-lines.webp',
    imageAlt: {
      fa: 'خطوط انتقال برق و کیفیت توان',
      en: 'Power transmission lines and power quality',
      ar: 'خطوط نقل الطاقة وجودة القدرة',
    },
    publishedAt: '2026-10-30T09:00:00.000Z',
    locales: {
      fa: {
        title: 'مشکلات رایج کیفیت برق و راه‌حل‌های عملی',
        description:
          'افت و افزایش ولتاژ، قطعی‌های مکرر، هارمونیک و عدم تعادل فاز از مشکلات رایج کیفیت برق هستند. علت‌ها و راهکارهای عملی را بشناسید.',
        intro:
          'کیفیت برق مطلوب فقط به وجود یا نبود برق خلاصه نمی‌شود. نوسان ولتاژ، قطعی‌های کوتاه، هارمونیک و نامتعادلی فاز می‌توانند به تجهیزات آسیب بزنند یا عمر آن‌ها را کاهش دهند. شناخت این مشکلات اولین گام برای رفع آن‌هاست.',
        sections: [
          {
            heading: 'افت و افزایش ولتاژ',
            body: 'افت ولتاژ می‌تواند باعث راه‌اندازی سخت موتورها، گرم شدن تجهیزات و اختلال در عملکرد دستگاه‌های حساس شود. افزایش ولتاژ نیز فشار دی‌الکتریک و حرارتی بر تجهیزات وارد می‌کند. استابلایزر، ترانسفورماتور تنظیم‌کننده یا اصلاح شبکه توزیع از راهکارهای رایج هستند.',
          },
          {
            heading: 'قطعی‌ها و وصل مجدد مکرر',
            body: 'قطع و وصل‌های کوتاه و مکرر می‌تواند به منابع تغذیه، بردهای الکترونیکی و تجهیزات دارای موتور آسیب برساند. استفاده از UPS برای بارهای حساس و بررسی تجهیزات حفاظتی شبکه می‌تواند اثر این پدیده را کاهش دهد.',
          },
          {
            heading: 'هارمونیک و اعوجاج شکل موج',
            body: 'وجود تجهیزات الکترونیکی، درایوها و منابع تغذیه سوئیچینگ می‌تواند هارمونیک تولید کند. هارمونیک‌ها باعث گرم شدن ترانسفورماتور و کابل، اضافه‌بار خنثی و اختلال در عملکرد تجهیزات می‌شوند. فیلترهای هارمونیک و طراحی درست بانک خازنی از راهکارهای کنترل آن هستند.',
          },
          {
            heading: 'عدم تعادل فاز در شبکه سه‌فاز',
            body: 'توزیع نامتوازن بار بین فازها باعث ایجاد ولتاژ نامتعادل، گرم شدن موتورها و کاهش راندمان می‌شود. توزیع مناسب بارها و پایش دوره‌ای جریان و ولتاژ فازها به کاهش این مشکل کمک می‌کند.',
          },
          {
            heading: 'گام اول: اندازه‌گیری و تحلیل',
            body: 'پیش از انتخاب راهکار، باید وضعیت برق محل با اندازه‌گیری‌های دقیق در بازه زمانی مناسب بررسی شود. کارشناسان TBM می‌توانند با تحلیل اطلاعات شبکه شما، مناسب‌ترین راهکار فنی را پیشنهاد کنند.',
          },
        ],
      },
      en: {
        title: 'Common Power Quality Problems and Practical Solutions',
        description:
          'Voltage sags and swells, frequent outages, harmonics and phase imbalance are common power quality issues. Learn their causes and practical remedies.',
        intro:
          'Good power quality is not just about whether power is available. Voltage variation, short interruptions, harmonics and phase imbalance can damage equipment or shorten its life. Understanding these problems is the first step toward solving them.',
        sections: [
          {
            heading: 'Voltage sags and swells',
            body: 'Low voltage can cause difficult motor starting, equipment heating and malfunctions in sensitive devices. Overvoltage adds dielectric and thermal stress. Stabilizers, regulating transformers or distribution network improvements are common remedies.',
          },
          {
            heading: 'Frequent interruptions and reclosing',
            body: 'Short, repeated interruptions can damage power supplies, electronic boards and motor-driven equipment. Using a UPS for critical loads and inspecting network protection devices can reduce the impact.',
          },
          {
            heading: 'Harmonics and waveform distortion',
            body: 'Electronic equipment, drives and switch-mode power supplies can generate harmonics. Harmonics heat transformers and cables, overload neutrals and disturb equipment operation. Harmonic filters and proper capacitor bank design help control them.',
          },
          {
            heading: 'Phase imbalance in three-phase networks',
            body: 'Uneven load distribution between phases causes voltage unbalance, motor heating and reduced efficiency. Balancing loads and periodically monitoring phase currents and voltages helps reduce the issue.',
          },
          {
            heading: 'First step: measurement and analysis',
            body: 'Before choosing a solution, the site’s power conditions should be reviewed with accurate measurements over a suitable period. TBM specialists can analyze your network data and recommend the most suitable technical approach.',
          },
        ],
      },
      ar: {
        title: 'مشكلات جودة الطاقة الشائعة والحلول العملية',
        description:
          'انخفاض الجهد وارتفاعه والانقطاعات المتكررة والتوافقيات وعدم توازن الأطوار من مشكلات جودة الطاقة الشائعة. تعرّف على أسبابها وحلولها.',
        intro:
          'لا تقتصر جودة الطاقة الجيدة على وجود الكهرباء أو غيابها. فقد يؤدي تقلب الجهد والانقطاعات القصيرة والتوافقيات وعدم توازن الأطوار إلى تلف المعدات أو تقصير عمرها. فهم هذه المشكلات هو الخطوة الأولى لمعالجتها.',
        sections: [
          {
            heading: 'انخفاض الجهد وارتفاعه',
            body: 'قد يسبب انخفاض الجهد صعوبة في بدء المحركات وسخونة المعدات واضطراب الأجهزة الحساسة. أما ارتفاع الجهد فيضيف إجهاداً عازلاً وحراريّاً. من الحلول الشائعة استخدام مثبتات الجهد أو محولات التنظيم أو تحسين شبكة التوزيع.',
          },
          {
            heading: 'الانقطاعات وإعادة التوصيل المتكررة',
            body: 'قد تضر الانقطاعات القصيرة والمتكررة بمصادر التغذية واللوحات الإلكترونية والمعدات ذات المحركات. يساعد استخدام UPS للأحمال الحساسة وفحص أجهزة حماية الشبكة على تقليل الأثر.',
          },
          {
            heading: 'التوافقيات وتشوه الموجة',
            body: 'قد تولد المعدات الإلكترونية ومغيرات السرعة ومصادر التغذية المفتاحية توافقيات. تسبب التوافقيات سخونة المحولات والكابلات وتحميل الحيادي بشكل زائد واضطراب تشغيل المعدات. تساعد مرشحات التوافقيات والتصميم الصحيح لبنك المكثفات على التحكم بها.',
          },
          {
            heading: 'عدم توازن الأطوار في الشبكة ثلاثية الطور',
            body: 'يؤدي التوزيع غير المتوازن للأحمال بين الأطوار إلى جهد غير متوازن وسخونة المحركات وانخفاض الكفاءة. يساعد توزيع الأحمال بشكل مناسب ومراقبة تيارات وجهود الأطوار دورياً على تقليل هذه المشكلة.',
          },
          {
            heading: 'الخطوة الأولى: القياس والتحليل',
            body: 'قبل اختيار الحل، يجب دراسة حالة الكهرباء في الموقع بقياسات دقيقة خلال فترة زمنية مناسبة. يستطيع مختصو TBM تحليل بيانات شبكتكم واقتراح الحل الفني الأنسب.',
          },
        ],
      },
    },
  },
  {
    id: -8,
    slug: 'motor-winding-guide',
    categorySlugs: ['industrial-control'],
    image: '/images/tbm/workshop-winding.webp',
    imageAlt: {
      fa: 'کارگاه سیم‌پیچی الکتروموتور',
      en: 'Electric motor winding workshop',
      ar: 'ورشة لف المحركات الكهربائية',
    },
    publishedAt: '2026-10-22T09:00:00.000Z',
    locales: {
      fa: {
        title: 'سیم‌پیچی الکتروموتور: چه زمانی و چگونه؟',
        description:
          'علائم نیاز الکتروموتور به سیم‌پیچی، مراحل ارزیابی و انجام سیم‌پیچی، انتخاب سیم و عایق و نکات نگهداری پس از تعمیر را بشناسید.',
        intro:
          'سیم‌پیچی مجدد الکتروموتور یا ترانسفورماتور در بسیاری از موارد هزینه کمتری از تعویض کامل دارد، به شرط آنکه آسیب مکانیکی به هسته و روتور وارد نشده باشد. تشخیص درست و اجرای اصولی، عمر مفید دستگاه را بازمی‌گرداند.',
        sections: [
          {
            heading: 'علائمی که نشان می‌دهد موتور نیاز به بررسی دارد',
            body: 'داغ شدن غیرعادی، بوی سوختگی، صدای اضافه، لرزش شدید، کاهش گشتاور یا عملکرد نامناسب کلید حفاظتی می‌تواند نشانه خرابی سیم‌پیچ باشد. در این شرایط دستگاه را از مدار خارج کنید و از راه‌اندازی مجدد پرهیز کنید.',
          },
          {
            heading: 'ارزیابی اولیه پیش از سیم‌پیچی',
            body: 'پیش از تصمیم‌گیری، مقاومت عایقی، پیوستگی سیم‌پیچ‌ها، وضعیت یاتاقان‌ها، شفت و هسته موتور بررسی می‌شود. اگر آسیب مکانیکی شدید باشد، تعمیر ممکن است صرفه اقتصادی نداشته باشد و باید گزینه تعویض بررسی شود.',
          },
          {
            heading: 'مراحل انجام سیم‌پیچی',
            body: 'پس از ثبت مشخصات اولیه مانند تعداد دور، قطر سیم و نوع اتصال، سیم‌پیچ سوخته خارج می‌شود. هسته تمیز شده و سیم‌پیچ جدید با عایق‌بندی مناسب، مطابق مشخصات اصلی ساخته و در شیارها قرار می‌گیرد.',
          },
          {
            heading: 'انتخاب سیم، عایق و لاک',
            body: 'جنس و کلاس حرارتی عایق، لاک آغشته‌سازی و کیفیت سیم لاکی بر عمر موتور اثر مستقیم دارد. رعایت استانداردهای سیم‌پیچی و خشک‌کردن صحیح پس از لاک‌زنی از نکات کلیدی کیفیت کار است.',
          },
          {
            heading: 'آزمون و نگهداری پس از تعمیر',
            body: 'پس از سیم‌پیچی، مقاومت عایقی و جریان بی‌باری آزمون می‌شود و در صورت نیاز آزمون‌های تکمیلی انجام می‌گیرد. نگهداری صحیح، تهویه مناسب و جلوگیری از اضافه‌بار، عمر سیم‌پیچی جدید را افزایش می‌دهد.',
          },
        ],
      },
      en: {
        title: 'Electric Motor Rewinding: When and How?',
        description:
          'Signs that an electric motor needs rewinding, assessment and rewinding steps, wire and insulation selection, and post-repair maintenance tips.',
        intro:
          'Rewinding a motor or transformer is often more economical than full replacement, provided the core and rotor have not suffered major mechanical damage. Correct diagnosis and proper workmanship restore useful service life.',
        sections: [
          {
            heading: 'Signs your motor needs inspection',
            body: 'Unusual overheating, burning smell, abnormal noise, heavy vibration, reduced torque or protective relay trips can indicate winding damage. In these conditions, disconnect the motor and avoid repeated restarting.',
          },
          {
            heading: 'Initial assessment before rewinding',
            body: 'Before deciding, insulation resistance, winding continuity, bearings, shaft and stator core condition are checked. If mechanical damage is severe, rewinding may not be economical and replacement should be evaluated.',
          },
          {
            heading: 'Rewinding steps',
            body: 'After recording original data such as turns, wire diameter and connection type, the burnt winding is removed. The core is cleaned and the new winding is manufactured with proper insulation and placed in the slots according to the original specifications.',
          },
          {
            heading: 'Wire, insulation and varnish selection',
            body: 'Insulation material and thermal class, impregnating varnish and magnet-wire quality directly affect motor life. Following winding standards and proper drying after varnishing are key quality points.',
          },
          {
            heading: 'Testing and maintenance after repair',
            body: 'After rewinding, insulation resistance and no-load current are tested and additional tests are performed when needed. Proper maintenance, good ventilation and avoiding overload extend the life of the new winding.',
          },
        ],
      },
      ar: {
        title: 'لف المحركات الكهربائية: متى وكيف؟',
        description:
          'علامات حاجة المحرك الكهربائي إلى إعادة اللف وخطوات التقييم والتنفيذ واختيار السلك والعزل ونصائح الصيانة بعد الإصلاح.',
        intro:
          'غالباً ما تكون إعادة لف المحرك أو المحول أقل تكلفة من الاستبدال الكامل، بشرط عدم تعرض القلب والعضو الدوار لتلف ميكانيكي كبير. التشخيص الصحيح والتنفيذ المتقن يعيدان العمر التشغيلي المفيد للجهاز.',
        sections: [
          {
            heading: 'علامات تحتاج معها إلى فحص المحرك',
            body: 'قد تشير السخونة غير المعتادة ورائحة الاحتراق والضوضاء غير الطبيعية والاهتزاز الشديد وانخفاض العزم أو عمل مرحّل الحماية إلى تلف الملفات. في هذه الحالات افصلوا المحرك عن الدائرة وتجنبوا إعادة تشغيله المتكرر.',
          },
          {
            heading: 'التقييم الأولي قبل إعادة اللف',
            body: 'قبل اتخاذ القرار، تُفحص مقاومة العزل واستمرارية الملفات وحالة المحامل والعمود والقلب. إذا كان التلف الميكانيكي شديداً فقد لا يكون اللف مجدياً اقتصادياً ويجب دراسة خيار الاستبدال.',
          },
          {
            heading: 'خطوات إعادة اللف',
            body: 'بعد تسجيل البيانات الأصلية مثل عدد اللفات وقطر السلك ونوع التوصيل، يُزال الملف المحترق. يُنظف القلب ويُصنع الملف الجديد بعزل مناسب ويوضع في المجاري وفق المواصفات الأصلية.',
          },
          {
            heading: 'اختيار السلك والعزل والورنيش',
            body: 'تؤثر مادة العزل وصنفه الحراري وورنيش التشريب وجودة السلك المغناطيسي مباشرةً على عمر المحرك. يعد الالتزام بمعايير اللف والتجفيف الصحيح بعد الورنيش من نقاط الجودة الأساسية.',
          },
          {
            heading: 'الاختبار والصيانة بعد الإصلاح',
            body: 'بعد إعادة اللف تُختبر مقاومة العزل وتيار اللاحمل وتُجرى اختبارات إضافية عند الحاجة. تساعد الصيانة المناسبة والتهوية الجيدة وتجنب الحمل الزائد على إطالة عمر الملف الجديد.',
          },
        ],
      },
    },
  },
  {
    id: -9,
    slug: 'solar-system-guide',
    categorySlugs: ['power-generation'],
    image: '/images/tbm/solar-farm.webp',
    imageAlt: {
      fa: 'نیروگاه و سیستم خورشیدی',
      en: 'Solar farm and photovoltaic system',
      ar: 'محطة ومجموعة الطاقة الشمسية',
    },
    publishedAt: '2026-10-14T09:00:00.000Z',
    locales: {
      fa: {
        title: 'سیستم خورشیدی؛ آن‌گرید، آف‌گرید یا پمپ خورشیدی؟',
        description:
          'تفاوت سیستم‌های خورشیدی متصل به شبکه، مستقل از شبکه و پمپ خورشیدی چیست و برای انتخاب پنل و اینورتر به چه نکاتی توجه کنیم؟',
        intro:
          'سیستم‌های خورشیدی راهکاری برای تولید برق پاک و کاهش وابستگی به شبکه یا سوخت فسیلی هستند. انتخاب نوع سیستم به دسترسی به شبکه برق، الگوی مصرف و هدف پروژه بستگی دارد.',
        sections: [
          {
            heading: 'سیستم متصل به شبکه (On Grid)',
            body: 'در این حالت، برق تولیدشده توسط پنل‌ها پس از تبدیل به جریان متناوب به شبکه تزریق می‌شود و در صورت نیاز، برق مصرفی از شبکه تأمین می‌گردد. این سیستم برای مناطقی که دسترسی پایدار به شبکه دارند و هدفشان کاهش هزینه برق است مناسب است.',
          },
          {
            heading: 'سیستم مستقل از شبکه (Off Grid)',
            body: 'سیستم آف‌گرید با استفاده از بانک باتری، برق موردنیاز بار را در ساعات بدون تابش خورشید تأمین می‌کند. این گزینه برای مناطق دور از شبکه یا اماکنی که به برق مستقل نیاز دارند کاربرد دارد و طراحی آن به دقت بیشتری نیاز دارد.',
          },
          {
            heading: 'پمپ خورشیدی',
            body: 'پمپ‌های خورشیدی برای تأمین آب کشاورزی، دامداری و مصارف مشابه در مناطقی که برق شبکه در دسترس نیست یا هزینه برق‌رسانی بالاست استفاده می‌شوند. انتخاب پمپ، اینورتر و آرایه پنل بر اساس دبی و ارتفاع موردنیاز انجام می‌شود.',
          },
          {
            heading: 'انتخاب پنل و اینورتر',
            body: 'کیفیت پنل، بازدهی، ضمانت تولید و تناسب آن با اینورتر در عملکرد بلندمدت سیستم مؤثر است. بررسی میزان تابش خورشید محل، جهت و زاویه نصب و سایه‌اندازی احتمالی پیش از طراحی ضروری است.',
          },
          {
            heading: 'بررسی فنی و اقتصادی پروژه',
            body: 'پیش از اجرا، میزان مصرف، فضای در دسترس، شرایط شبکه و بودجه پروژه بررسی می‌شود. کارشناسان TBM می‌توانند در انتخاب تجهیزات و طراحی سیستم متناسب با شرایط شما راهنمایی کنند.',
          },
        ],
      },
      en: {
        title: 'Solar Systems: On-Grid, Off-Grid or Solar Pumping?',
        description:
          'What is the difference between grid-tied, off-grid and solar pumping systems, and what should you consider when choosing panels and inverters?',
        intro:
          'Solar systems provide clean power generation and reduce dependence on the grid or fossil fuels. The right system type depends on grid access, consumption patterns and project goals.',
        sections: [
          {
            heading: 'Grid-tied systems (On Grid)',
            body: 'In a grid-tied system, power produced by the panels is converted to AC and fed to the grid, while consumption needs are drawn from the grid when required. This configuration suits locations with reliable grid access where the goal is reducing electricity costs.',
          },
          {
            heading: 'Off-grid systems',
            body: 'An off-grid system uses a battery bank to supply the load during hours without sunlight. It suits remote areas or sites that need independent power and requires more careful system design.',
          },
          {
            heading: 'Solar pumping',
            body: 'Solar pumps supply water for agriculture, livestock and similar uses where grid power is unavailable or expensive to extend. Pump, inverter and panel array selection is based on required flow rate and head.',
          },
          {
            heading: 'Choosing panels and inverters',
            body: 'Panel quality, efficiency, production warranty and inverter compatibility affect long-term performance. Solar irradiance at the site, mounting direction and tilt, and possible shading must be reviewed before design.',
          },
          {
            heading: 'Technical and economic review',
            body: 'Before implementation, review consumption, available space, grid conditions and project budget. TBM specialists can help select equipment and design a system suited to your conditions.',
          },
        ],
      },
      ar: {
        title: 'الأنظمة الشمسية: متصلة بالشبكة أم مستقلة أم مضخات شمسية؟',
        description:
          'ما الفرق بين الأنظمة الشمسية المتصلة بالشبكة والمستقلة والمضخات الشمسية، وما الذي يجب مراعاته عند اختيار الألواح والعاكسات؟',
        intro:
          'توفر الأنظمة الشمسية حلاً لتوليد طاقة نظيفة وتقليل الاعتماد على الشبكة أو الوقود الأحفوري. يعتمد اختيار نوع النظام على توفر الشبكة ونمط الاستهلاك وهدف المشروع.',
        sections: [
          {
            heading: 'الأنظمة المتصلة بالشبكة (On Grid)',
            body: 'في هذا النظام يُحوَّل إنتاج الألواح إلى تيار متردد ويُغذّى إلى الشبكة، بينما تُؤمَّن الحاجة الاستهلاكية من الشبكة عند اللزوم. يناسب هذا التصميم المناطق ذات الوصول الموثوق للشبكة حيث يكون الهدف تقليل تكلفة الكهرباء.',
          },
          {
            heading: 'الأنظمة المستقلة عن الشبكة (Off Grid)',
            body: 'يستخدم النظام المستقل بنك بطاريات لتغذية الحمل في ساعات انعدام الشمس. يناسب المناطق النائية أو المواقع التي تحتاج إلى طاقة مستقلة ويتطلب تصميمًا أدق.',
          },
          {
            heading: 'المضخات الشمسية',
            body: 'تُستخدم المضخات الشمسية لتوفير المياه للزراعة والثروة الحيوانية والاستخدامات المشابهة حيث لا تتوفر كهرباء الشبكة أو يكون توصيلها مكلفاً. يُختار المضخم والعاكس ومصفوفة الألواح وفق المعدل المطلوب والارتفاع.',
          },
          {
            heading: 'اختيار الألواح والعاكسات',
            body: 'تؤثر جودة اللوح وكفاءته وضمان إنتاجه وتوافقه مع العاكس على الأداء طويل الأمد. يجب مراجعة شدة الإشعاع الشمسي في الموقع واتجاه التركيب وزاوية الميل وأي تظليل محتمل قبل التصميم.',
          },
          {
            heading: 'الدراسة الفنية والاقتصادية للمشروع',
            body: 'قبل التنفيذ، تُدرس كمية الاستهلاك والمساحة المتاحة وظروف الشبكة وميزانية المشروع. يستطيع مختصو TBM المساعدة في اختيار المعدات وتصميم نظام يناسب ظروفكم.',
          },
        ],
      },
    },
  },
]

const postsCache = new Map<Locale, Post[]>()

function buildDefaultPosts(locale: Locale): Post[] {
  const categories = getDefaultCategories(locale)
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]))

  const basePosts = articleSeeds.map((seed) => {
    const article = seed.locales[locale]
    const heroImage = createStaticMedia(seed.id * 100 - 1, seed.image, seed.imageAlt[locale])
    const postCategories = seed.categorySlugs
      .map((slug) => categoryBySlug.get(slug))
      .filter((category): category is Category => Boolean(category))

    return {
      id: seed.id,
      slug: seed.slug,
      title: article.title,
      heroImage,
      content: buildRichText(article, locale),
      categories: postCategories,
      meta: {
        title: article.title,
        description: article.description,
        image: heroImage,
      },
      publishedAt: seed.publishedAt,
      createdAt: seed.publishedAt,
      updatedAt: seed.publishedAt,
      populatedAuthors: [{ id: 'tbm-editorial', name: authorName[locale] }],
      editorial: {
        ...editorialProfileByLocale[locale],
        reviewedAt: seed.publishedAt,
      },
      _status: 'published',
    } as unknown as Post
  })

  return basePosts.map((post, index) => ({
    ...post,
    relatedPosts: [
      basePosts[(index + 1) % basePosts.length],
      basePosts[(index + 3) % basePosts.length],
    ].filter((related) => related.slug !== post.slug),
  }))
}

export function getDefaultPosts(locale: Locale): Post[] {
  const cached = postsCache.get(locale)
  if (cached) return cached
  const posts = buildDefaultPosts(locale)
  postsCache.set(locale, posts)
  return posts
}

export function getDefaultPostBySlug(slug: string, locale: Locale): Post | null {
  return getDefaultPosts(locale).find((post) => post.slug === slug) ?? null
}

export const defaultPostSlugs = articleSeeds.map((seed) => seed.slug)

export const defaultCategorySlugs = categorySeeds.map((seed) => seed.slug)
