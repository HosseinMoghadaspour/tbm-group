'use client'

import { useTranslations } from 'next-intl'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'

import type { Locale } from '@/i18n/routing'
import { getAttribution } from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'

type FormValues = {
  name: string
  phone: string
  email?: string
  message?: string
  consent: boolean
}

type LeadFormProps = {
  locale: Locale
  sourcePath?: string
}

const consentCopy = {
  fa: 'با ثبت این فرم، با ذخیره اطلاعات تماس و پیگیری درخواست توسط کارشناسان TBM موافقم.',
  en: 'I agree to TBM storing my contact details and following up on this request.',
  ar: 'أوافق على حفظ بيانات الاتصال ومتابعة الطلب من قبل خبراء TBM.',
}

export const LeadForm: React.FC<LeadFormProps> = ({ locale, sourcePath }) => {
  const t = useTranslations('leadForm')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [trackingCode, setTrackingCode] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { consent: false } })

  const onSubmit = async (data: FormValues) => {
    setStatus('submitting')
    try {
      const res = await fetch('/api/leads/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          locale,
          sourcePath: sourcePath || '/' + locale,
          requestType: 'product_selection',
          attribution: getAttribution(),
        }),
      })

      if (!res.ok) throw new Error('Request failed')
      const result = (await res.json()) as { trackingCode?: string }
      setTrackingCode(result.trackingCode || '')
      setStatus('success')
      trackEvent('generate_lead', { form: 'lead_form', source_path: sourcePath || '/' + locale })
      reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
      <h2 className="mb-2 text-2xl font-semibold">{t('title')}</h2>
      <p className="mb-6 text-muted-foreground">{t('description')}</p>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <input
            className="w-full rounded-lg border border-border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-ring"
            placeholder={t('name')}
            {...register('name', { required: true })}
          />
          {errors.name && <p className="mt-1 text-sm text-destructive">{t('name')}</p>}
        </div>

        <div>
          <input
            className="w-full rounded-lg border border-border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-ring"
            dir="ltr"
            placeholder={t('phone')}
            type="tel"
            {...register('phone', { required: true })}
          />
          {errors.phone && <p className="mt-1 text-sm text-destructive">{t('phone')}</p>}
        </div>

        <input
          className="w-full rounded-lg border border-border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-ring"
          dir="ltr"
          placeholder={t('email')}
          type="email"
          {...register('email')}
        />

        <textarea
          className="w-full rounded-lg border border-border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-ring"
          placeholder={t('message')}
          rows={3}
          {...register('message')}
        />

        <label className="flex items-start gap-2 text-xs leading-6 text-muted-foreground">
          <input className="mt-1" type="checkbox" {...register('consent', { required: true })} />
          <span>{consentCopy[locale] || consentCopy.fa}</span>
        </label>
        {errors.consent && <p className="text-sm text-destructive">{consentCopy[locale]}</p>}

        <button
          className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          disabled={status === 'submitting'}
          type="submit"
        >
          {status === 'submitting' ? t('submitting') : t('submit')}
        </button>

        {status === 'success' && (
          <p className="text-sm text-green-600">
            {t('success')}
            {trackingCode ? ` — ${trackingCode}` : ''}
          </p>
        )}
        {status === 'error' && <p className="text-sm text-destructive">{t('error')}</p>}
      </form>
    </div>
  )
}
