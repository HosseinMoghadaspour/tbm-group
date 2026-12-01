'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslation } from '@payloadcms/ui'

const copy = {
  fa: {
    title: 'پنل مدیریت گروه صنعتی TBM',
    text: 'برای مدیریت صفحات وب‌سایت، محصولات، مقالات و درخواست‌های مشتریان وارد حساب کاربری خود شوید.',
  },
  en: {
    title: 'TBM Industrial Group CMS',
    text: 'Sign in to manage website pages, products, articles and customer enquiries.',
  },
  ar: {
    title: 'لوحة إدارة مجموعة TBM الصناعية',
    text: 'سجّل الدخول لإدارة صفحات الموقع والمنتجات والمقالات وطلبات العملاء.',
  },
}

export default function BeforeLogin() {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0] as 'fa' | 'en' | 'ar'
  const t = copy[locale] ?? copy.fa
  return (
    <div style={{ margin: '0 0 24px', textAlign: 'center' }}>
      <Image src="/tbm-group-logo.png" alt="TBM Group" width={190} height={70} priority style={{ width: 190, maxWidth: '100%', height: 'auto' }} />
      <h2 style={{ margin: '18px 0 8px', fontWeight: 800 }}>{t.title}</h2>
      <p style={{ margin: 0, lineHeight: 1.9, opacity: .78 }}>{t.text}</p>
    </div>
  )
}
