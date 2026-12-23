'use client'

import React, { useEffect, useRef, useState } from 'react'

import { isoToJalaliInput, jalaliInputToIso } from '@/utilities/jalali'

type Props = {
  value?: string | null
  onChange: (iso: string) => void
  disabled?: boolean
  ariaLabel?: string
  className?: string
}

/**
 * Controlled Shamsi (Jalali) date + time input. The parent still works with
 * ISO strings, while the admin only sees and edits the Persian calendar.
 */
export function AdminJalaliDateTimeInput({
  value,
  onChange,
  disabled,
  ariaLabel,
  className,
}: Props) {
  const initial = isoToJalaliInput(value)
  const [dateText, setDateText] = useState(initial.date)
  const [timeText, setTimeText] = useState(initial.time || '09:00')
  const [localError, setLocalError] = useState('')
  const lastCommittedRef = useRef(value || '')

  useEffect(() => {
    const current = value || ''
    if (lastCommittedRef.current === current) return
    lastCommittedRef.current = current
    const next = isoToJalaliInput(value)
    setDateText(next.date)
    setTimeText(next.time || '09:00')
    setLocalError('')
  }, [value])

  const commit = (nextDate: string, nextTime: string) => {
    if (!nextDate.trim()) {
      setLocalError('')
      lastCommittedRef.current = ''
      onChange('')
      return
    }
    const iso = jalaliInputToIso(nextDate, nextTime, { includeTime: true })
    if (!iso) {
      setLocalError('تاریخ شمسی معتبر وارد کنید؛ مثال: ۱۴۰۵/۱۰/۰۲')
      return
    }
    setLocalError('')
    lastCommittedRef.current = iso
    onChange(iso)
  }

  return (
    <span
      className={['admin-jalali-datetime-input', className || ''].filter(Boolean).join(' ')}
      dir="ltr"
    >
      <input
        aria-label={(ariaLabel || 'زمان') + ' - تاریخ شمسی'}
        className="admin-jalali-date__input"
        disabled={disabled}
        inputMode="numeric"
        placeholder="1405/10/02"
        type="text"
        value={dateText}
        onChange={(event) => {
          const next = event.target.value
          setDateText(next)
          commit(next, timeText)
        }}
      />
      <input
        aria-label={(ariaLabel || 'زمان') + ' - ساعت'}
        className="admin-jalali-date__time"
        disabled={disabled}
        inputMode="numeric"
        placeholder="09:30"
        type="text"
        value={timeText}
        onChange={(event) => {
          const next = event.target.value
          setTimeText(next)
          commit(dateText, next)
        }}
      />
      {localError ? (
        <span className="admin-jalali-date__error" role="alert">
          {localError}
        </span>
      ) : null}
    </span>
  )
}

export default AdminJalaliDateTimeInput
