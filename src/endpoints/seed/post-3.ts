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
    "title": "AVR دیزل ژنراتور چیست؟ راهنمای آشنایی با رگولاتور ولتاژ",
    "description": "آشنایی با وظیفه AVR در دیزل ژنراتور، اطلاعات لازم برای انتخاب رگولاتور ولتاژ و نکات بررسی سازگاری قطعه.",
    "intro": "AVR مخفف Automatic Voltage Regulator و به معنی رگولاتور ولتاژ اتوماتیک است. این قطعه در سامانه تحریک ژنراتور نقش دارد و برای کنترل ولتاژ خروجی آلترناتور به کار می‌رود. انتخاب قطعه جایگزین باید با مشخصات ژنراتور و آلترناتور تطبیق داده شود.",
    "sections": [
      {
        "heading": "AVR چه نقشی در ژنراتور دارد؟",
        "body": "در بسیاری از ژنراتورها، AVR با کنترل جریان تحریک آلترناتور به تنظیم ولتاژ خروجی کمک می‌کند. عملکرد دقیق هر رگولاتور به طراحی و مدل آن وابسته است؛ بنابراین جایگزین نباید تنها بر اساس ظاهر انتخاب شود."
      },
      {
        "heading": "چرا سازگاری AVR اهمیت دارد؟",
        "body": "رگولاتورها از نظر ولتاژ تغذیه، محدوده تنظیم، جریان تحریک، نوع سنجش ولتاژ، ابعاد و نحوه اتصال می‌توانند متفاوت باشند. ناسازگاری ممکن است به عملکرد نادرست یا آسیب به سامانه منجر شود."
      },
      {
        "heading": "پیش از استعلام قطعه چه اطلاعاتی آماده کنیم؟",
        "body": "نام سازنده و مدل دیزل ژنراتور، برند و مدل آلترناتور، کد درج‌شده روی AVR فعلی، تصویر واضح از پلاک ژنراتور و مشخصات اتصال را جمع‌آوری کنید."
      },
      {
        "heading": "آیا AVR را می‌توان بدون بررسی تعویض کرد؟",
        "body": "خیر؛ قبل از تعویض باید وضعیت سیم‌کشی، مدار تحریک، سنجش ولتاژ و مشخصات قطعه فعلی بررسی شود. نصب و تنظیم باید توسط فرد متخصص و مطابق دستورالعمل سازنده انجام شود."
      },
      {
        "heading": "استعلام AVR از گروه صنعتی TBM",
        "body": "برای بررسی امکان تأمین قطعه، مدل ژنراتور و آلترناتور و عکس پلاک فنی و AVR قبلی را به واحد فروش یا خدمات پس از فروش TBM ارسال کنید. سازگاری و موجودی باید پیش از ثبت سفارش تأیید شود."
      }
    ]
  },
  "en": {
    "title": "What Is a Diesel Generator AVR? A Guide to Automatic Voltage Regulators",
    "description": "Learn what an AVR does in a diesel generator, what information is needed to select one and how to check regulator compatibility.",
    "intro": "AVR stands for Automatic Voltage Regulator. It is part of a generator excitation system and is used to control alternator output voltage. A replacement should be selected against the generator and alternator specifications.",
    "sections": [
      {
        "heading": "What does an AVR do in a generator?",
        "body": "In many generators, the AVR helps regulate output voltage by controlling alternator excitation current. Exact capabilities depend on the AVR design and model, so a replacement should not be selected by appearance alone."
      },
      {
        "heading": "Why does AVR compatibility matter?",
        "body": "Regulators can differ in supply voltage, adjustment range, excitation current, voltage sensing method, dimensions and connection layout. An incompatible unit may operate incorrectly or damage the excitation system."
      },
      {
        "heading": "What information should you prepare before requesting a part?",
        "body": "Collect the generator manufacturer and model, alternator brand and model, code printed on the existing AVR, a clear photo of the rating plate and connection details."
      },
      {
        "heading": "Can an AVR be replaced without inspection?",
        "body": "No. Wiring, the excitation circuit, voltage sensing and the current regulator specifications should be checked first. Installation and adjustment should be performed by a qualified specialist."
      },
      {
        "heading": "Requesting an AVR from TBM Industrial Group",
        "body": "Send TBM sales or after-sales support the generator and alternator models and clear photos of the rating plate and existing AVR. Compatibility and availability should be confirmed before ordering."
      }
    ]
  },
  "ar": {
    "title": "ما هو AVR في مولد الديزل؟ دليل منظم الجهد الآلي",
    "description": "تعرف على وظيفة AVR في مولد الديزل والمعلومات المطلوبة لاختيار منظم الجهد والتحقق من توافق القطعة.",
    "intro": "AVR هو اختصار Automatic Voltage Regulator أي منظم الجهد الآلي. ويعد جزءاً من نظام إثارة المولد ويستخدم للتحكم في جهد خرج المولد الكهربائي. يجب اختيار القطعة البديلة وفق مواصفات المولد والآلترنيتور.",
    "sections": [
      {
        "heading": "ما وظيفة AVR في المولد؟",
        "body": "في كثير من المولدات، يساعد AVR على تنظيم جهد الخرج من خلال التحكم في تيار إثارة الآلترنيتور. وتعتمد الوظائف الدقيقة على تصميم المنظم وطرازه."
      },
      {
        "heading": "لماذا يعد توافق AVR مهماً؟",
        "body": "قد تختلف المنظمات في جهد التغذية ونطاق الضبط وتيار الإثارة وطريقة قياس الجهد والأبعاد وطريقة التوصيل. وقد يؤدي عدم التوافق إلى تشغيل غير صحيح أو تلف نظام الإثارة."
      },
      {
        "heading": "ما المعلومات المطلوبة قبل طلب القطعة؟",
        "body": "اجمع اسم الشركة المصنعة للمولد وطرازه وعلامة الآلترنيتور وطرازه والرمز المطبوع على AVR الحالي وصورة واضحة للوحة البيانات ومعلومات التوصيل."
      },
      {
        "heading": "هل يمكن استبدال AVR دون فحص؟",
        "body": "لا؛ يجب فحص الأسلاك ودائرة الإثارة وقياس الجهد ومواصفات القطعة الحالية أولاً. وينبغي أن ينفذ التركيب مختص مؤهل وفق تعليمات الشركة المصنعة."
      },
      {
        "heading": "طلب AVR من مجموعة TBM الصناعية",
        "body": "أرسل إلى المبيعات أو خدمات ما بعد البيع طراز المولد والآلترنيتور وصور لوحة البيانات وAVR الحالي. يجب تأكيد التوافق والتوفر قبل الطلب."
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

export const post3 = ({ heroImage, locale }: PostArgs): RequiredDataFromCollectionSlug<'posts'> => {
  const article = copy[locale]
  return {
    slug: 'diesel-generator-avr-guide',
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
