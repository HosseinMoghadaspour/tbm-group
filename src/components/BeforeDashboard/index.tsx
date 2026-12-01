'use client'

import React from 'react'
import { useTranslation } from '@payloadcms/ui'
import { Banner } from '@payloadcms/ui/elements/Banner'
import { SeedButton } from './SeedButton'
import './index.scss'

const links = [
  { href: '/admin/collections/site-pages', key: 'pages', label: { fa: 'صفحات سایت', en: 'Website pages', ar: 'صفحات الموقع' }, description: { fa: 'درباره ما، خدمات، کاربردها و تماس با ما', en: 'About, services, applications and contact pages', ar: 'من نحن والخدمات ومجالات الاستخدام والاتصال' } },
  { href: '/admin/collections/products', key: 'products', label: { fa: 'کاتالوگ محصولات', en: 'Product catalog', ar: 'كتالوج المنتجات' }, description: { fa: 'عنوان، تصاویر، توضیحات و مشخصات هر محصول', en: 'Titles, images, descriptions and product details', ar: 'العناوين والصور والأوصاف وتفاصيل المنتجات' } },
  { href: '/admin/globals/home-page', key: 'home', label: { fa: 'صفحه اصلی', en: 'Homepage', ar: 'الصفحة الرئيسية' }, description: { fa: 'بنر اصلی، محصولات منتخب، آمار و خدمات', en: 'Hero, featured products, stats and services', ar: 'الواجهة والمنتجات المميزة والإحصاءات والخدمات' } },
  { href: '/admin/globals/header', key: 'header', label: { fa: 'منوی سایت', en: 'Website navigation', ar: 'قائمة الموقع' }, description: { fa: 'لینک‌ها و عنوان منوی اصلی در سه زبان', en: 'Main menu links and labels in three languages', ar: 'روابط وعناوين القائمة الرئيسية بثلاث لغات' } },
  { href: '/admin/globals/footer', key: 'footer', label: { fa: 'فوتر سایت', en: 'Website footer', ar: 'تذييل الموقع' }, description: { fa: 'لینک‌ها، توضیحات و اطلاعات تماس فوتر', en: 'Footer links, description and contact details', ar: 'روابط التذييل والوصف وبيانات الاتصال' } },
  { href: '/admin/collections/posts', key: 'posts', label: { fa: 'مقالات و راهنماها', en: 'Articles and guides', ar: 'المقالات والأدلة' }, description: { fa: 'محتوای آموزشی و تخصصی برای سئو', en: 'Technical and educational content for SEO', ar: 'محتوى فني وتعليمي لمحركات البحث' } },
]

const copy = {
  fa: {
    title: 'مدیریت وب‌سایت TBM',
    subtitle: 'محتوای این بخش‌ها مستقیماً در وب‌سایت نمایش داده می‌شود. برای ترجمه، زبان محتوا را از انتخاب‌گر بالای فرم تغییر دهید.',
    hint: 'نکته مهم: زبان رابط پنل با زبان محتوای سایت متفاوت است. انتخاب‌گر «زبان پنل» فقط ظاهر مدیریت را عوض می‌کند؛ انتخاب‌گر locale داخل هر سند، نسخه فارسی، انگلیسی یا عربی محتوا را ویرایش می‌کند.',
    seed: 'ورود محتوای اولیه',
    site: 'مشاهده وب‌سایت',
  },
  en: {
    title: 'TBM website management',
    subtitle: 'Changes in these sections are displayed on the live website. To translate content, use the content locale selector at the top of the editor.',
    hint: 'Important: Admin interface language and website content locale are separate. “Admin language” changes the dashboard interface; the locale selector in each document changes its Persian, English or Arabic content.',
    seed: 'Import starter content',
    site: 'View website',
  },
  ar: {
    title: 'إدارة موقع TBM',
    subtitle: 'يظهر المحتوى في هذه الأقسام مباشرة على الموقع. لترجمة المحتوى استخدم محدد لغة المحتوى أعلى المحرر.',
    hint: 'ملاحظة مهمة: لغة واجهة لوحة الإدارة تختلف عن لغة محتوى الموقع. يغيّر “لغة اللوحة” واجهة الإدارة فقط، بينما يغيّر محدد اللغة داخل كل مستند النسخة الفارسية أو الإنجليزية أو العربية.',
    seed: 'استيراد المحتوى الأولي',
    site: 'عرض الموقع',
  },
}

export default function BeforeDashboard() {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0] as 'fa' | 'en' | 'ar'
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  return (
    <section className="tbm-admin-dashboard" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="tbm-admin-dashboard__hero">
        <div className="tbm-admin-dashboard__eyebrow">TBM GROUP / CONTENT STUDIO</div>
        <h2>{t.title}</h2>
        <p>{t.subtitle}</p>
        <div className="tbm-admin-dashboard__actions">
          <a href="/" target="_blank" rel="noreferrer">{t.site} ↗</a>
          <span className="tbm-admin-dashboard__seed"><SeedButton /></span>
        </div>
      </div>
      <Banner className="tbm-admin-dashboard__notice" type="info">
        <p>{t.hint}</p>
      </Banner>
      <div className="tbm-admin-dashboard__grid">
        {links.map((item) => (
          <a className="tbm-admin-dashboard__card" href={item.href} key={item.key}>
            <span className="tbm-admin-dashboard__card-arrow">↗</span>
            <strong>{item.label[locale] || item.label.fa}</strong>
            <span>{item.description[locale] || item.description.fa}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
