'use client'

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import {
  ArrowLeft,
  ArrowUpLeft,
  CheckCircle2,
  Eye,
  Headset,
  Layers,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import type { ProductDialogData } from '@/data/productKnowledge'
import styles from './ProductDialog.module.css'

const ui = {
  fa: {
    open: 'جزئیات محصول',
    features: 'ویژگی‌های کلیدی',
    series: 'سری‌ها و ظرفیت‌ها',
    capacities: 'ظرفیت‌های قابل ارائه',
    table: 'مشخصات مدل‌ها',
    consult: 'درخواست مشاوره',
    viewProduct: 'مشاهده صفحه محصول',
    close: 'بستن پنجره',
    warranty: 'گارانتی رسمی',
    support: 'مشاوره فنی',
    productIntro: 'معرفی محصول',
  },
  en: {
    open: 'Product details',
    features: 'Key features',
    series: 'Series & capacities',
    capacities: 'Available capacities',
    table: 'Model specifications',
    consult: 'Request consultation',
    viewProduct: 'View product page',
    close: 'Close dialog',
    warranty: 'Official warranty',
    support: 'Technical advice',
    productIntro: 'Product overview',
  },
  ar: {
    open: 'تفاصيل المنتج',
    features: 'المزايا الرئيسية',
    series: 'السلاسل والسعات',
    capacities: 'السعات المتاحة',
    table: 'مواصفات الطرازات',
    consult: 'طلب استشارة',
    viewProduct: 'صفحة المنتج',
    close: 'إغلاق النافذة',
    warranty: 'ضمان رسمي',
    support: 'استشارة فنية',
    productIntro: 'تعريف المنتج',
  },
} as const

export function ProductDialogTrigger({
  data,
  locale,
  className,
  children,
}: {
  data: ProductDialogData
  locale: Locale
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const t = ui[locale] ?? ui.fa
  const dir = locale === 'en' ? 'ltr' : 'rtl'

  const close = useCallback(() => setOpen(false), [])
  const closeDialog = useCallback(
    (event?: { stopPropagation: () => void; preventDefault?: () => void }) => {
      event?.stopPropagation()
      event?.preventDefault?.()
      const dialog = dialogRef.current
      if (dialog?.open) {
        try {
          dialog.close()
        } catch {
          // The dialog may already be detached during teardown.
        }
      }
      setOpen(false)
    },
    [],
  )

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    if (!dialog) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()

    return () => {
      document.body.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
    }
  }, [open])

  return (
    <>
      <div
        className={className ? `${className} ${styles.trigger}` : styles.trigger}
        onClick={() => setOpen(true)}
      >
        {children}
        <button
          type="button"
          className={styles.hintButton}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.stopPropagation()
            setOpen(true)
          }}
        >
          <Eye size={14} aria-hidden="true" />
          <span>{t.open}</span>
          <ArrowUpLeft size={13} aria-hidden="true" />
        </button>
      </div>

      {open
        ? createPortal(
            <dialog
              ref={dialogRef}
              className={styles.dialog}
              dir={dir}
              aria-labelledby={titleId}
              onClose={close}
              onCancel={(event) => closeDialog(event)}
              onClick={(event) => {
                event.stopPropagation()
                if (event.target === dialogRef.current) closeDialog(event)
              }}
            >
              <button
                type="button"
                className={styles.closeButton}
                onClick={(event) => closeDialog(event)}
                aria-label={t.close}
              >
                <X size={18} aria-hidden="true" />
              </button>

              <div className={styles.inner}>
                <div className={styles.grid}>
                  <div className={styles.visual}>
                    <Image
                      src={data.image}
                      alt={data.title}
                      fill
                      sizes="(max-width: 760px) 100vw, 380px"
                      className={styles.image}
                    />
                    <div className={styles.visualShade} aria-hidden="true" />
                    <span className={styles.groupBadge}>
                      <Layers size={13} aria-hidden="true" />
                      {data.groupTitle}
                    </span>
                    <div className={styles.visualFoot}>
                      <span>
                        <ShieldCheck size={14} aria-hidden="true" />
                        {t.warranty}
                      </span>
                      <span>
                        <Headset size={14} aria-hidden="true" />
                        {t.support}
                      </span>
                    </div>
                  </div>

                  <div className={styles.content}>
                    <p className={styles.eyebrow}>{data.eyebrow || t.productIntro}</p>
                    <h2 id={titleId}>{data.title}</h2>
                    <p className={styles.description}>{data.description}</p>

                    {data.features.length ? (
                      <div className={styles.block}>
                        <h3>{t.features}</h3>
                        <ul className={styles.featureList}>
                          {data.features.map((feature) => (
                            <li key={feature}>
                              <CheckCircle2 size={16} aria-hidden="true" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {data.series?.length ? (
                      <div className={styles.block}>
                        <h3>{t.series}</h3>
                        <div className={styles.seriesList}>
                          {data.series.map((series) => (
                            <div className={styles.seriesItem} key={series.title}>
                              <strong>{series.title}</strong>
                              <div className={styles.chips}>
                                {series.items.map((item) => (
                                  <span className={styles.chip} key={item}>
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {!data.series?.length && data.capacities?.length ? (
                      <div className={styles.block}>
                        <h3>{t.capacities}</h3>
                        <div className={styles.chips}>
                          {data.capacities.map((item) => (
                            <span className={styles.chip} key={item}>
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {data.table ? (
                      <div className={styles.block}>
                        <h3>{t.table}</h3>
                        <div className={styles.tableWrap}>
                          <table className={styles.table}>
                            <thead>
                              <tr>
                                {data.table.headers.map((header) => (
                                  <th key={header}>{header}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {data.table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                  {row.map((cell, cellIndex) => (
                                    <td key={cellIndex}>{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}

                    <div className={styles.actions}>
                      <Link
                        href="/contact#contact-form"
                        className={styles.primaryCta}
                        onClick={close}
                      >
                        {t.consult}
                        <ArrowUpLeft size={15} aria-hidden="true" />
                      </Link>
                      {data.href ? (
                        <Link href={data.href} className={styles.secondaryCta} onClick={close}>
                          {t.viewProduct}
                          <ArrowLeft size={14} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </>
  )
}
