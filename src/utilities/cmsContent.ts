import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from '@/i18n/routing'
import type { MarketingPageData, ProductData } from '@/data/marketing'
import type { HomeCopy } from '@/data/home-content'
import { contactContent, type ContactCopy } from '@/data/contact-content'
import { normalizeOfficialStartYearValue } from '@/utilities/normalizeOfficialStartYear'
import type { FaqGroup } from '@/data/faq-content'

type RecordValue = Record<string, unknown>
type SitePageDoc = { slug: string; pageType?: string; content?: RecordValue }

const asRecord = (value: unknown): RecordValue =>
  value && typeof value === 'object' ? (value as RecordValue) : {}

const asArray = <T = RecordValue>(value: unknown): T[] =>
  Array.isArray(value) ? (value as T[]) : []

const asText = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : fallback

const textItems = (value: unknown): string[] =>
  asArray<RecordValue>(value)
    .map((item) => asText(item.text))
    .filter(Boolean)

const localUnsplashImages: Record<string, string> = {
  'photo-1473341304170-971dccb5ac1e': '/images/tbm/power-infrastructure.webp',
  'photo-1581092160607-ee22621dd758': '/images/tbm/power-electronics.webp',
  'photo-1581092921461-eab62e97a780': '/images/tbm/backup-power.webp',
  'photo-1513828583688-c52646db42da': '/images/tbm/power-infrastructure.webp',
  'photo-1581092918056-0c4c3acd3789': '/images/tbm/industrial-panels.webp',
  'photo-1567789884554-0b844b597180': '/images/tbm/industrial-panels.webp',
  'photo-1581092335878-2d9ff86ca2bf': '/images/tbm/power-electronics.webp',
  'photo-1516937941344-00b4e0337589': '/images/tbm/power-infrastructure.webp',
  'photo-1558494949-ef010cbdcc31': '/images/tbm/backup-power.webp',
  'photo-1584982751601-97dcc096659c': '/images/tbm/backup-power.webp',
  'photo-1497366754035-f200968a6e72': '/images/tbm/power-infrastructure.webp',
}

function normalizeCMSImageURL(value: unknown, fallback = '/images/tbm/power-infrastructure.webp'): string {
  const url = asText(value).trim()
  if (!url) return fallback

  const unsplashPhoto = url.match(/^https?:\\/\\/images\\.unsplash\\.com\\/(photo-[^/?#]+)/i)?.[1]
  if (!unsplashPhoto) return url

  // Older CMS records may still contain Unsplash URLs. Replace known legacy
  // photos with same-origin assets so visitors in Iran never need Unsplash.
  return localUnsplashImages[unsplashPhoto] ?? fallback
}

export async function getCMSPage(slug: string, locale: Locale): Promise<SitePageDoc | null> {
  try {
    const payload = await getPayload({ config })
    const cms = payload as unknown as {
      find: (args: Record<string, unknown>) => Promise<{ docs: SitePageDoc[] }>
    }
    const result = await cms.find({
      collection: 'site-pages',
      depth: 0,
      limit: 1,
      locale,
      overrideAccess: false,
      pagination: false,
      where: { slug: { equals: slug } },
    })
    const page = result.docs[0] ?? null
    if (!page || slug !== 'about') return page

    // Previously seeded CMS content can outlive bundled copy. Normalize only
    // the About page's textual content so older start-year claims don't leak
    // into the public localized page or its metadata.
    return {
      ...page,
      content: normalizeOfficialStartYearValue(page.content, locale) as RecordValue,
    }
  } catch {
    // A newly deployed app can render from the bundled starter content before
    // the initial CMS seed has been run.
    return null
  }
}

export function toMarketingPageData(page: SitePageDoc | null): MarketingPageData | null {
  if (!page) return null
  const content = asRecord(page.content)
  if (!asText(content.title)) return null

  return {
    metaTitle: asText(content.metaTitle) || undefined,
    metaDescription: asText(content.metaDescription) || undefined,
    eyebrow: asText(content.eyebrow),
    title: asText(content.title),
    intro: asText(content.intro),
    image: normalizeCMSImageURL(content.image),
    primaryCta: asText(content.primaryCta),
    secondaryCta: asText(content.secondaryCta),
    introTitle: asText(content.introTitle),
    introBody: textItems(content.introBody),
    highlights: asArray(content.highlights).map((item) => ({
      title: asText(asRecord(item).title),
      description: asText(asRecord(item).description),
    })),
    cardsTitle: asText(content.cardsTitle),
    cardsIntro: asText(content.cardsIntro),
    cards: asArray(content.cards).map((item) => {
      const card = asRecord(item)
      return {
        title: asText(card.title),
        description: asText(card.description),
        image: normalizeCMSImageURL(card.image),
        href: asText(card.href) || undefined,
        tag: asText(card.tag) || undefined,
      }
    }),
    closingTitle: asText(content.closingTitle),
    closingText: asText(content.closingText),
    faqTitle: asText(content.faqTitle) || undefined,
    faqs: asArray(content.faqs).map((item) => ({
      question: asText(asRecord(item).question),
      answer: asText(asRecord(item).answer),
    })),
  }
}

export async function getCMSProductCatalog(locale: Locale): Promise<ProductData[]> {
  try {
    const payload = await getPayload({ config })
    const cms = payload as unknown as {
      find: (args: Record<string, unknown>) => Promise<{ docs: RecordValue[] }>
    }
    const result = await cms.find({
      collection: 'products',
      depth: 0,
      limit: 100,
      locale,
      overrideAccess: false,
      pagination: false,
      sort: 'sortOrder',
      where: { isActive: { equals: true } },
    })

    return result.docs.flatMap((doc): ProductData[] => {
      const content = asRecord(doc.content)
      const title = asText(content.title)
      const slug = asText(doc.slug)
      if (!title || !slug) return []

      return [{
        ...(asText(content.metaTitle) ? { metaTitle: asText(content.metaTitle) } : {}),
        ...(asText(content.metaDescription) ? { metaDescription: asText(content.metaDescription) } : {}),
        slug,
        title,
        category: asText(content.category),
        excerpt: asText(content.excerpt),
        description: textItems(content.description),
        image: normalizeCMSImageURL(content.image),
        features: textItems(content.features),
        applications: textItems(content.applications),
        faqs: asArray(content.faqs).map((item) => ({
          question: asText(asRecord(item).question),
          answer: asText(asRecord(item).answer),
        })),
      }]
    })
  } catch {
    return []
  }
}

export async function getCMSProduct(slug: string, locale: Locale): Promise<ProductData | null> {
  const products = await getCMSProductCatalog(locale)
  return products.find((product) => product.slug === slug) ?? null
}

export async function getCMSHomeCopy(locale: Locale): Promise<HomeCopy | null> {
  try {
    const payload = await getPayload({ config })
    const cms = payload as unknown as {
      findGlobal: (args: Record<string, unknown>) => Promise<RecordValue>
    }
    const raw = await cms.findGlobal({
      slug: 'home-page',
      depth: 0,
      locale,
      overrideAccess: false,
    })

    const hero = asRecord(normalizeOfficialStartYearValue(raw.hero, locale))
    const products = asRecord(raw.products)
    const about = asRecord(normalizeOfficialStartYearValue(raw.about, locale))
    const stats = normalizeOfficialStartYearValue(raw.stats, locale)
    const sectors = asRecord(raw.sectors)
    const services = asRecord(raw.services)
    const contact = asRecord(raw.contact)

    if (!asText(hero.title)) return null

    return {
      eyebrow: asText(hero.eyebrow),
      title: asText(hero.title),
      heroImage: normalizeCMSImageURL(hero.heroImage),
      aboutImage: normalizeCMSImageURL(about.image),
      metaTitle: asText(hero.metaTitle) || undefined,
      metaDescription: asText(hero.metaDescription) || undefined,
      description: asText(hero.description),
      primaryCta: asText(hero.primaryCta),
      secondaryCta: asText(hero.secondaryCta),
      trust: textItems(raw.trust),
      productsEyebrow: asText(products.eyebrow),
      productsTitle: asText(products.title),
      productsDescription: asText(products.description),
      products: asArray(products.items).map((item) => {
        const card = asRecord(item)
        return {
          title: asText(card.title),
          description: asText(card.description),
          image: normalizeCMSImageURL(card.image),
          alt: asText(card.alt),
        }
      }),
      aboutEyebrow: asText(about.eyebrow),
      aboutTitle: asText(about.title),
      aboutText: textItems(about.paragraphs),
      stats: asArray(stats).map((item) => ({
        value: asText(asRecord(item).value),
        label: asText(asRecord(item).label),
      })),
      sectorsEyebrow: asText(sectors.eyebrow),
      sectorsTitle: asText(sectors.title),
      sectors: asArray(sectors.items).map((item) => {
        const card = asRecord(item)
        return {
          title: asText(card.title),
          description: asText(card.description),
          image: normalizeCMSImageURL(card.image),
          alt: asText(card.alt),
        }
      }),
      servicesEyebrow: asText(services.eyebrow),
      servicesTitle: asText(services.title),
      services: asArray(services.items).map((item) => ({
        title: asText(asRecord(item).title),
        description: asText(asRecord(item).description),
      })),
      contactEyebrow: asText(contact.eyebrow),
      contactTitle: asText(contact.title),
      contactText: asText(contact.description),
      contactCta: asText(contact.button),
      address: asText(contact.address),
      emailLabel: asText(contact.emailLabel),
      phoneLabel: asText(contact.phoneLabel),
      aboutLink: asText(contact.aboutLink),
      viewAll: asText(contact.viewAll),
      formTitle: asText(contact.formTitle),
      formText: asText(contact.formText),
    }
  } catch {
    return null
  }
}

export async function getCMSFaqContent(locale: Locale) {
  const page = await getCMSPage('faq', locale)
  if (!page) return null
  const c = asRecord(page.content)
  if (!asText(c.title)) return null
  return {
    metaTitle: asText(c.metaTitle) || undefined,
    metaDescription: asText(c.metaDescription) || undefined,
    eyebrow: asText(c.eyebrow),
    title: asText(c.title),
    intro: asText(c.intro),
    home: asText(c.homeLabel, 'Home'),
    groups: asArray(c.faqGroups).map((group) => ({
      title: asText(asRecord(group).title),
      items: asArray(asRecord(group).items).map((item) => ({
        question: asText(asRecord(item).question),
        answer: asText(asRecord(item).answer),
      })),
    })) as FaqGroup[],
    cta: asText(c.ctaTitle),
    ctaText: asText(c.ctaText),
    contact: asText(c.ctaLabel),
  }
}

export async function getCMSContactContent(locale: Locale): Promise<ContactCopy | null> {
  const page = await getCMSPage('contact', locale)
  if (!page) return null
  const c = asRecord(page.content)
  if (!asText(c.title)) return null
  const details = asRecord(c.contactDetails)
  const defaults = contactContent[locale]
  return {
    metaTitle: asText(c.metaTitle) || undefined,
    metaDescription: asText(c.metaDescription) || undefined,
    eyebrow: asText(c.eyebrow),
    title: asText(c.title),
    intro: asText(c.intro),
    home: asText(c.homeLabel),
    benefits: asArray(c.benefits).map((item) => ({
      title: asText(asRecord(item).title),
      description: asText(asRecord(item).description),
    })),
    waysEyebrow: asText(c.waysEyebrow),
    waysTitle: asText(c.waysTitle),
    email: asText(c.email),
    phone: asText(c.phone),
    fax: asText(c.fax),
    sellers: asText(c.sellers),
    afterSales: asText(c.afterSales),
    emergency: asText(c.emergency),
    headOffice: asText(c.headOffice),
    address: asText(c.address),
    mapTitle: asText(c.mapTitle),
    mapCta: asText(c.mapCta),
    requestEyebrow: asText(c.requestEyebrow),
    requestTitle: asText(c.requestTitle),
    requestText: asText(c.requestText),
    formSideTitle: asText(c.formSideTitle),
    formSideItems: asArray(c.formSideItems).map((item) => ({
      title: asText(asRecord(item).title),
      description: asText(asRecord(item).description),
    })),
    facts: asArray(c.facts).map((item) => ({
      value: asText(asRecord(item).value),
      label: asText(asRecord(item).label),
    })),
    faqEyebrow: asText(c.faqEyebrow),
    faqTitle: asText(c.faqTitle),
    faq: asArray(c.contactFaq).map((item) => ({
      q: asText(asRecord(item).q),
      a: asText(asRecord(item).a),
    })),
    ctaTitle: asText(c.ctaTitle),
    ctaText: asText(c.ctaText),
    ctaLabel: asText(c.ctaLabel),
    emailAddresses: {
      main: asText(details.emailMain, defaults.emailAddresses.main),
      sales: asText(details.emailSales, defaults.emailAddresses.sales),
      manager: asText(details.emailManager, defaults.emailAddresses.manager),
    },
    phoneNumbers: {
      tehran: asText(details.phoneTehran, defaults.phoneNumbers.tehran),
      dezful: asText(details.phoneDezful, defaults.phoneNumbers.dezful),
      fax: asText(details.phoneFax, defaults.phoneNumbers.fax),
      salesPrimary: asText(details.phoneSalesPrimary, defaults.phoneNumbers.salesPrimary),
      salesSecondary: asText(details.phoneSalesSecondary, defaults.phoneNumbers.salesSecondary),
      afterSales: asText(details.phoneAfterSales, defaults.phoneNumbers.afterSales),
      emergency: asText(details.phoneEmergency, defaults.phoneNumbers.emergency),
    },
  }
}
