export type AiTargetKey =
  | 'posts'
  | 'pages'
  | 'products'
  | 'presentations'
  | 'videos'
  | 'site-pages'
  | 'home-page'
  | 'footer'

export type AiFieldSpec =
  | {
      kind: 'text'
      path: string
      label: { fa: string; en: string; ar: string }
      maxLength: number
    }
  | {
      kind: 'textArray'
      path: string
      label: { fa: string; en: string; ar: string }
      maxItems: number
      maxLength: number
      itemKey?: string
    }
  | {
      kind: 'objectArray'
      path: string
      label: { fa: string; en: string; ar: string }
      maxItems: number
      fields: Array<{ name: string; maxLength: number }>
    }
  | {
      kind: 'richText'
      path: string
      label: { fa: string; en: string; ar: string }
      maxSections: number
    }

export type AiTargetSpec = {
  key: AiTargetKey
  kind: 'collection' | 'global'
  slug: string
  versioned: boolean
  label: { fa: string; en: string; ar: string }
  fields: AiFieldSpec[]
  contextPaths: string[]
}

const field = (
  path: string,
  fa: string,
  en: string,
  ar: string,
  maxLength: number,
): AiFieldSpec => ({ kind: 'text', path, label: { fa, en, ar }, maxLength })

const textArray = (
  path: string,
  fa: string,
  en: string,
  ar: string,
  maxItems: number,
  maxLength: number,
  itemKey = 'text',
): AiFieldSpec => ({ kind: 'textArray', path, label: { fa, en, ar }, maxItems, maxLength, itemKey })

const objectArray = (
  path: string,
  fa: string,
  en: string,
  ar: string,
  maxItems: number,
  fields: Array<{ name: string; maxLength: number }>,
): AiFieldSpec => ({ kind: 'objectArray', path, label: { fa, en, ar }, maxItems, fields })

const richText = (
  path: string,
  fa: string,
  en: string,
  ar: string,
  maxSections: number,
): AiFieldSpec => ({ kind: 'richText', path, label: { fa, en, ar }, maxSections })

export const AI_TARGETS: Record<AiTargetKey, AiTargetSpec> = {
  posts: {
    key: 'posts',
    kind: 'collection',
    slug: 'posts',
    versioned: true,
    label: { fa: 'مقاله', en: 'Article', ar: 'مقال' },
    fields: [
      field('title', 'عنوان', 'Title', 'العنوان', 120),
      field('meta.title', 'عنوان سئو', 'SEO title', 'عنوان SEO', 70),
      field('meta.description', 'توضیح سئو', 'SEO description', 'وصف SEO', 160),
      richText('content', 'متن مقاله', 'Article body', 'نص المقال', 6),
    ],
    contextPaths: ['title', 'slug', 'meta.title', 'meta.description'],
  },
  pages: {
    key: 'pages',
    kind: 'collection',
    slug: 'pages',
    versioned: true,
    label: { fa: 'صفحه', en: 'Page', ar: 'صفحة' },
    fields: [
      field('title', 'عنوان', 'Title', 'العنوان', 120),
      field('meta.title', 'عنوان سئو', 'SEO title', 'عنوان SEO', 70),
      field('meta.description', 'توضیح سئو', 'SEO description', 'وصف SEO', 160),
    ],
    contextPaths: ['title', 'slug', 'meta.title', 'meta.description'],
  },
  products: {
    key: 'products',
    kind: 'collection',
    slug: 'products',
    versioned: false,
    label: { fa: 'محصول', en: 'Product', ar: 'منتج' },
    fields: [
      field('content.title', 'نام محصول', 'Product name', 'اسم المنتج', 120),
      field('content.excerpt', 'خلاصه محصول', 'Short summary', 'ملخص قصير', 300),
      field('content.metaTitle', 'عنوان سئو', 'SEO title', 'عنوان SEO', 70),
      field('content.metaDescription', 'توضیح سئو', 'SEO description', 'وصف SEO', 160),
      textArray('content.description', 'پاراگراف‌های توضیحات', 'Description paragraphs', 'فقرات الوصف', 6, 700),
      textArray('content.features', 'ویژگی‌های کلیدی', 'Key features', 'الميزات الرئيسية', 8, 160),
      textArray('content.applications', 'کاربردها', 'Applications', 'التطبيقات', 8, 160),
      objectArray('content.faqs', 'پرسش‌های متداول', 'FAQs', 'الأسئلة الشائعة', 6, [
        { name: 'question', maxLength: 200 },
        { name: 'answer', maxLength: 500 },
      ]),
    ],
    contextPaths: ['slug', 'content.title', 'content.category', 'content.excerpt'],
  },
  presentations: {
    key: 'presentations',
    kind: 'collection',
    slug: 'presentations',
    versioned: false,
    label: { fa: 'ارائه', en: 'Presentation', ar: 'عرض' },
    fields: [
      field('title', 'عنوان ارائه', 'Presentation title', 'عنوان العرض', 120),
      field('description', 'توضیح کوتاه', 'Short description', 'وصف قصير', 300),
    ],
    contextPaths: ['title', 'slug', 'description'],
  },
  videos: {
    key: 'videos',
    kind: 'collection',
    slug: 'videos',
    versioned: true,
    label: { fa: 'ویدیو', en: 'Video', ar: 'فيديو' },
    fields: [
      field('title', 'عنوان ویدیو', 'Video title', 'عنوان الفيديو', 120),
      field('description', 'توضیح ویدیو', 'Video description', 'وصف الفيديو', 500),
    ],
    contextPaths: ['title', 'slug', 'description', 'duration', 'aspectRatio'],
  },
  'site-pages': {
    key: 'site-pages',
    kind: 'collection',
    slug: 'site-pages',
    versioned: false,
    label: { fa: 'صفحه سایت', en: 'Website page', ar: 'صفحة الموقع' },
    fields: [
      field('content.title', 'عنوان صفحه', 'Page title', 'عنوان الصفحة', 120),
      field('content.intro', 'مقدمه', 'Introduction', 'مقدمة', 300),
      field('content.metaTitle', 'عنوان سئو', 'SEO title', 'عنوان SEO', 70),
      field('content.metaDescription', 'توضیح سئو', 'SEO description', 'وصف SEO', 160),
      textArray('content.introBody', 'پاراگراف‌های مقدمه', 'Introduction paragraphs', 'فقرات المقدمة', 5, 600),
      objectArray('content.highlights', 'نکات کلیدی', 'Highlights', 'النقاط البارزة', 6, [
        { name: 'title', maxLength: 120 },
        { name: 'description', maxLength: 300 },
      ]),
      objectArray('content.benefits', 'مزیت‌ها', 'Benefits', 'الفوائد', 6, [
        { name: 'title', maxLength: 120 },
        { name: 'description', maxLength: 300 },
      ]),
      objectArray('content.faqs', 'پرسش‌های متداول', 'FAQs', 'الأسئلة الشائعة', 6, [
        { name: 'question', maxLength: 200 },
        { name: 'answer', maxLength: 500 },
      ]),
    ],
    contextPaths: ['slug', 'pageType', 'content.title', 'content.intro'],
  },
  'home-page': {
    key: 'home-page',
    kind: 'global',
    slug: 'home-page',
    versioned: false,
    label: { fa: 'صفحه اصلی', en: 'Homepage', ar: 'الصفحة الرئيسية' },
    fields: [
      field('hero.title', 'تیتر اصلی', 'Hero heading', 'العنوان الرئيسي', 90),
      field('hero.description', 'توضیح تیتر', 'Hero description', 'وصف العنوان', 300),
      field('hero.metaTitle', 'عنوان سئو', 'SEO title', 'عنوان SEO', 70),
      field('hero.metaDescription', 'توضیح سئو', 'SEO description', 'وصف SEO', 160),
      field('products.title', 'تیتر بخش محصولات', 'Products section title', 'عنوان قسم المنتجات', 90),
      field('products.description', 'توضیح بخش محصولات', 'Products description', 'وصف المنتجات', 300),
      field('about.title', 'تیتر درباره ما', 'About section title', 'عنوان قسم من نحن', 90),
      field('services.title', 'تیتر خدمات', 'Services section title', 'عنوان قسم الخدمات', 90),
      field('contact.title', 'تیتر تماس', 'Contact section title', 'عنوان قسم الاتصال', 90),
      field('contact.description', 'توضیح تماس', 'Contact description', 'وصف الاتصال', 250),
      textArray('about.paragraphs', 'پاراگراف‌های درباره ما', 'About paragraphs', 'فقرات من نحن', 4, 600),
      objectArray('services.items', 'خدمات', 'Services', 'الخدمات', 6, [
        { name: 'title', maxLength: 120 },
        { name: 'description', maxLength: 300 },
      ]),
      textArray('hero.trust', 'پیام‌های اعتماد', 'Trust messages', 'رسائل الثقة', 5, 120),
    ],
    contextPaths: ['hero.title', 'hero.description', 'products.title', 'about.title'],
  },
  footer: {
    key: 'footer',
    kind: 'global',
    slug: 'footer',
    versioned: false,
    label: { fa: 'فوتر', en: 'Footer', ar: 'التذييل' },
    fields: [
      field('description', 'توضیح فوتر', 'Footer description', 'وصف التذييل', 300),
      field('tagline', 'شعار فوتر', 'Footer tagline', 'شعار التذييل', 120),
    ],
    contextPaths: ['description', 'tagline'],
  },
}

export const AI_TARGET_BY_COLLECTION: Partial<Record<string, AiTargetKey>> = {
  posts: 'posts',
  pages: 'pages',
  products: 'products',
  presentations: 'presentations',
  videos: 'videos',
  'site-pages': 'site-pages',
}

export const AI_TARGET_BY_GLOBAL: Partial<Record<string, AiTargetKey>> = {
  'home-page': 'home-page',
  footer: 'footer',
}

export const isAiTargetKey = (value: unknown): value is AiTargetKey =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(AI_TARGETS, value)

/** Dot-path setter used to build the partial update payload. */
export const setByPath = (target: Record<string, unknown>, path: string, value: unknown) => {
  const parts = path.split('.')
  let cursor = target
  for (const part of parts.slice(0, -1)) {
    const next = cursor[part]
    if (!next || typeof next !== 'object' || Array.isArray(next)) cursor[part] = {}
    cursor = cursor[part] as Record<string, unknown>
  }
  cursor[parts[parts.length - 1]] = value
}

export const getByPath = (source: unknown, path: string): unknown => {
  let cursor: unknown = source
  for (const part of path.split('.')) {
    if (!cursor || typeof cursor !== 'object' || Array.isArray(cursor)) return undefined
    cursor = (cursor as Record<string, unknown>)[part]
  }
  return cursor
}

export type ValidatedAiFields = {
  values: Record<string, unknown>
  data: Record<string, unknown>
}

export class AiValidationError extends Error {}

const cleanText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

type RichTextBlock = { heading?: string; paragraphs: string[] }

const textNode = (text: string) => ({
  mode: 'normal',
  text,
  type: 'text',
  style: '',
  detail: 0,
  format: 0,
  version: 1,
})

const paragraphNode = (text: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  children: [textNode(text)],
  direction: null,
  textStyle: '',
  textFormat: 0,
})

const headingNode = (text: string) => ({
  type: 'heading',
  tag: 'h2',
  format: '',
  indent: 0,
  version: 1,
  children: [textNode(text)],
  direction: null,
})

/**
 * Converts validated heading/paragraph blocks into Payload Lexical JSON. The
 * model never supplies raw editor JSON, so malformed nodes cannot reach the DB.
 */
export const blocksToLexical = (blocks: RichTextBlock[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: null,
    children: blocks.flatMap((block) => [
      ...(block.heading ? [headingNode(block.heading)] : []),
      ...block.paragraphs.map(paragraphNode),
    ]),
  },
})

const readRichTextBlocks = (raw: unknown, maxSections: number): RichTextBlock[] | null => {
  if (!Array.isArray(raw)) return null
  const blocks: RichTextBlock[] = []
  for (const item of raw.slice(0, maxSections)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    const heading = cleanText(record.heading, 180)
    const paragraphs = Array.isArray(record.paragraphs)
      ? record.paragraphs
          .map((entry) => cleanText(entry, 900))
          .filter(Boolean)
          .slice(0, 4)
      : []
    if (!paragraphs.length) continue
    blocks.push({ ...(heading ? { heading } : {}), paragraphs })
  }
  return blocks.length ? blocks : null
}

/**
 * Accepts only whitelisted text/array/rich-text paths, trims them and enforces
 * limits. Unknown keys, relations, media, prices and structural fields are
 * rejected so the model cannot change anything outside the editorial scope.
 */
export const validateGeneratedFields = (
  spec: AiTargetSpec,
  raw: unknown,
): ValidatedAiFields => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new AiValidationError('The AI response was not a JSON object.')
  }

  const record = raw as Record<string, unknown>
  const values: Record<string, unknown> = {}
  const data: Record<string, unknown> = {}

  for (const fieldSpec of spec.fields) {
    const rawValue = record[fieldSpec.path]

    if (fieldSpec.kind === 'text') {
      const text = cleanText(rawValue, fieldSpec.maxLength)
      if (!text) continue
      values[fieldSpec.path] = text
      setByPath(data, fieldSpec.path, text)
      continue
    }

    if (fieldSpec.kind === 'textArray') {
      if (!Array.isArray(rawValue)) continue
      const items = rawValue
        .map((item) => cleanText(item, fieldSpec.maxLength))
        .filter(Boolean)
        .slice(0, fieldSpec.maxItems)
      if (!items.length) continue
      const key = fieldSpec.itemKey || 'text'
      values[fieldSpec.path] = items
      setByPath(data, fieldSpec.path, items.map((text) => ({ [key]: text })))
      continue
    }

    if (fieldSpec.kind === 'objectArray') {
      if (!Array.isArray(rawValue)) continue
      const items: Array<Record<string, string>> = []
      for (const item of rawValue.slice(0, fieldSpec.maxItems)) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) continue
        const entry: Record<string, string> = {}
        for (const sub of fieldSpec.fields) {
          const text = cleanText((item as Record<string, unknown>)[sub.name], sub.maxLength)
          if (text) entry[sub.name] = text
        }
        if (Object.keys(entry).length) items.push(entry)
      }
      if (!items.length) continue
      values[fieldSpec.path] = items
      setByPath(data, fieldSpec.path, items)
      continue
    }

    const blocks = readRichTextBlocks(rawValue, fieldSpec.maxSections)
    if (!blocks) continue
    values[fieldSpec.path] = blocks
    setByPath(data, fieldSpec.path, blocksToLexical(blocks))
  }

  if (!Object.keys(values).length) {
    throw new AiValidationError('The AI response did not include any allowed fields.')
  }

  return { values, data }
}
