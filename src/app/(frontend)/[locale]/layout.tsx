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
import { socialLinks } from '@/lib/marketing/social'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import { buildBusinessSchema } from '@/utilities/schema'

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
  const businessSchema = buildBusinessSchema({
    contact,
    sameAs: socialLinks.map((link) => link.href),
  })

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      businessSchema,
      {
        '@type': 'WebSite',
        '@id': siteUrl + '/#website',
        url: siteUrl + '/',
        name: 'TBM Group',
        publisher: { '@id': siteUrl + '/#business' },
        inLanguage: ['fa-IR', 'en', 'ar'],
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: siteUrl + '/' + locale + '/search?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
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

const defaultTitle = 'گروه صنعتی TBM | تجهیزات الکترونیک قدرت و برق صنعتی'
const defaultDescription =
  'گروه صنعتی TBM از سال ۱۳۸۶ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی و تأمین‌کننده UPS، تابلو برق و قطعات تخصصی است.'

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: defaultTitle,
  description: defaultDescription,
  applicationName: 'TBM Group',
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: ['/og/tbm-og.png'],
  },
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
