import { describe, expect, it } from 'vitest'

import {
  AI_TARGETS,
  AI_TARGET_BY_COLLECTION,
  AI_TARGET_BY_GLOBAL,
  AiValidationError,
  getByPath,
  setByPath,
  validateGeneratedFields,
} from '@/lib/ai/targets'

describe('AI target registry', () => {
  it('maps every editable content section to a target', () => {
    expect(AI_TARGET_BY_COLLECTION.posts).toBe('posts')
    expect(AI_TARGET_BY_COLLECTION.products).toBe('products')
    expect(AI_TARGET_BY_GLOBAL['home-page']).toBe('home-page')
    expect(AI_TARGET_BY_GLOBAL.footer).toBe('footer')
    expect(Object.keys(AI_TARGETS)).toHaveLength(8)
  })

  it('marks only draft-enabled collections as versioned', () => {
    expect(AI_TARGETS.posts.versioned).toBe(true)
    expect(AI_TARGETS.pages.versioned).toBe(true)
    expect(AI_TARGETS.videos.versioned).toBe(true)
    expect(AI_TARGETS.products.versioned).toBe(false)
    expect(AI_TARGETS['home-page'].versioned).toBe(false)
  })
})

describe('AI field validation', () => {
  it('keeps allowed fields, trims text and enforces limits', () => {
    const { values, data } = validateGeneratedFields(AI_TARGETS.products, {
      'content.title': '  استابلایزر صنعتی TBM  ',
      'content.excerpt': 'خلاصه کوتاه محصول',
      'content.metaTitle': 'x'.repeat(120),
      'content.metaDescription': 'توضیح سئو',
      slug: 'should-not-change',
      price: 120000,
    })

    expect(values['content.title']).toBe('استابلایزر صنعتی TBM')
    expect(values['content.metaTitle']).toHaveLength(70)
    expect(values.slug).toBeUndefined()
    expect(values.price).toBeUndefined()
    expect(getByPath(data, 'content.excerpt')).toBe('خلاصه کوتاه محصول')
  })

  it('rejects non-object or empty responses', () => {
    expect(() => validateGeneratedFields(AI_TARGETS.posts, 'hello')).toThrow(AiValidationError)
    expect(() => validateGeneratedFields(AI_TARGETS.posts, ['a'])).toThrow(AiValidationError)
    expect(() => validateGeneratedFields(AI_TARGETS.posts, { slug: 'x' })).toThrow(AiValidationError)
  })

  it('rejects empty strings and non-string values', () => {
    expect(() =>
      validateGeneratedFields(AI_TARGETS.footer, { description: '   ', tagline: 42 }),
    ).toThrow(AiValidationError)
  })

  it('builds text arrays and object arrays for product content', () => {
    const { data } = validateGeneratedFields(AI_TARGETS.products, {
      'content.description': ['پاراگراف اول', '  پاراگراف دوم  '],
      'content.features': ['ویژگی یک', 'ویژگی دو'],
      'content.faqs': [
        { question: 'سؤال؟', answer: 'پاسخ.', extra: 'ignored' },
        'not-an-object',
      ],
    })

    expect(getByPath(data, 'content.description')).toEqual([
      { text: 'پاراگراف اول' },
      { text: 'پاراگراف دوم' },
    ])
    expect(getByPath(data, 'content.features')).toEqual([{ text: 'ویژگی یک' }, { text: 'ویژگی دو' }])
    expect(getByPath(data, 'content.faqs')).toEqual([{ question: 'سؤال؟', answer: 'پاسخ.' }])
  })

  it('converts rich-text blocks into valid Lexical JSON', () => {
    const { data } = validateGeneratedFields(AI_TARGETS.posts, {
      content: [
        { heading: 'مقدمه', paragraphs: ['پاراگراف اول', 'پاراگراف دوم'] },
        { paragraphs: ['نتیجه‌گیری'] },
      ],
    })

    const root = getByPath(data, 'content.root') as { children: Array<{ type: string }> }
    expect(root.children.map((node) => node.type)).toEqual([
      'heading',
      'paragraph',
      'paragraph',
      'paragraph',
    ])
  })

  it('drops malformed rich-text blocks instead of storing them', () => {
    const { data } = validateGeneratedFields(AI_TARGETS.posts, {
      content: [{ heading: 'x', paragraphs: [] }, 'bad', { paragraphs: ['ok'] }],
    })
    const root = getByPath(data, 'content.root') as { children: Array<{ type: string }> }
    expect(root.children).toHaveLength(1)
  })
})

describe('dot-path helpers', () => {
  it('builds and reads nested objects', () => {
    const target: Record<string, unknown> = {}
    setByPath(target, 'hero.meta.title', 'TBM')
    expect(getByPath(target, 'hero.meta.title')).toBe('TBM')
    expect(getByPath(target, 'hero.meta')).toEqual({ title: 'TBM' })
    expect(getByPath(target, 'missing.path')).toBeUndefined()
  })
})
