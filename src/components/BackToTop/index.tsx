'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

import type { Locale } from '@/i18n/routing'
import styles from './back-to-top.module.css'

const labels: Record<Locale, string> = {
  fa: 'بازگشت به بالای صفحه',
  en: 'Back to top',
  ar: 'العودة إلى أعلى الصفحة',
}

export function BackToTop({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={visible ? styles.button + ' ' + styles.visible : styles.button}
      onClick={scrollTop}
      aria-label={labels[locale] ?? labels.fa}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  )
}
