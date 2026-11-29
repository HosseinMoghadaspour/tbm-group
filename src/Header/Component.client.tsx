'use client'

import React, { useState } from 'react'
import { useLocale } from 'next-intl'
import { Menu, PhoneCall, X } from 'lucide-react'
import styles from './header.module.css'
import type { Locale } from '@/i18n/routing'

const navigation = [
  { id: 'home', fa: 'صفحه اصلی', en: 'Home', ar: 'الرئيسية', href: '' },
  { id: 'about', fa: 'درباره ما', en: 'About', ar: 'من نحن', href: '#about' },
  { id: 'services', fa: 'خدمات', en: 'Services', ar: 'الخدمات', href: '#services' },
  { id: 'solutions', fa: 'صنایع', en: 'Industries', ar: 'القطاعات', href: '#solutions' },
  { id: 'products', fa: 'محصولات', en: 'Products', ar: 'المنتجات', href: '#products' },
  { id: 'contact', fa: 'تماس با ما', en: 'Contact', ar: 'اتصل بنا', href: '/contact' },
]

export const HeaderClient: React.FC = () => {
  const locale = useLocale() as Locale
  const [menuOpen, setMenuOpen] = useState(false)
  const labels = locale === 'en' ? 'en' : locale === 'ar' ? 'ar' : 'fa'
  const basePath = `/${locale}`

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <a className={styles.brand} href={basePath} aria-label="TBM Group - Home">
          <span className={styles.brandMark} aria-hidden="true">
            <span />
            <span />
          </span>
          <span className={styles.brandText}>
            <strong>TBM</strong>
            <small>GROUP</small>
          </span>
        </a>

        <button
          type="button"
          className={styles.menuButton}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <nav className={menuOpen ? `${styles.nav} ${styles.navOpen}` : styles.nav} aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              className={styles.navLink}
              href={item.href ? `${basePath}${item.href}` : basePath}
              key={item.id}
              onClick={() => setMenuOpen(false)}
            >
              {item[labels]}
            </a>
          ))}
          <a className={styles.mobileCall} href="tel:+982188700280">
            <PhoneCall size={16} /> 021 8870 0280
          </a>
        </nav>

        <a className={styles.headerCta} href={`${basePath}#contact`}>
          <PhoneCall size={16} />
          <span>{locale === 'en' ? 'Request consultation' : locale === 'ar' ? 'طلب استشارة' : 'درخواست مشاوره'}</span>
        </a>
      </div>
    </header>
  )
}
