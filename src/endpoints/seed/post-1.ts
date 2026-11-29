import type { Media } from '@/payload-types'
import type { RequiredDataFromCollectionSlug } from 'payload'

export type PostArgs = { heroImage: Media; locale: 'fa' | 'en' | 'ar' }

type ArticleCopy = {
  title: string
  description: string
  intro: string
  sections: { heading: string; body: string }[]
}

const copy: Record<PostArgs['locale'], ArticleCopy> = {
  "fa": {
    "title": "راهنمای انتخاب استابلایزر؛ چه مشخصاتی را پیش از خرید بررسی کنیم؟",
    "description": "راهنمای انتخاب استابلایزر بر اساس نوع بار، توان مصرفی، برق تک‌فاز یا سه‌فاز، محدوده ولتاژ ورودی و شرایط نصب.",
    "intro": "انتخاب استابلایزر مناسب با شناخت مصرف‌کننده و وضعیت برق محل آغاز می‌شود. مقایسه صرف توان یا قیمت برای انتخاب دقیق کافی نیست؛ مشخصات شبکه و نوع بار نیز باید بررسی شوند.",
    "sections": [
      {
        "heading": "۱. نوع مصرف‌کننده را مشخص کنید",
        "body": "فهرست دستگاه‌هایی را که به استابلایزر متصل می‌شوند تهیه کنید. بارهای موتوری، تجهیزات الکترونیکی و مصرف‌کننده‌های دارای جریان راه‌اندازی بالا رفتار الکتریکی متفاوتی دارند و بر فناوری و ظرفیت مناسب اثر می‌گذارند."
      },
      {
        "heading": "۲. توان و جریان مصرفی را بررسی کنید",
        "body": "توان نامی، جریان کاری و در صورت نیاز جریان راه‌اندازی دستگاه‌ها را ثبت کنید. اگر چند مصرف‌کننده هم‌زمان کار می‌کنند، مجموع بار و الگوی استفاده اهمیت دارد. ظرفیت نهایی باید با بررسی فنی تعیین شود."
      },
      {
        "heading": "۳. برق تک‌فاز یا سه‌فاز و ولتاژ ورودی را بدانید",
        "body": "حداقل و حداکثر ولتاژ ورودی در ساعات مختلف، تعداد فازها، عدم تعادل احتمالی فازها و وضعیت سیم‌کشی اطلاعات مهمی برای انتخاب مدل هستند. در صورت امکان، ولتاژ را در زمان‌های مختلف اندازه‌گیری کنید."
      },
      {
        "heading": "۴. محل نصب و شرایط محیطی را در نظر بگیرید",
        "body": "دمای محیط، تهویه، گردوغبار، رطوبت، طول کابل و فاصله از مصرف‌کننده بر نصب و عملکرد تجهیز اثر می‌گذارند. فضای کافی برای تهویه و دسترسی سرویس نیز باید پیش‌بینی شود."
      },
      {
        "heading": "۵. فناوری مناسب را با کارشناس بررسی کنید",
        "body": "استابلایزرهای سرووموتوری، رله‌ای، استاتیک و هایبرید از فناوری‌های متفاوتی استفاده می‌کنند. انتخاب باید با توجه به حساسیت بار، تغییرات شبکه، دقت موردنیاز و مشخصات واقعی مدل انجام شود؛ هیچ فناوری واحدی برای همه کاربردها بهترین نیست."
      },
      {
        "heading": "برای دریافت پیشنهاد دقیق چه اطلاعاتی ارسال کنیم؟",
        "body": "نام و مدل مصرف‌کننده‌ها، توان یا جریان، نوع برق، محدوده ولتاژ ورودی، شهر محل نصب و شرایط محیطی را آماده کنید تا کارشناس TBM گزینه‌های مناسب را بررسی کند."
      }
    ]
  },
  "en": {
    "title": "How to Choose a Voltage Stabilizer: What to Check Before Buying",
    "description": "A practical voltage stabilizer selection guide covering load type, power demand, phase configuration, input voltage and installation conditions.",
    "intro": "Choosing a suitable voltage stabilizer starts with understanding the connected equipment and the electrical supply at the installation site. Rated power or price alone is not enough; supply characteristics and load behavior also matter.",
    "sections": [
      {
        "heading": "1. Identify the connected load",
        "body": "List the equipment that will be connected to the stabilizer. Motor loads, electronic devices and equipment with high starting current may have different electrical characteristics, which influence technology and capacity selection."
      },
      {
        "heading": "2. Review power and current demand",
        "body": "Record rated power, operating current and, where relevant, starting current. If several loads operate together, their combined demand and usage pattern matter. Final capacity should follow a technical review."
      },
      {
        "heading": "3. Check phase configuration and input voltage",
        "body": "Minimum and maximum input voltage, phase count, possible phase imbalance and wiring condition are important details. Where possible, measure voltage at different times of day."
      },
      {
        "heading": "4. Consider the installation environment",
        "body": "Ambient temperature, ventilation, dust, humidity, cable length and distance to the load can affect installation and operation. Allow enough space for ventilation and maintenance."
      },
      {
        "heading": "5. Review the technology with a specialist",
        "body": "Servo, relay, static and hybrid stabilizers use different technologies. Selection should reflect load sensitivity, supply variation, required accuracy and actual model specifications. No single technology is best for every application."
      },
      {
        "heading": "What should you provide for a technical recommendation?",
        "body": "Share equipment names and models, rated power or current, phase configuration, input-voltage range, installation city and environmental conditions. TBM specialists can review suitable options using this information."
      }
    ]
  },
  "ar": {
    "title": "كيف تختار مثبت الجهد؟ ما الذي يجب فحصه قبل الشراء؟",
    "description": "دليل عملي لاختيار مثبت الجهد وفق نوع الحمل والقدرة ونظام الأطوار ونطاق جهد الإدخال وظروف التركيب.",
    "intro": "يبدأ اختيار مثبت الجهد المناسب بفهم المعدات المتصلة وحالة التغذية الكهربائية في الموقع. ولا تكفي مقارنة القدرة أو السعر فقط؛ بل يجب مراجعة خصائص الشبكة ونوع الحمل أيضاً.",
    "sections": [
      {
        "heading": "1. حدّد نوع الحمل المتصل",
        "body": "أعد قائمة بالأجهزة التي ستتصل بالمثبت. فقد تختلف الخصائص الكهربائية للأحمال الحركية والمعدات الإلكترونية والأجهزة ذات تيار البدء المرتفع، ويؤثر ذلك في التقنية والسعة المناسبتين."
      },
      {
        "heading": "2. راجع القدرة والتيار المطلوبين",
        "body": "سجّل القدرة الاسمية وتيار التشغيل وتيار البدء عند الحاجة. إذا كانت عدة أجهزة تعمل في الوقت نفسه، فيجب مراعاة الحمل الإجمالي ونمط الاستخدام. ينبغي تحديد السعة بعد مراجعة فنية."
      },
      {
        "heading": "3. تحقق من نظام الأطوار وجهد الإدخال",
        "body": "يعد الحد الأدنى والأقصى لجهد الإدخال وعدد الأطوار واحتمال عدم توازنها وحالة التوصيلات معلومات مهمة. ومن المفيد قياس الجهد في أوقات مختلفة."
      },
      {
        "heading": "4. ضع بيئة التركيب في الاعتبار",
        "body": "قد تؤثر درجة الحرارة والتهوية والغبار والرطوبة وطول الكابل والمسافة عن الحمل في تركيب الجهاز وتشغيله. يجب توفير مساحة كافية للتهوية وإتاحة الوصول للصيانة."
      },
      {
        "heading": "5. راجع التقنية المناسبة مع المختص",
        "body": "تستخدم مثبتات السيرفو والريليه والاستاتيكية والهجينة تقنيات مختلفة. وينبغي أن يعكس الاختيار حساسية الحمل وتغيرات الشبكة والدقة المطلوبة ومواصفات الطراز الفعلي."
      },
      {
        "heading": "ما المعلومات المطلوبة للحصول على توصية فنية؟",
        "body": "أرسل أسماء الأجهزة وطرازاتها والقدرة أو التيار ونظام الأطوار ونطاق جهد الإدخال ومدينة التركيب والظروف البيئية لمراجعة الخيارات المناسبة مع متخصصي TBM."
      }
    ]
  }
}

function createContent(article: ArticleCopy): RequiredDataFromCollectionSlug<'posts'>['content'] {
  const children = [
    {
      type: 'paragraph',
      children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: article.intro, version: 1 }],
      direction: null,
      format: '',
      indent: 0,
      textFormat: 0,
      version: 1,
    },
    ...article.sections.flatMap((section) => [
      {
        type: 'heading',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: section.heading, version: 1 }],
        direction: null,
        format: '',
        indent: 0,
        tag: 'h2',
        version: 1,
      },
      {
        type: 'paragraph',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: section.body, version: 1 }],
        direction: null,
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      },
    ]),
  ]

  return { root: { type: 'root', children, direction: null, format: '', indent: 0, version: 1 } } as unknown as RequiredDataFromCollectionSlug<'posts'>['content']
}

export const post1 = ({ heroImage, locale }: PostArgs): RequiredDataFromCollectionSlug<'posts'> => {
  const article = copy[locale]
  return {
    slug: 'voltage-stabilizer-selection-guide',
    _status: 'published',
    content: createContent(article),
    heroImage: heroImage.id,
    meta: {
      title: article.title,
      description: article.description,
      image: heroImage.id,
    },
    relatedPosts: [],
    title: article.title,
  }
}
