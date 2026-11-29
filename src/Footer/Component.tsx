import React from 'react'
import { Mail, MapPin, PhoneCall } from 'lucide-react'
import styles from './footer.module.css'
import { getLocale } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'

export async function Footer() {
  const locale = (await getLocale()) as Locale
  const basePath = `/${locale}`
  const isEnglish = locale === 'en'
  const isArabic = locale === 'ar'
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.brandBlock}>
          <a className={styles.brand} href={basePath} aria-label="TBM Group">
            <span className={styles.brandMark}><span /><span /></span>
            <span className={styles.brandText}><strong>TBM</strong><small>GROUP</small></span>
          </a>
          <p>{isEnglish ? "TBM Industrial Group designs and manufactures power electronics equipment and supplies specialized electrical components, voltage stabilizers, UPS systems and industrial power solutions." : isArabic ? "مجموعة TBM الصناعية تصمم وتصنع معدات إلكترونيات القدرة وتورد المكونات الكهربائية المتخصصة ومثبتات الجهد وأنظمة UPS وحلول الطاقة الصناعية." : "گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت و تأمین‌کننده قطعات تخصصی برق، استابلایزر، UPS و راهکارهای برق صنعتی."}</p>
        </div>
        <div className={styles.footerNav}>
          <h2>{isEnglish ? "Quick links" : isArabic ? "روابط سريعة" : "دسترسی سریع"}</h2>
          <a href={`${basePath}#about`}>{isEnglish ? "About us" : isArabic ? "من نحن" : "درباره ما"}</a>
          <a href={`${basePath}#products`}>{isEnglish ? "Products" : isArabic ? "المنتجات" : "محصولات"}</a>
          <a href={`${basePath}#services`}>{isEnglish ? "Services" : isArabic ? "الخدمات" : "خدمات تخصصی"}</a>
          <a href={`${basePath}#contact`}>{isEnglish ? "Contact" : isArabic ? "اتصل بنا" : "تماس با ما"}</a>
        </div>
        <div className={styles.footerContact}>
          <h2>{isEnglish ? "Contact details" : isArabic ? "معلومات الاتصال" : "راه‌های ارتباطی"}</h2>
          <a href="tel:+982188700280"><PhoneCall size={16} /> <bdi>021 8870 0280</bdi></a>
          <a href="tel:+986142329070"><PhoneCall size={16} /> <bdi>061 4232 9070</bdi></a>
          <a href="tel:+989058630442"><PhoneCall size={16} /> <bdi>0905 863 0442</bdi></a>
          <a href="mailto:info@tbmgroup.ir"><Mail size={16} /> info@tbmgroup.ir</a>
          <p><MapPin size={16} /> خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹</p>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} TBM Group. {isEnglish ? "All rights reserved." : isArabic ? "جميع الحقوق محفوظة." : "تمامی حقوق محفوظ است."}</span>
        <span>{isEnglish ? "Industrial power solutions" : isArabic ? "حلول الطاقة الصناعية" : "راهکارهای برق صنعتی"}</span>
      </div>
    </footer>
  )
}
