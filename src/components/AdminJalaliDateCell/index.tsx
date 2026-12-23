'use client'

import React from 'react'
import type { DefaultCellComponentProps } from 'payload'

import { formatJalaliDate } from '@/utilities/jalali'

export const AdminJalaliDateCell: React.FC<DefaultCellComponentProps> = ({ cellData, field }) => {
  if (!cellData || typeof cellData !== 'string') return null
  const dateField = field && 'admin' in field ? field : null
  const appearance =
    dateField && 'date' in (dateField.admin || {})
      ? (dateField.admin as { date?: { pickerAppearance?: string } })?.date?.pickerAppearance
      : undefined
  const includeTime = appearance === 'dayAndTime'
  const formatted = formatJalaliDate(cellData, { includeTime })
  return <span>{formatted || cellData}</span>
}

export default AdminJalaliDateCell
