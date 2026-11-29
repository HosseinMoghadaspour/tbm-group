import Image from 'next/image'
import { Mail, MapPin, PhoneCall } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import styles from './footer.module.css'
import { getLocale } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'

const footerCopy = {
  fa: {
    description: 'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات تخصصی برق، استابلایزر، UPS و راهکارهای برق صنعتی.',
    quick: 'دسترسی سریع',
    about: 'درباره ما',
    products: 'محصولات',
    services: 'خدمات تخصصی',
    applications: 'حوزه‌های کاربرد',
    articles: 'مقالات و راهنماها',
    faq: 'پرسش‌های متداول',
    contact: 'تماس با ما',
    ways: 'راه‌های ارتباطی',
    address: 'خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    rights: 'تمامی حقوق محفوظ است.',
    tagline: 'راهکارهای تخصصی برق و الکترونیک قدرت',
  },
  en: {
    description: 'TBM Industrial Group designs and manufactures power electronics equipment and supplies specialized electrical components, voltage stabilizers, UPS systems and industrial power solutions.',
    quick: 'Quick links',
    about: 'About us',
    products: 'Products',
    services: 'Technical services',
    applications: 'Applications',
    articles: 'Articles and guides',
    faq: 'Frequently asked questions',
    contact: 'Contact us',
    ways: 'Contact details',
    address: 'No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran',
    rights: 'All rights reserved.',
    tagline: 'Industrial power and power electronics solutions',
  },
  ar: {
    description: 'مجموعة TBM الصناعية تصمم وتصنع معدات إلكترونيات القدرة وتورد المكونات الكهربائية المتخصصة ومثبتات الجهد وأنظمة UPS وحلول الطاقة الصناعية.',
    quick: 'روابط سريعة',
    about: 'من نحن',
    products: 'المنتجات',
    services: 'الخدمات الفنية',
    applications: 'مجالات الاستخدام',
    articles: 'المقالات والأدلة',
    faq: 'الأسئلة الشائعة',
    contact: 'اتصل بنا',
    ways: 'معلومات الاتصال',
    address: 'رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران',
    rights: 'جميع الحقوق محفوظة.',
    tagline: 'حلول الطاقة الصناعية وإلكترونيات القدرة',
  },
} satisfies Record<Locale, Record<string, string>>

export async function Footer() {
  const locale = (await getLocale()) as Locale
  const t = footerCopy[locale] ?? footerCopy.fa

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.brandBlock}>
          <Link className={styles.brand} href="/" aria-label="TBM Group">
            <Image
              src="/tbm-group-logo.png"
              alt="TBM Group"
              width={190}
              height={70}
              className={styles.brandLogo}
            />
          </Link>
          <p>{t.description}</p>
        </div>
        <div className={styles.footerNav}>
          <h2>{t.quick}</h2>
          <Link href="/about">{t.about}</Link>
          <Link href="/products">{t.products}</Link>
          <Link href="/services">{t.services}</Link>
          <Link href="/applications">{t.applications}</Link>
          <Link href="/posts">{t.articles}</Link>
          <Link href="/faq">{t.faq}</Link>
          <Link href="/contact">{t.contact}</Link>
        </div>
        <div className={styles.footerContact}>
          <h2>{t.ways}</h2>
          <a href="tel:+982188700280"><PhoneCall size={16} /><bdi>021 8870 0280</bdi></a>
          <a href="tel:+986142329070"><PhoneCall size={16} /><bdi>061 4232 9070</bdi></a>
          <a href="tel:+989058630442"><PhoneCall size={16} /><bdi>0905 863 0442</bdi></a>
          <a href="mailto:info@tbmgroup.ir"><Mail size={16} />info@tbmgroup.ir</a>
          <p><MapPin size={16} />{t.address}</p>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} TBM Group. {t.rights}</span>
        <span>{t.tagline}</span>
      </div>
    </footer>
  )
}
