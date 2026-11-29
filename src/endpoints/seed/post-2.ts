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
    "title": "تفاوت استابلایزر و UPS چیست؟ راهنمای انتخاب برای تجهیزات حساس",
    "description": "تفاوت عملکرد استابلایزر و UPS، کاربرد هرکدام و اطلاعات موردنیاز برای انتخاب راهکار برق تجهیزات حساس.",
    "intro": "استابلایزر و UPS هر دو در بهبود شرایط تغذیه الکتریکی نقش دارند، اما وظیفه اصلی آن‌ها یکسان نیست. شناخت تفاوت این دو به انتخاب راهکار مناسب برای دستگاه‌ها و شرایط برق محل کمک می‌کند.",
    "sections": [
      {
        "heading": "استابلایزر چه کاری انجام می‌دهد؟",
        "body": "استابلایزر برای تنظیم و تثبیت ولتاژ برق ورودی استفاده می‌شود. محدوده ورودی، ظرفیت، دقت و فناوری تنظیم باید از مشخصات هر مدل بررسی شود."
      },
      {
        "heading": "UPS چه وظیفه‌ای دارد؟",
        "body": "UPS انرژی را در باتری یا سامانه ذخیره خود نگه می‌دارد تا هنگام قطع برق، بار متصل برای مدت مشخصی از آن استفاده کند. مدت پشتیبانی به توان مصرفی، ظرفیت و سلامت باتری و شرایط کار بستگی دارد."
      },
      {
        "heading": "چه زمانی استابلایزر مناسب‌تر است؟",
        "body": "اگر مسئله اصلی نوسان یا افت ولتاژ شبکه باشد و در زمان قطع برق نیازی به ادامه کار مصرف‌کننده وجود نداشته باشد، بررسی استابلایزر می‌تواند منطقی باشد. نوع بار باید با مشخصات دستگاه تطبیق داده شود."
      },
      {
        "heading": "چه زمانی به UPS نیاز داریم؟",
        "body": "برای تجهیزاتی که هنگام قطع برق باید روشن بمانند یا فرصت خاموش‌سازی کنترل‌شده لازم دارند، UPS می‌تواند راهکار مناسب‌تری باشد. مدت پشتیبانی موردنیاز باید پیش از انتخاب مشخص شود."
      },
      {
        "heading": "آیا می‌توان از هر دو تجهیز استفاده کرد؟",
        "body": "در بعضی سامانه‌ها تثبیت ولتاژ و برق پشتیبان دو نیاز جداگانه‌اند و ممکن است ترکیب تجهیزات مطرح شود. سازگاری الکتریکی، ترتیب اتصال، ظرفیت هر دستگاه و توصیه سازنده باید توسط کارشناس بررسی شود."
      },
      {
        "heading": "برای مشاوره چه اطلاعاتی آماده کنیم؟",
        "body": "فهرست مصرف‌کننده‌ها، توان و جریان، نوع برق، حساسیت تجهیزات، مدت زمان پشتیبانی موردنیاز و وضعیت ولتاژ محل را آماده کنید تا بتوان نیاز را دقیق‌تر بررسی کرد."
      }
    ]
  },
  "en": {
    "title": "Stabilizer vs UPS: Choosing Power Protection for Sensitive Equipment",
    "description": "Understand the difference between a voltage stabilizer and a UPS, their applications and the information needed to select a suitable power solution.",
    "intro": "Voltage stabilizers and UPS systems both support better power conditions, but their primary functions differ. Understanding the distinction helps select a solution that matches the equipment and site conditions.",
    "sections": [
      {
        "heading": "What does a voltage stabilizer do?",
        "body": "A stabilizer regulates incoming voltage. Input range, capacity, accuracy and regulation technology should be checked in the specifications of the selected model."
      },
      {
        "heading": "What does a UPS do?",
        "body": "A UPS stores energy in batteries or another storage system so connected equipment can continue operating for a defined period when mains power fails. Runtime depends on load demand, battery capacity and condition."
      },
      {
        "heading": "When may a stabilizer be the right choice?",
        "body": "If the main issue is voltage fluctuation or low voltage and the load does not need to keep running during an outage, a stabilizer may be worth considering. The load must match the device specifications."
      },
      {
        "heading": "When is a UPS needed?",
        "body": "A UPS may be more suitable for equipment that must remain powered during an outage or needs time for a controlled shutdown. Required runtime should be determined before selection."
      },
      {
        "heading": "Can both devices be used together?",
        "body": "Some systems have separate requirements for voltage regulation and backup power, so a combination may be considered. Compatibility, connection order, device capacity and manufacturer guidance should be reviewed by a specialist."
      },
      {
        "heading": "What should you prepare for a consultation?",
        "body": "Prepare the equipment list, power and current demand, supply phase, equipment sensitivity, target backup time and site voltage conditions."
      }
    ]
  },
  "ar": {
    "title": "ما الفرق بين مثبت الجهد ونظام UPS؟ دليل حماية المعدات الحساسة",
    "description": "تعرف على الفرق بين مثبت الجهد ونظام UPS واستخدامات كل منهما والمعلومات المطلوبة لاختيار حل طاقة مناسب.",
    "intro": "يساعد كل من مثبت الجهد ونظام UPS في تحسين ظروف التغذية الكهربائية، لكن الوظيفة الأساسية لكل منهما مختلفة. ويساعد فهم الفرق في اختيار الحل المناسب للمعدات وظروف الموقع.",
    "sections": [
      {
        "heading": "ما وظيفة مثبت الجهد؟",
        "body": "يستخدم مثبت الجهد لتنظيم جهد التغذية الداخلة. يجب مراجعة نطاق الإدخال والسعة والدقة وتقنية التنظيم في مواصفات الطراز."
      },
      {
        "heading": "ما وظيفة نظام UPS؟",
        "body": "يخزن نظام UPS الطاقة في البطاريات أو نظام تخزين آخر حتى تتمكن المعدات المتصلة من مواصلة العمل لمدة محددة عند انقطاع الكهرباء. وتعتمد مدة التشغيل على الحمل وسعة البطارية وحالتها."
      },
      {
        "heading": "متى يكون مثبت الجهد مناسباً؟",
        "body": "إذا كانت المشكلة الأساسية هي تغير الجهد أو انخفاضه، ولم تكن هناك حاجة إلى استمرار تشغيل الحمل عند الانقطاع، فقد يكون مثبت الجهد خياراً مناسباً. ويجب مطابقة نوع الحمل مع مواصفات الجهاز."
      },
      {
        "heading": "متى نحتاج إلى UPS؟",
        "body": "قد يكون نظام UPS أنسب للمعدات التي يجب أن تستمر في العمل عند انقطاع الكهرباء أو تحتاج إلى وقت للإيقاف المنظم. يجب تحديد مدة التشغيل الاحتياطي قبل الاختيار."
      },
      {
        "heading": "هل يمكن استخدام الجهازين معاً؟",
        "body": "في بعض الأنظمة توجد حاجة مستقلة لتنظيم الجهد والطاقة الاحتياطية. ينبغي أن يراجع المختص التوافق الكهربائي وترتيب التوصيل وسعة كل جهاز وتوصيات الشركة المصنعة."
      },
      {
        "heading": "ما المعلومات المطلوبة للاستشارة؟",
        "body": "جهّز قائمة المعدات والقدرة والتيار ونظام التغذية وحساسية الأجهزة ومدة الدعم المطلوبة وظروف الجهد في الموقع."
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

export const post2 = ({ heroImage, locale }: PostArgs): RequiredDataFromCollectionSlug<'posts'> => {
  const article = copy[locale]
  return {
    slug: 'stabilizer-vs-ups',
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
