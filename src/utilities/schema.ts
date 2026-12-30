import type { ContactCopy } from '@/data/contact-content'
import { supportTelephoneE164, telHref } from '@/data/support'
import { getServerSideURL } from './getURL'

/** Single source of truth for business NAP data used by all JSON-LD blocks. */
export const BUSINESS_NAME = 'TBM Industrial Group'
export const BUSINESS_ALT_NAMES = ['گروه صنعتی TBM', 'TBM Group', 'مجموعة TBM الصناعية']
export const BUSINESS_ADDRESS = {
  streetAddress: 'خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷/۷۹',
  addressLocality: 'دزفول',
  addressRegion: 'خوزستان',
  addressCountry: 'IR',
} as const
export const BUSINESS_GEO = { latitude: 32.375985, longitude: 48.392542 } as const
export const BUSINESS_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=32.375985%2C48.392542'
export const BUSINESS_FOUNDING_DATE = '2007'
export const BUSINESS_OPENING_HOURS = {
  days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
  opens: '08:00',
  closes: '17:00',
} as const

export const businessRef = () => ({ '@id': getServerSideURL() + '/#business' })
export const websiteRef = () => ({ '@id': getServerSideURL() + '/#website' })

export function buildBusinessSchema(input: {
  contact: ContactCopy
  sameAs?: string[]
}): Record<string, unknown> {
  const base = getServerSideURL()
  const { contact, sameAs = [] } = input
  const phones = contact.phoneNumbers
  const email = contact.emailAddresses
  const contactPoint = [
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.tehran).replace('tel:', ''),
      contactType: 'sales',
      email: email.sales,
      areaServed: 'IR',
      availableLanguage: ['Persian', 'English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.salesPrimary).replace('tel:', ''),
      contactType: 'sales',
      email: email.sales,
      areaServed: 'IR',
      availableLanguage: ['Persian', 'English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.salesSecondary).replace('tel:', ''),
      contactType: 'sales',
      email: email.sales,
      areaServed: 'IR',
      availableLanguage: ['Persian', 'English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.dezful).replace('tel:', ''),
      contactType: 'customer support',
      email: email.main,
      areaServed: 'IR',
      availableLanguage: ['Persian', 'English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.afterSales).replace('tel:', ''),
      contactType: 'technical support',
      email: email.main,
      areaServed: 'IR',
      availableLanguage: ['Persian', 'English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: telHref(phones.emergency).replace('tel:', ''),
      contactType: 'emergency',
      email: email.main,
      areaServed: 'IR',
      availableLanguage: ['Persian'],
    },
  ]
  const fax = phones.fax?.trim()

  return {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': base + '/#business',
    name: BUSINESS_NAME,
    legalName: BUSINESS_NAME,
    alternateName: BUSINESS_ALT_NAMES,
    url: base + '/fa',
    description:
      'TBM Industrial Group, operating since Iranian year 1386 (2007), designs and manufactures power electronics equipment and supplies voltage stabilizers, UPS systems and industrial electrical solutions.',
    foundingDate: BUSINESS_FOUNDING_DATE,
    logo: {
      '@type': 'ImageObject',
      url: base + '/tbm-group-logo.png',
      width: 500,
      height: 183,
    },
    image: base + '/tbm-group-logo.png',
    email: email.main,
    // schema.org expects a single telephone text on the business entity; all
    // lines remain available through contactPoint below.
    telephone: supportTelephoneE164(contact)[0],
    ...(fax ? { faxNumber: telHref(fax).replace('tel:', '') } : {}),
    address: {
      '@type': 'PostalAddress',
      ...BUSINESS_ADDRESS,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS_GEO.latitude,
      longitude: BUSINESS_GEO.longitude,
    },
    hasMap: BUSINESS_MAP_URL,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [...BUSINESS_OPENING_HOURS.days],
        opens: BUSINESS_OPENING_HOURS.opens,
        closes: BUSINESS_OPENING_HOURS.closes,
      },
    ],
    contactPoint,
    areaServed: { '@type': 'Country', name: 'Iran' },
    knowsAbout: [
      'Voltage stabilizers',
      'Uninterruptible power supplies (UPS)',
      'Diesel generators and AVR parts',
      'Industrial electrical panels and control systems',
      'Solar power systems',
      'Power electronics and power quality',
    ],
    ...(sameAs.length ? { sameAs: [...new Set(sameAs)] } : {}),
  }
}
