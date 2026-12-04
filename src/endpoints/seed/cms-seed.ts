import type { Payload } from 'payload'
import type { Locale } from '@/i18n/routing'
import { homeContent, homeImages } from '@/data/home-content'
import { faqContent } from '@/data/faq-content'
import { contactContent } from '@/data/contact-content'
import { marketingPages, productCatalog } from '@/data/marketing'
import { normalizeOfficialStartYearValue } from '@/utilities/normalizeOfficialStartYear'

const locales: Locale[] = ['fa', 'en', 'ar']

type SeedGlobalDoc = {
  hero?: Record<string, unknown> | null
  about?: Record<string, unknown> | null
  stats?: unknown
  navItems?: unknown[] | null
  description?: string | null
  address?: string | null
  tagline?: string | null
}
type SeedPageDoc = {
  id: string | number
  content?: Record<string, unknown> | null
}
type CMSSeedAPI = {
  find: (args: {
    collection: 'site-pages' | 'products'
    depth: 0
    limit: 1
    locale: Locale
    fallbackLocale: false
    overrideAccess: true
    pagination: false
    where: { slug: { equals: string } }
  }) => Promise<{ docs: SeedPageDoc[] }>
  update: (args: {
    collection: 'site-pages' | 'products'
    id: string | number
    locale: Locale
    overrideAccess: true
    data: Record<string, unknown>
  }) => Promise<unknown>
  create: (args: {
    collection: 'site-pages' | 'products'
    locale: Locale
    overrideAccess: true
    data: Record<string, unknown>
  }) => Promise<unknown>
  findGlobal: (args: {
    slug: 'home-page' | 'header' | 'footer'
    depth: 0
    locale: Locale
    fallbackLocale: false
    overrideAccess: true
  }) => Promise<SeedGlobalDoc>
  updateGlobal: (args: {
    slug: 'home-page' | 'header' | 'footer'
    locale: Locale
    overrideAccess: true
    data: Record<string, unknown>
  }) => Promise<unknown>
}

type PageDefinition = {
  slug: string
  type: 'marketing' | 'faq' | 'contact'
  build: (locale: Locale) => Record<string, unknown>
}

const rows = (items: string[]) => items.map((text) => ({ text }))

const toMarketingContent = (data: (typeof marketingPages)['fa']['about']) => ({
  eyebrow: data.eyebrow,
  title: data.title,
  intro: data.intro,
  image: data.image,
  primaryCta: data.primaryCta,
  secondaryCta: data.secondaryCta,
  introTitle: data.introTitle,
  introBody: rows(data.introBody),
  highlights: data.highlights,
  cardsTitle: data.cardsTitle,
  cardsIntro: data.cardsIntro,
  cards: data.cards,
  closingTitle: data.closingTitle,
  closingText: data.closingText,
  faqTitle: data.faqTitle || '',
  faqs: data.faqs || [],
})

const toFAQContent = (locale: Locale) => {
  const data = faqContent[locale]
  return {
    eyebrow: data.eyebrow,
    title: data.title,
    intro: data.intro,
    homeLabel: data.home,
    faqGroups: data.groups,
    ctaTitle: data.cta,
    ctaText: data.ctaText,
    ctaLabel: data.contact,
  }
}

const toContactContent = (locale: Locale) => {
  const data = contactContent[locale]
  return {
    eyebrow: data.eyebrow,
    title: data.title,
    intro: data.intro,
    homeLabel: data.home,
    benefits: data.benefits,
    waysEyebrow: data.waysEyebrow,
    waysTitle: data.waysTitle,
    email: data.email,
    phone: data.phone,
    fax: data.fax,
    sellers: data.sellers,
    afterSales: data.afterSales,
    emergency: data.emergency,
    headOffice: data.headOffice,
    address: data.address,
    contactDetails: {
      emailMain: data.emailAddresses.main,
      emailSales: data.emailAddresses.sales,
      emailManager: data.emailAddresses.manager,
      phoneTehran: data.phoneNumbers.tehran,
      phoneDezful: data.phoneNumbers.dezful,
      phoneFax: data.phoneNumbers.fax,
      phoneSalesPrimary: data.phoneNumbers.salesPrimary,
      phoneSalesSecondary: data.phoneNumbers.salesSecondary,
      phoneAfterSales: data.phoneNumbers.afterSales,
      phoneEmergency: data.phoneNumbers.emergency,
    },
    mapTitle: data.mapTitle,
    mapCta: data.mapCta,
    requestEyebrow: data.requestEyebrow,
    requestTitle: data.requestTitle,
    requestText: data.requestText,
    formSideTitle: data.formSideTitle,
    formSideItems: data.formSideItems,
    facts: data.facts,
    faqEyebrow: data.faqEyebrow,
    faqTitle: data.faqTitle,
    contactFaq: data.faq,
    ctaTitle: data.ctaTitle,
    ctaText: data.ctaText,
    ctaLabel: data.ctaLabel,
  }
}

const toHomeGlobal = (locale: Locale) => {
  const data = homeContent[locale]
  return {
    hero: {
      eyebrow: data.eyebrow,
      title: data.title,
      description: data.description,
      heroImage: homeImages.hero,
      primaryCta: data.primaryCta,
      secondaryCta: data.secondaryCta,
    },
    trust: rows(data.trust),
    products: {
      eyebrow: data.productsEyebrow,
      title: data.productsTitle,
      description: data.productsDescription,
      items: data.products,
    },
    about: {
      eyebrow: data.aboutEyebrow,
      title: data.aboutTitle,
      image: homeImages.panel,
      paragraphs: rows(data.aboutText),
    },
    stats: data.stats,
    sectors: {
      eyebrow: data.sectorsEyebrow,
      title: data.sectorsTitle,
      items: data.sectors,
    },
    services: {
      eyebrow: data.servicesEyebrow,
      title: data.servicesTitle,
      items: data.services,
    },
    contact: {
      eyebrow: data.contactEyebrow,
      title: data.contactTitle,
      description: data.contactText,
      button: data.contactCta,
      address: data.address,
      emailLabel: data.emailLabel,
      phoneLabel: data.phoneLabel,
      aboutLink: data.aboutLink,
      viewAll: data.viewAll,
      formTitle: data.formTitle,
      formText: data.formText,
    },
  }
}

const navByLocale: Record<Locale, { label: string; url: string }[]> = {
  fa: [
    { label: 'صفحه اصلی', url: '/' }, { label: 'محصولات', url: '/products' },
    { label: 'خدمات تخصصی', url: '/services' }, { label: 'حوزه‌های کاربرد', url: '/applications' },
    { label: 'درباره ما', url: '/about' }, { label: 'مقالات', url: '/posts' },
    { label: 'پرسش‌های متداول', url: '/faq' }, { label: 'تماس با ما', url: '/contact' },
  ],
  en: [
    { label: 'Home', url: '/' }, { label: 'Products', url: '/products' },
    { label: 'Services', url: '/services' }, { label: 'Applications', url: '/applications' },
    { label: 'About us', url: '/about' }, { label: 'Articles', url: '/posts' },
    { label: 'FAQ', url: '/faq' }, { label: 'Contact', url: '/contact' },
  ],
  ar: [
    { label: 'الرئيسية', url: '/' }, { label: 'المنتجات', url: '/products' },
    { label: 'الخدمات الفنية', url: '/services' }, { label: 'مجالات الاستخدام', url: '/applications' },
    { label: 'من نحن', url: '/about' }, { label: 'المقالات', url: '/posts' },
    { label: 'الأسئلة الشائعة', url: '/faq' }, { label: 'اتصل بنا', url: '/contact' },
  ],
}

const footerByLocale: Record<Locale, { description: string; address: string; tagline: string }> = {
  fa: {
    description: 'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات تخصصی برق، استابلایزر، UPS و راهکارهای برق صنعتی.',
    address: 'خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    tagline: 'راهکارهای تخصصی برق و الکترونیک قدرت',
  },
  en: {
    description: 'TBM Industrial Group designs and manufactures power electronics equipment and supplies specialized electrical components, voltage stabilizers, UPS systems and industrial power solutions.',
    address: 'No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran',
    tagline: 'Industrial power and power electronics solutions',
  },
  ar: {
    description: 'مجموعة TBM الصناعية تصمم وتصنع معدات إلكترونيات القدرة وتورد المكونات الكهربائية المتخصصة ومثبتات الجهد وأنظمة UPS وحلول الطاقة الصناعية.',
    address: 'رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران',
    tagline: 'حلول الطاقة الصناعية وإلكترونيات القدرة',
  },
}

export async function seedEditableWebsiteContent(payload: Payload) {
  const cms = payload as unknown as CMSSeedAPI

  payload.logger.info('Syncing editable website pages and products into Payload CMS...')

  const pageDefinitions: PageDefinition[] = [
    { slug: 'about', type: 'marketing', build: (locale: Locale) => toMarketingContent(marketingPages[locale].about) },
    { slug: 'products', type: 'marketing', build: (locale: Locale) => toMarketingContent(marketingPages[locale].products) },
    { slug: 'services', type: 'marketing', build: (locale: Locale) => toMarketingContent(marketingPages[locale].services) },
    { slug: 'applications', type: 'marketing', build: (locale: Locale) => toMarketingContent(marketingPages[locale].projects) },
    { slug: 'faq', type: 'faq', build: toFAQContent },
    { slug: 'contact', type: 'contact', build: toContactContent },
  ]

  for (const page of pageDefinitions) {
    for (const locale of locales) {
      const result = await cms.find({
        collection: 'site-pages',
        depth: 0,
        limit: 1,
        locale,
        fallbackLocale: false,
        overrideAccess: true,
        pagination: false,
        where: { slug: { equals: page.slug } },
      })
      const existing = result.docs[0]
      const existingTitle = existing?.content?.title
      if (typeof existingTitle === 'string' && existingTitle.trim()) {
        if (page.slug === 'about' && existing?.content) {
          const normalizedContent = normalizeOfficialStartYearValue(existing.content, locale) as Record<string, unknown>
          if (JSON.stringify(normalizedContent) !== JSON.stringify(existing.content)) {
            await cms.update({
              collection: 'site-pages',
              id: existing.id,
              locale,
              overrideAccess: true,
              data: { slug: page.slug, pageType: page.type, content: normalizedContent },
            })
          }
        }
        continue
      }

      const data = { slug: page.slug, pageType: page.type, content: page.build(locale) }
      if (existing) {
        await cms.update({ collection: 'site-pages', id: existing.id, locale, overrideAccess: true, data })
      } else {
        await cms.create({ collection: 'site-pages', locale, overrideAccess: true, data })
      }
    }
  }

  payload.logger.info('Syncing localized product catalog...')

  const productSlugs = [...new Set(productCatalog.fa.map((product) => product.slug))]
  for (const slug of productSlugs) {
    const sortOrder = productSlugs.indexOf(slug)
    for (const locale of locales) {
      const product = productCatalog[locale].find((item) => item.slug === slug)
      if (!product) continue

      const result = await cms.find({
        collection: 'products',
        depth: 0,
        limit: 1,
        locale,
        fallbackLocale: false,
        overrideAccess: true,
        pagination: false,
        where: { slug: { equals: slug } },
      })
      const existing = result.docs[0]
      const existingTitle = existing?.content?.title
      if (typeof existingTitle === 'string' && existingTitle.trim()) continue

      const data = {
        slug,
        sortOrder,
        isActive: true,
        content: {
          title: product.title,
          category: product.category,
          excerpt: product.excerpt,
          description: rows(product.description),
          image: product.image,
          features: rows(product.features),
          applications: rows(product.applications),
          faqs: product.faqs,
        },
      }

      if (existing) {
        await cms.update({ collection: 'products', id: existing.id, locale, overrideAccess: true, data })
      } else {
        await cms.create({ collection: 'products', locale, overrideAccess: true, data })
      }
    }
  }

  payload.logger.info('Syncing homepage global in all languages...')

  for (const locale of locales) {
    const home = await cms.findGlobal({
      slug: 'home-page',
      depth: 0,
      locale,
      fallbackLocale: false,
      overrideAccess: true,
    })
    if (typeof home?.hero?.title === 'string' && home.hero.title.trim()) {
      const currentCopy = { hero: home.hero, about: home.about, stats: home.stats }
      const normalizedCopy = normalizeOfficialStartYearValue(currentCopy, locale) as Record<string, unknown>
      if (JSON.stringify(normalizedCopy) !== JSON.stringify(currentCopy)) {
        await cms.updateGlobal({
          slug: 'home-page',
          locale,
          overrideAccess: true,
          data: normalizedCopy,
        })
      }
      continue
    }

    await cms.updateGlobal({
      slug: 'home-page',
      locale,
      overrideAccess: true,
      data: toHomeGlobal(locale),
    })
  }

  payload.logger.info('Syncing localized header and footer navigation...')

  for (const locale of locales) {
    const navItems = navByLocale[locale].map(({ label, url }) => ({
      link: { type: 'custom', label, url },
    }))

    const header = await cms.findGlobal({
      slug: 'header',
      depth: 0,
      locale,
      fallbackLocale: false,
      overrideAccess: true,
    })
    if (!Array.isArray(header?.navItems) || header.navItems.length === 0) {
      await cms.updateGlobal({
        slug: 'header',
        locale,
        overrideAccess: true,
        data: { navItems },
      })
    }

    const footer = await cms.findGlobal({
      slug: 'footer',
      depth: 0,
      locale,
      fallbackLocale: false,
      overrideAccess: true,
    })
    const footerCopy = footerByLocale[locale]
    const update: Record<string, unknown> = {
      ...(typeof footer?.description === 'string' && footer.description ? {} : { description: footerCopy.description }),
      ...(typeof footer?.address === 'string' && footer.address ? {} : { address: footerCopy.address }),
      ...(typeof footer?.tagline === 'string' && footer.tagline ? {} : { tagline: footerCopy.tagline }),
    }
    if (!Array.isArray(footer?.navItems) || footer.navItems.length === 0) {
      update.navItems = navItems.slice(1)
    }
    if (Object.keys(update).length) {
      await cms.updateGlobal({
        slug: 'footer',
        locale,
        overrideAccess: true,
        data: update,
      })
    }
  }

  payload.logger.info('Editable website content is ready. Existing CMS edits, users and form submissions were preserved.')
}
