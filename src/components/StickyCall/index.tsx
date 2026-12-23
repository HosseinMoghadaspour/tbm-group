'use client'

import { Bot, MessageCircle, PhoneCall } from 'lucide-react'
import { useSupportContact } from '@/components/SupportBand/SupportContactProvider'
import { getSupportPhones, telHref, whatsappHref } from '@/data/support'
import type { Locale } from '@/i18n/routing'
import styles from './sticky-call.module.css'

const labels: Record<Locale, { call: string; whatsapp: string; advisor: string }> = {
  fa: { call: 'تماس با پشتیبانی', whatsapp: 'واتساپ', advisor: 'مشاور هوشمند' },
  en: { call: 'Call support', whatsapp: 'WhatsApp', advisor: 'AI advisor' },
  ar: { call: 'اتصل بالدعم', whatsapp: 'واتساب', advisor: 'المستشار الذكي' },
}

/** Always-visible contact shortcuts for screens where the header buttons are hidden. */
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
      <button
        type="button"
        className={styles.chat}
        onClick={() => window.dispatchEvent(new Event('tbm:open-chat'))}
        aria-label={t.advisor}
      >
        <Bot size={18} aria-hidden="true" />
        <span>{t.advisor}</span>
      </button>
    </div>
  )
}
