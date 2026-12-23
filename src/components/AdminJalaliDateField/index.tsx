'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  useField,
  useTranslation,
  withCondition,
} from '@payloadcms/ui'
import type { DateFieldClientComponent } from 'payload'

import { isoToJalaliInput, jalaliInputToIso } from '@/utilities/jalali'

const AdminJalaliDateFieldInner: DateFieldClientComponent = ({
  field,
  path,
  readOnly,
  validate,
}) => {
  const { value, setValue, showError, disabled } = useField<string>({
    path,
    validate: validate as never,
  })
  const { i18n } = useTranslation()
  const dateProps = field.admin?.date as { pickerAppearance?: string } | undefined
  const appearance = dateProps?.pickerAppearance || 'default'
  const includeTime = appearance === 'dayAndTime'
  const isEnglish = String(i18n.language || '').toLowerCase().startsWith('en')
  const initial = isoToJalaliInput(value)

  const [dateText, setDateText] = useState(initial.date)
  const [timeText, setTimeText] = useState(includeTime ? initial.time || '09:00' : '')
  const [localError, setLocalError] = useState('')
  const lastCommittedRef = useRef(value || '')

  useEffect(() => {
    const current = value || ''
    if (lastCommittedRef.current === current) return
    lastCommittedRef.current = current
    const next = isoToJalaliInput(value)
    setDateText(next.date)
    if (includeTime) setTimeText(next.time || '09:00')
    setLocalError('')
  }, [value, includeTime])

  const inputDisabled = Boolean(disabled || readOnly)
  const inputId = `field-${path.replace(/\./g, '__')}`

  const commit = (nextDate: string, nextTime: string) => {
    if (!nextDate.trim()) {
      setLocalError('')
      lastCommittedRef.current = ''
      setValue(null)
      return
    }
    const iso = jalaliInputToIso(nextDate, nextTime, { includeTime })
    if (!iso) {
      setLocalError(
        isEnglish
          ? 'Enter a valid Jalali date, for example 1405/10/02.'
          : 'تاریخ شمسی معتبر وارد کنید؛ مثال: ۱۴۰۵/۱۰/۰۲',
      )
      return
    }
    setLocalError('')
    lastCommittedRef.current = iso
    setValue(iso)
  }

  return (
    <div
      className={[
        'field-type',
        'date-time-field',
        'admin-jalali-date',
        showError || localError ? 'admin-jalali-date--has-error' : '',
        inputDisabled ? 'read-only' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <FieldLabel
        label={field.label}
        localized={field.localized}
        path={path}
        required={field.required}
      />
      <div className="field-type__wrap" id={inputId}>
        <div className="admin-jalali-date__row">
          <input
            aria-label={isEnglish ? 'Jalali date' : 'تاریخ شمسی'}
            className="admin-jalali-date__input"
            dir="ltr"
            disabled={inputDisabled}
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
          {includeTime ? (
            <input
              aria-label={isEnglish ? 'Time' : 'ساعت'}
              className="admin-jalali-date__time"
              dir="ltr"
              disabled={inputDisabled}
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
          ) : null}
          {value && !inputDisabled ? (
            <button
              aria-label={isEnglish ? 'Clear date' : 'پاک کردن تاریخ'}
              className="admin-jalali-date__clear"
              type="button"
              onClick={() => {
                setDateText('')
                if (includeTime) setTimeText('09:00')
                setLocalError('')
                lastCommittedRef.current = ''
                setValue(null)
              }}
            >
              ×
            </button>
          ) : null}
        </div>
        <span className="admin-jalali-date__hint">
          {includeTime
            ? isEnglish
              ? 'Jalali date and time (example: 1405/10/02 09:30)'
              : 'تاریخ و ساعت شمسی؛ مثال: ۱۴۰۵/۱۰/۰۲ و ۰۹:۳۰'
            : isEnglish
              ? 'Jalali date (example: 1405/10/02)'
              : 'تاریخ شمسی؛ مثال: ۱۴۰۵/۱۰/۰۲'}
        </span>
        <FieldError path={path} showError={showError} />
        {localError ? (
          <p className="admin-jalali-date__error" role="alert">
            {localError}
          </p>
        ) : null}
      </div>
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}

export const AdminJalaliDateField = withCondition(AdminJalaliDateFieldInner)
export default AdminJalaliDateField
