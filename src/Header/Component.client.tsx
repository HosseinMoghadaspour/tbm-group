'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useLocale } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { Menu, PhoneCall, Search, X } from 'lucide-react'
import styles from './header.module.css'
import type { Locale } from '@/i18n/routing'
import logo from '@/../public/tbm-group-logo.png'

const fallbackNavigation = [
  { id: 'home', fa: 'صفحه اصلی', en: 'Home', ar: 'الرئيسية', href: '/' },
  { id: 'products', fa: 'محصولات', en: 'Products', ar: 'المنتجات', href: '/products' },
  { id: 'services', fa: 'خدمات تخصصی', en: 'Services', ar: 'الخدمات', href: '/services' },
  {
    id: 'applications',
    fa: 'حوزه‌های کاربرد',
    en: 'Applications',
    ar: 'مجالات الاستخدام',
    href: '/applications',
  },
  { id: 'about', fa: 'درباره ما', en: 'About us', ar: 'من نحن', href: '/about' },
  { id: 'posts', fa: 'مقالات', en: 'Articles', ar: 'المقالات', href: '/posts' },
  { id: 'faq', fa: 'سوالات متداول', en: 'FAQ', ar: 'الأسئلة الشائعة', href: '/faq' },
  { id: 'contact', fa: 'تماس با ما', en: 'Contact', ar: 'اتصل بنا', href: '/contact' },
]

const languageLabels: Record<Locale, string> = { fa: 'فا', en: 'EN', ar: 'عر' }

type NavigationItem = { id: string; label: string; href: string }

export const HeaderClient = ({ navigation }: { navigation?: NavigationItem[] }) => {
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const labels = locale === 'en' ? 'en' : locale === 'ar' ? 'ar' : 'fa'
  const accessibility = locale === 'en'
    ? { open: 'Open navigation', close: 'Close navigation', main: 'Main navigation', language: 'Language', home: 'Home' }
    : locale === 'ar'
      ? { open: 'فتح القائمة', close: 'إغلاق القائمة', main: 'القائمة الرئيسية', language: 'اللغة', home: 'الرئيسية' }
      : { open: 'باز کردن منو', close: 'بستن منو', main: 'ناوبری اصلی', language: 'زبان', home: 'صفحه اصلی' }
  const navItems: NavigationItem[] = navigation?.length
    ? navigation
    : fallbackNavigation.map((item) => ({ id: item.id, href: item.href, label: item[labels] }))
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')

  return (
    <header className={scrolled ? styles.header + ' ' + styles.headerScrolled : styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label={"TBM Group - " + accessibility.home}>
          <Image
            src={logo}
            alt="TBM Group"
            width={160}
            height={59}
            priority
            className={styles.brandLogo}
            style={{ height: 'auto' }}
          />
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-label={menuOpen ? accessibility.close : accessibility.open}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <nav
          id="primary-navigation"
          className={menuOpen ? styles.nav + ' ' + styles.navOpen : styles.nav}
          aria-label={accessibility.main}
        >
          {navItems.map((item) => (
            <Link
              className={
                isActive(item.href) ? styles.navLink + ' ' + styles.navLinkActive : styles.navLink
              }
              aria-current={isActive(item.href) ? 'page' : undefined}
              href={item.href}
              key={item.id}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            className={styles.mobileCall}
            href="/contact#contact-form"
            onClick={() => setMenuOpen(false)}
          >
            <PhoneCall size={16} />
            {locale === 'en'
              ? 'Request consultation'
              : locale === 'ar'
                ? 'طلب استشارة'
                : 'درخواست مشاوره'}
          </Link>
        </nav>

        <div className={styles.headerTools}>
          <Link
            className={styles.searchLink}
            href="/search"
            aria-label={locale === 'en' ? 'Search' : locale === 'ar' ? 'بحث' : 'جستجو'}
          >
            <Search size={17} />
          </Link>
          <div className={styles.languageSwitch} aria-label={accessibility.language}>
            {(['fa', 'en', 'ar'] as Locale[]).map((item) => (
              <Link
                aria-label={item === 'fa' ? 'فارسی' : item === 'en' ? 'English' : 'العربية'}
                aria-current={locale === item ? 'page' : undefined}
                className={
                  locale === item
                    ? styles.languageLink + ' ' + styles.languageActive
                    : styles.languageLink
                }
                href={pathname}
                locale={item}
                key={item}
              >
                {languageLabels[item]}
              </Link>
            ))}
          </div>
        </div>

        <Link className={styles.headerCta} href="/contact#contact-form">
          <PhoneCall size={16} />
          <span>
            {locale === 'en'
              ? 'Request consultation'
              : locale === 'ar'
                ? 'طلب استشارة'
                : 'درخواست مشاوره'}
          </span>
        </Link>
      </div>
    </header>
  )
}
