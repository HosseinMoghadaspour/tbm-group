'use client'
import { RowLabelProps, useRowLabel, useTranslation } from '@payloadcms/ui'

export const RowLabel: React.FC<RowLabelProps> = () => {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0]
  const data = useRowLabel<{ link?: { label?: string | null } | null }>()
  const number = data.rowNumber !== undefined ? data.rowNumber + 1 : ''
  const label = data?.data?.link?.label

  const prefix = locale === 'en' ? 'Menu item' : locale === 'ar' ? 'عنصر القائمة' : 'لینک منو'

  return (
    <div>
      {prefix} {number}
      {label ? `: ${label}` : ''}
    </div>
  )
}
