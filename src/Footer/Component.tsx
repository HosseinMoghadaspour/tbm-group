import { Clock3, Mail, MapPin, PhoneCall } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import styles from './footer.module.css'
import { getLocale } from 'next-intl/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from '@/i18n/routing'
import { contactContent } from '@/data/contact-content'
import { getSupportChannels, getSupportEmails, supportHours } from '@/data/support'
import { BrandLogo } from '@/components/BrandLogo'
import { getCMSContactContent } from '@/utilities/cmsContent'
import { socialLinks } from '@/lib/marketing/social'
import { EnamadSeal } from '@/components/EnamadSeal'
import { NewsletterForm } from '@/components/NewsletterForm'

const footerCopy = {
  fa: {
    description: 'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات تخصصی برق، استابلایزر، UPS و راهکارهای برق صنعتی.',
    quick: 'دسترسی سریع',
    about: 'درباره ما',
    products: 'محصولات',
    services: 'خدمات تخصصی',
    warranty: 'گارانتی و خدمات پس از فروش',
    crm: 'ثبت درخواست و پیگیری',
    applications: 'حوزه‌های کاربرد',
    articles: 'مقالات و راهنماها',
    presentations: 'ارائه‌ها و اسلایدها',
    videos: 'ویدیوها',
    faq: 'پرسش‌های متداول',
    contact: 'تماس با ما',
    ways: 'راه‌های ارتباطی',
    address: 'خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    rights: 'تمامی حقوق محفوظ است.',
    tagline: 'راهکارهای تخصصی برق و الکترونیک قدرت',
    privacy: 'حریم خصوصی',
    cookies: 'سیاست کوکی',
    social: 'شبکه‌های اجتماعی',
    enamad: 'نماد اعتماد الکترونیکی',
  },
  en: {
    description: 'TBM Industrial Group designs and manufactures power electronics equipment and supplies specialized electrical components, voltage stabilizers, UPS systems and industrial power solutions.',
    quick: 'Quick links',
    about: 'About us',
    products: 'Products',
    services: 'Technical services',
    warranty: 'Warranty and after-sales',
    crm: 'Request registration and follow-up',
    applications: 'Applications',
    articles: 'Articles and guides',
    presentations: 'Presentations and slides',
    videos: 'Videos',
    faq: 'Frequently asked questions',
    contact: 'Contact us',
    ways: 'Contact details',
    address: 'No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran',
    rights: 'All rights reserved.',
    tagline: 'Industrial power and power electronics solutions',
    privacy: 'Privacy',
    cookies: 'Cookie policy',
    social: 'Social media',
    enamad: 'Electronic trust seal',
  },
  ar: {
    description: 'مجموعة TBM الصناعية تصمم وتصنع معدات إلكترونيات القدرة وتورد المكونات الكهربائية المتخصصة ومثبتات الجهد وأنظمة UPS وحلول الطاقة الصناعية.',
    quick: 'روابط سريعة',
    about: 'من نحن',
    products: 'المنتجات',
    services: 'الخدمات الفنية',
    warranty: 'الضمان وخدمات ما بعد البيع',
    crm: 'تسجيل الطلب ومتابعته',
    applications: 'مجالات الاستخدام',
    articles: 'المقالات والأدلة',
    presentations: 'العروض والشرائح',
    videos: 'الفيديوهات',
    faq: 'الأسئلة الشائعة',
    contact: 'اتصل بنا',
    ways: 'معلومات الاتصال',
    address: 'رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران',
    rights: 'جميع الحقوق محفوظة.',
    tagline: 'حلول الطاقة الصناعية وإلكترونيات القدرة',
    privacy: 'الخصوصية',
    cookies: 'سياسة ملفات الارتباط',
    social: 'شبكات التواصل',
    enamad: 'شارة الثقة الإلكترونية',
  },
} satisfies Record<Locale, Record<string, string>>

export async function Footer() {
  const locale = (await getLocale()) as Locale
  const t = footerCopy[locale] ?? footerCopy.fa
  const cmsContact = await getCMSContactContent(locale)
  const contact = cmsContact ?? contactContent[locale] ?? contactContent.fa
  const channels = getSupportChannels(locale, contact)
  const emails = getSupportEmails(locale, contact)
  let cmsDescription = ''
  let cmsAddress = ''
  let cmsTagline = ''
  let cmsNavigation: { id: string; label: string; href: string }[] = []

  try {
    const payload = await getPayload({ config })
    const cms = payload as unknown as {
      findGlobal: (args: Record<string, unknown>) => Promise<Record<string, unknown>>
    }
    const footer = await cms.findGlobal({
      slug: 'footer',
      depth: 1,
      locale,
      overrideAccess: false,
    })
    cmsDescription = typeof footer.description === 'string' ? footer.description : ''
    cmsAddress = typeof footer.address === 'string' ? footer.address : ''
    cmsTagline = typeof footer.tagline === 'string' ? footer.tagline : ''
    const items = Array.isArray(footer.navItems) ? footer.navItems : []
    cmsNavigation = items.map((item, index) => {
      const row = item && typeof item === 'object' ? (item as Record<string, unknown>) : {}
      const link = row.link && typeof row.link === 'object' ? (row.link as Record<string, unknown>) : {}
      const reference = link.reference && typeof link.reference === 'object' ? (link.reference as Record<string, unknown>) : {}
      const rawURL = typeof link.url === 'string' ? link.url : typeof reference.slug === 'string' ? reference.slug : '/'
      const absoluteURL = rawURL.startsWith('/') ? rawURL : '/' + rawURL
      return {
        id: String(row.id || 'footer-' + index),
        label: typeof link.label === 'string' ? link.label : '',
        href: absoluteURL.replace(/^\/(fa|en|ar)(?=\/|$)/, '') || '/',
      }
    }).filter((item) => item.label)
  } catch {
    // Static copy below remains available until the CMS seed is run.
  }

  const description = cmsDescription || t.description
  const address = cmsAddress || t.address
  const tagline = cmsTagline || t.tagline
  const navigation = cmsNavigation.length
    ? cmsNavigation
    : [
        { id: 'about', label: t.about, href: '/about' },
        { id: 'products', label: t.products, href: '/products' },
        { id: 'services', label: t.services, href: '/services' },
        { id: 'warranty', label: t.warranty, href: '/warranty' },
        { id: 'crm', label: t.crm, href: '/crm' },
        { id: 'applications', label: t.applications, href: '/applications' },
        { id: 'posts', label: t.articles, href: '/posts' },
        { id: 'presentations', label: t.presentations, href: '/presentations' },
        { id: 'videos', label: t.videos, href: '/videos' },
        { id: 'faq', label: t.faq, href: '/faq' },
        { id: 'contact', label: t.contact, href: '/contact' },
      ]

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.brandBlock}>
          <Link className={styles.brand} href="/" aria-label="TBM Group">
            <BrandLogo className={styles.brandLogo} width={190} height={70} alt="TBM Group" />
          </Link>
          <p>{description}</p>
          {socialLinks.length ? (
            <div className={styles.socialRow} aria-label={t.social}>
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={link.title}
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
          <NewsletterForm />
        </div>
        <div className={styles.footerNav}>
          <h2>{t.quick}</h2>
          {navigation.map((item) => (
            <Link href={item.href} key={item.id}>{item.label}</Link>
          ))}
        </div>
        <div className={styles.footerContact}>
          <h2>{t.ways}</h2>
          <span className={styles.hours}>
            <Clock3 size={14} aria-hidden="true" />
            {supportHours[locale] ?? supportHours.fa}
          </span>
          <ul className={styles.phoneList}>
            {channels.map((channel) => (
              <li key={channel.id}>
                <a href={channel.tel}>
                  <PhoneCall size={14} aria-hidden="true" />
                  <span>
                    <small>{channel.title}</small>
                    <bdi dir="ltr">{channel.display}</bdi>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a href={'mailto:' + emails.main}><Mail size={16} /><bdi>{emails.main}</bdi></a>
          <p><MapPin size={16} />{address}</p>
          <div className={styles.enamad}>
            <h2>{t.enamad}</h2>
            <EnamadSeal className={styles.enamadSeal} label={t.enamad} />
          </div>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} TBM Group. {t.rights}</span>
        <div className={styles.legalLinks}>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/privacy#cookies">{t.cookies}</Link>
        </div>
        <span>{tagline}</span>
      </div>
    </footer>
  )
}
