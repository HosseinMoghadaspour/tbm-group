import { getCMSContactContent } from '@/utilities/cmsContent'
import { SupportContactProvider } from '@/components/SupportBand/SupportContactProvider'
import { StickyCall } from '@/components/StickyCall'
import { BackToTop } from '@/components/BackToTop'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import '@fontsource-variable/cairo/wght.css'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'

import { AdminBar } from '@/components/AdminBar'
import { AnalyticsInitializer } from '@/components/AnalyticsInitializer'
import { ChatWidget } from '@/components/ChatWidget'
import { ScrollMotion } from '@/components/ScrollMotion'
import { SupportBand } from '@/components/SupportBand'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { routing, rtlLocales, type Locale } from '@/i18n/routing'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { contactContent } from '@/data/contact-content'
import { getSupportPhones, supportTelephoneE164, telHref } from '@/data/support'
import { socialLinks } from '@/lib/marketing/social'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'

import '../globals.css'


export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

type Args = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function RootLayout({ children, params }: Args) {
  const { locale } = await params
  if (!routing.locales.includes(locale as Locale)) notFound()

  setRequestLocale(locale)
  const { isEnabled } = await draftMode()
  const messages = await getMessages()
  const dir = rtlLocales.includes(locale as Locale) ? 'rtl' : 'ltr'
  // Use the full BCP 47 tag for Persian so crawlers, screen readers and answer
  // engines see the same language as the hreflang declarations.
  const htmlLang = locale === 'fa' ? 'fa-IR' : locale
  const siteUrl = getServerSideURL()
  const cmsContact = await getCMSContactContent(locale as Locale)
  const contact = cmsContact ?? contactContent[locale as Locale] ?? contactContent.fa
  const supportPhones = getSupportPhones(locale as Locale, contact)
  const e164 = supportTelephoneE164(contact)
  const callPoint = (
    phone: string,
    contactType: string,
    availableLanguage: string[] = ['Persian', 'English', 'Arabic'],
  ) => ({
    '@type': 'ContactPoint',
    telephone: telHref(phone).replace('tel:', ''),
    contactType,
    areaServed: 'IR',
    availableLanguage,
  })

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': siteUrl + '/#business',
        name: 'TBM Industrial Group',
        alternateName: ['گروه صنعتی TBM', 'TBM Group'],
        url: siteUrl + '/',
        description: 'TBM Industrial Group, operating since Iranian year 1386 (2007/2008), designs and manufactures power electronics equipment and supplies voltage stabilizers, UPS systems and industrial electrical solutions.',
        foundingDate: '2007',
        logo: {
          '@type': 'ImageObject',
          url: siteUrl + '/tbm-group-logo.png',
          width: 500,
          height: 183,
        },
        image: siteUrl + '/tbm-group-logo.png',
        email: contactContent.fa.emailAddresses.main,
        telephone: e164,
        faxNumber: telHref(contact.phoneNumbers.fax || contactContent.fa.phoneNumbers.fax).replace('tel:', ''),
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 32.375985,
          longitude: 48.392542,
        },
        contactPoint: [
          callPoint(supportPhones.tehran, 'sales'),
          callPoint(supportPhones.salesPrimary, 'sales'),
          callPoint(supportPhones.salesSecondary, 'sales'),
          callPoint(supportPhones.dezful, 'customer support'),
          callPoint(supportPhones.afterSales, 'technical support'),
          callPoint(supportPhones.emergency, 'emergency', ['Persian']),
        ],
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷/۷۹',
          addressLocality: 'دزفول',
          addressRegion: 'خوزستان',
          addressCountry: 'IR',
        },
        areaServed: { '@type': 'Country', name: 'Iran' },
        ...(socialLinks.length ? { sameAs: socialLinks.map((link) => link.href) } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': siteUrl + '/#website',
        url: siteUrl + '/',
        name: 'TBM Group',
        publisher: { '@id': siteUrl + '/#business' },
        inLanguage: ['fa-IR', 'en', 'ar'],
      },
    ],
  }

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang={htmlLang}
      dir={dir}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <InitTheme />
        {locale === 'fa' ? (
          <>
            <link
              as="font"
              crossOrigin="anonymous"
              href="/fonts/Vazir.woff2"
              rel="preload"
              type="font/woff2"
            />
            <link
              as="font"
              crossOrigin="anonymous"
              href="/fonts/Vazir-Bold.woff2"
              rel="preload"
              type="font/woff2"
            />
          </>
        ) : null}
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" sizes="180x180" />
        <link href="/llms.txt" rel="alternate" type="text/plain" title="Machine-readable site summary" />
        <meta name="theme-color" content="#0a1e32" />
      </head>
      <body className="tbm-site-body">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <AdminBar adminBarProps={{ preview: isEnabled }} />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
            />
            <SupportContactProvider contact={cmsContact}>
            <Header />
            {children}
            <SupportBand locale={locale as Locale} />
            <ScrollMotion />
            <Footer />
            <ChatWidget locale={locale as Locale} />
            <StickyCall locale={locale as Locale} />
            <BackToTop locale={locale as Locale} />
            <AnalyticsInitializer />
            </SupportContactProvider>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: 'گروه صنعتی TBM | تجهیزات الکترونیک قدرت و برق صنعتی',
  description:
    'گروه صنعتی TBM از سال ۱۳۸۶ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی و تأمین‌کننده UPS، تابلو برق و قطعات تخصصی است.',
  applicationName: 'TBM Group',
  openGraph: mergeOpenGraph(),
  twitter: { card: 'summary_large_image' },
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          ...(process.env.GOOGLE_SITE_VERIFICATION
            ? { google: process.env.GOOGLE_SITE_VERIFICATION }
            : {}),
          ...(process.env.BING_SITE_VERIFICATION
            ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }
            : {}),
        },
      }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}
