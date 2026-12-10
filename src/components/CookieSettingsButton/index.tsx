'use client'

import { useLocale } from 'next-intl'

import styles from './CookieSettingsButton.module.css'

const copy = {
  fa: 'تنظیمات کوکی',
  en: 'Cookie settings',
  ar: 'إعدادات ملفات الارتباط',
} as const

/**
 * Lets a visitor reopen the consent banner after making a choice. The banner
 * keeps listening for this event, so no page reload is needed.
 */
export function CookieSettingsButton() {
  const locale = (useLocale() as 'fa' | 'en' | 'ar') || 'fa'

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => {
        window.dispatchEvent(new CustomEvent('tbm-open-consent'))
      }}
    >
      {copy[locale] ?? copy.fa}
    </button>
  )
}
