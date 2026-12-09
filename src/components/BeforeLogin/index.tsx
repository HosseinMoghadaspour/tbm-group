'use client'

import React from 'react'
import Link from 'next/link'
import { useTranslation } from '@payloadcms/ui'

import { AdminLanguageSwitcher } from '@/components/AdminLanguageSwitcher'

const copy = {
  fa: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CMS',
    title: 'پنل مدیریت گروه صنعتی TBM',
    text: 'برای مدیریت صفحات وب‌سایت، محصولات، مقالات و درخواست‌های مشتریان وارد حساب کاربری خود شوید.',
    back: 'بازگشت به وب‌سایت',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CMS',
    title: 'TBM Industrial Group CMS',
    text: 'Sign in to manage website pages, products, articles and customer enquiries.',
    back: 'Back to website',
  },
  ar: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CMS',
    title: 'لوحة إدارة مجموعة TBM الصناعية',
    text: 'سجّل الدخول لإدارة صفحات الموقع والمنتجات والمقالات وطلبات العملاء.',
    back: 'العودة إلى الموقع',
  },
}

export default function BeforeLogin() {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0] as 'fa' | 'en' | 'ar'
  const t = copy[locale] ?? copy.fa

  return (
    <div className="tbm-login-intro">
      <h2>{t.title}</h2>
      <p className="tbm-login-intro__text">{t.text}</p>
      <div className="tbm-login-intro__tools">
        <AdminLanguageSwitcher />
        <Link href="/" className="tbm-login-intro__back">{t.back} ↗</Link>
      </div>
    </div>
  )
}
