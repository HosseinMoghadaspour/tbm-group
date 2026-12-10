'use client'

import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { setAnalyticsConsent, trackEvent } from '@/lib/marketing/analytics'
import styles from './MarketingConsent.module.css'

const copy = {
  fa: {
    title: 'تجربهٔ بهتر با کوکی‌ها',
    body: 'برای اندازه‌گیری بازدیدها، بهبود تجربهٔ سایت و سنجش کمپین‌ها از کوکی و رویدادهای ناشناس استفاده می‌کنیم. اطلاعات شخصی شما در این رویدادها ذخیره نمی‌شود.',
    accept: 'قبول همه',
    reject: 'فقط ضروری',
    privacy: 'سیاست حریم خصوصی',
  },
  en: {
    title: 'A better experience with cookies',
    body: 'We use cookies and anonymous events to measure traffic, improve the website and evaluate campaigns. No personal data is stored in these events.',
    accept: 'Accept all',
    reject: 'Necessary only',
    privacy: 'Privacy policy',
  },
  ar: {
    title: 'تجربة أفضل مع ملفات تعريف الارتباط',
    body: 'نستخدم ملفات تعريف الارتباط والأحداث المجهولة لقياس الزيارات وتحسين الموقع وتقييم الحملات. لا تُخزّن بيانات شخصية في هذه الأحداث.',
    accept: 'قبول الكل',
    reject: 'الضروري فقط',
    privacy: 'سياسة الخصوصية',
  },
} as const

export function MarketingConsent() {
  const locale = (useLocale() as 'fa' | 'en' | 'ar') || 'fa'
  const t = copy[locale] ?? copy.fa
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Sync the banner with the external consent store once mounted. Reading
    // localStorage during render would break server rendering, so the update
    // is intentionally applied after hydration.
    try {
      const raw = window.localStorage.getItem('tbm-consent-v1')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!raw) setVisible(true)
    } catch {
      setVisible(true)
    }

    const reopen = () => setVisible(true)
    window.addEventListener('tbm-open-consent', reopen)
    return () => window.removeEventListener('tbm-open-consent', reopen)
  }, [])

  if (!visible) return null

  const decide = (analytics: boolean) => {
    setAnalyticsConsent(analytics, analytics)
    setVisible(false)
    if (analytics) trackEvent('consent_update', { choice: 'all' })
  }

  return (
    <aside className={styles.banner} dir={locale === 'en' ? 'ltr' : 'rtl'} role="dialog" aria-live="polite" aria-label={t.title}>
      <div className={styles.copy}>
        <strong>{t.title}</strong>
        <p>{t.body}</p>
        <Link href="/privacy">{t.privacy}</Link>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.reject} onClick={() => decide(false)}>
          {t.reject}
        </button>
        <button type="button" className={styles.accept} onClick={() => decide(true)}>
          {t.accept}
        </button>
      </div>
    </aside>
  )
}
