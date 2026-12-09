'use client'

import React from 'react'
import { useRowLabel, useTranslation } from '@payloadcms/ui'

const fallback: Record<string, { row: string; empty: string }> = {
  fa: { row: 'ردیف', empty: 'بدون عنوان' },
  en: { row: 'Row', empty: 'Untitled' },
  ar: { row: 'صف', empty: 'بلا عنوان' },
}

function useRowCopy() {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0]
  return fallback[locale] ?? fallback.fa
}

function rowNumberLabel(rowNumber?: number) {
  return rowNumber !== undefined ? rowNumber + 1 : ''
}

export const TextRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ text?: string | null }>()
  const copy = useRowCopy()
  const text = typeof data?.text === 'string' ? data.text.trim() : ''

  return (
    <span>
      {copy.row} {rowNumberLabel(rowNumber)}: {text || copy.empty}
    </span>
  )
}

export const QuestionRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ question?: string | null }>()
  const copy = useRowCopy()
  const question = typeof data?.question === 'string' ? data.question.trim() : ''

  return (
    <span>
      {copy.row} {rowNumberLabel(rowNumber)}: {question || copy.empty}
    </span>
  )
}

export const TitleRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ title?: string | null }>()
  const copy = useRowCopy()
  const title = typeof data?.title === 'string' ? data.title.trim() : ''

  return (
    <span>
      {copy.row} {rowNumberLabel(rowNumber)}: {title || copy.empty}
    </span>
  )
}

export const LinkRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ link?: { label?: string | null } | null }>()
  const copy = useRowCopy()
  const label = typeof data?.link?.label === 'string' ? data.link.label.trim() : ''

  return (
    <span>
      {copy.row} {rowNumberLabel(rowNumber)}: {label || copy.empty}
    </span>
  )
}
