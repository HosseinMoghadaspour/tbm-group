'use client'

import { MessageCircle, PhoneCall } from 'lucide-react'
import { useSupportContact } from '@/components/SupportBand/SupportContactProvider'
import { getSupportPhones, telHref, whatsappHref } from '@/data/support'
import type { Locale } from '@/i18n/routing'
import styles from './sticky-call.module.css'

const labels: Record<Locale, { call: string; whatsapp: string }> = {
  fa: { call: 'تماس با پشتیبانی', whatsapp: 'واتساپ' },
  en: { call: 'Call support', whatsapp: 'WhatsApp' },
  ar: { call: 'اتصل بالدعم', whatsapp: 'واتساب' },
}

/** Always-visible call shortcut for screens where the header button is hidden. */
export function StickyCall({ locale }: { locale: Locale }) {
  const contact = useSupportContact()
  const t = labels[locale] ?? labels.fa

  return (
    <div className={styles.bar}>
      <a className={styles.call} href={telHref(getSupportPhones(locale, contact).tehran)}>
        <PhoneCall size={18} aria-hidden="true" />
        <span>{t.call}</span>
      </a>
      <a
        className={styles.whatsapp}
        href={whatsappHref(contact)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.whatsapp}
      >
        <MessageCircle size={19} aria-hidden="true" />
      </a>
    </div>
  )
}
