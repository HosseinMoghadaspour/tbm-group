'use client'

import { useSupportContact } from '@/components/SupportBand/SupportContactProvider'
import { Building2, Factory, Headset, PhoneCall, Siren, Wrench } from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import {
  getSupportChannels,
  type SupportIconKey,
  type SupportPhoneKey,
} from '@/data/support'
import styles from './SupportPhoneList.module.css'

const icons: Record<SupportIconKey, typeof PhoneCall> = {
  building: Building2,
  factory: Factory,
  sales: Headset,
  salesAlt: PhoneCall,
  wrench: Wrench,
  siren: Siren,
}

const defaultLabel: Record<Locale, string> = {
  fa: 'شماره‌های تماس پشتیبانی',
  en: 'Support phone numbers',
  ar: 'أرقام هاتف الدعم',
}

type Props = {
  locale: Locale
  /** Optionally limit which support lines are shown. */
  ids?: SupportPhoneKey[]
  layout?: 'chips' | 'list'
  /** Compact list rows without descriptions (useful inside narrow side cards). */
  dense?: boolean
  className?: string
  ariaLabel?: string
}

/**
 * Shared, consistent click-to-call list of TBM support numbers.
 * Reused across pages so every CTA shows the same numbers, roles and tel: links.
 */
export function SupportPhoneList({
  locale,
  ids,
  layout = 'chips',
  dense = false,
  className,
  ariaLabel,
}: Props) {
  const contact = useSupportContact()
  const channels = getSupportChannels(locale, contact).filter((channel) => !ids || ids.includes(channel.id))
  if (!channels.length) return null

  const classes = [layout === 'list' ? styles.list : styles.chips, dense ? styles.dense : '', className]
    .filter(Boolean)
    .join(' ')

  if (layout === 'list') {
    return (
      <ul className={classes} aria-label={ariaLabel ?? defaultLabel[locale]}>
        {channels.map((channel) => {
          const Icon = icons[channel.icon]
          return (
            <li className={styles.row} key={channel.id}>
              <span className={styles.rowIcon} aria-hidden="true">
                <Icon size={17} />
              </span>
              <span className={styles.rowCopy}>
                <strong>{channel.title}</strong>
                <small>{channel.description}</small>
              </span>
              <a
                className={styles.rowNumber}
                dir="ltr"
                href={channel.tel}
                aria-label={`${channel.title}: ${channel.display}`}
              >
                <bdi>{channel.display}</bdi>
              </a>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <div className={classes} role="list" aria-label={ariaLabel ?? defaultLabel[locale]}>
      {channels.map((channel) => {
        const Icon = icons[channel.icon]
        return (
          <a
            className={styles.chip}
            href={channel.tel}
            key={channel.id}
            role="listitem"
            aria-label={`${channel.title}: ${channel.display}`}
          >
            <span className={styles.chipIcon} aria-hidden="true">
              <Icon size={16} />
            </span>
            <span className={styles.chipCopy}>
              <small>{channel.title}</small>
              <bdi className={styles.chipNumber} dir="ltr">
                {channel.display}
              </bdi>
            </span>
          </a>
        )
      })}
    </div>
  )
}
