import { describe, expect, it } from 'vitest'

import { buildFallbackReply } from '@/lib/advisor/fallback'

const phones = {
  tehran: '021 8870 0280',
  salesPrimary: '0905 863 0442',
  afterSales: '0992 554 2114',
  emergency: '0912 074 5215',
}

describe('AI chat quick-guide fallback', () => {
  it('routes a Persian stabilizer request to stabilizer guidance and support numbers', () => {
    const reply = buildFallbackReply({
      locale: 'fa',
      intent: 'product_selection',
      messages: [{ role: 'user', content: 'سلام، برای خانه استابلایزر می‌خواهم' }],
    })
    expect(reply).toContain('استابلایزر')
    expect(reply).toContain(phones.tehran)
    expect(reply).toContain(phones.salesPrimary)
    expect(reply).toContain(phones.afterSales)
    expect(reply).not.toContain('محافظ برق در برابر ولتاژ غیرمجاز')
  })

  it('does not misclassify the generic product-selection prompt as a protector request', () => {
    const reply = buildFallbackReply({
      locale: 'fa',
      intent: 'product_selection',
      messages: [
        {
          role: 'user',
          content:
            'می‌خواهم با توجه به نیاز و شرایط واقعی مصرف، محصول مناسب TBM را انتخاب کنم. لطفاً با یک سؤال مرتبط شروع کنید.',
        },
      ],
    })
    expect(reply).toContain('به کدام محصول یا خدمات نیاز دارید')
    expect(reply).not.toContain('محافظ برق در برابر ولتاژ غیرمجاز')
  })

  it('answers price questions with a sales-routing message instead of inventing a price', () => {
    const reply = buildFallbackReply({
      locale: 'en',
      intent: 'price_quote',
      messages: [{ role: 'user', content: 'How much is a 10kVA UPS?' }],
    })
    expect(reply).toMatch(/Prices and availability depend on the model/i)
    expect(reply).toContain(phones.salesPrimary)
    expect(reply).not.toMatch(/\$\d/)
  })

  it('includes after-sales and warranty guidance for service questions', () => {
    const reply = buildFallbackReply({
      locale: 'fa',
      intent: 'after_sales',
      messages: [{ role: 'user', content: 'دستگاه UPS من خطا می‌دهد و گارانتی دارد' }],
    })
    expect(reply).toContain('خدمات پس از فروش')
    expect(reply).toContain('/fa/warranty')
    expect(reply).toContain(phones.afterSales)
  })

  it('adds emergency support for urgent outage messages', () => {
    const reply = buildFallbackReply({
      locale: 'fa',
      intent: 'power_problem',
      messages: [{ role: 'user', content: 'قطعی کامل برق دارم و فوری است' }],
    })
    expect(reply).toContain(phones.emergency)
  })

  it('returns a short continuation with support lines after an interrupted AI stream', () => {
    const reply = buildFallbackReply({
      locale: 'ar',
      intent: 'product_selection',
      messages: [{ role: 'user', content: 'أريد اختيار مثبت جهد' }],
      continuation: true,
    })
    expect(reply).toContain(phones.tehran)
    expect(reply).not.toContain('الدليل السريع من TBM')
  })
})
