'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'

import { trackEvent } from '@/lib/marketing/analytics'
import { getAttribution } from '@/lib/marketing/attribution'
import styles from './NewsletterForm.module.css'

const copy = {
  fa: {
    title: 'خبرنامه فنی TBM',
    text: 'راهنماهای فنی، مقالات و اطلاع‌رسانی محصولات؛ بدون تبلیغات مزاحم.',
    placeholder: 'ایمیل شما',
    button: 'عضویت',
    consent: 'با ذخیره ایمیل و دریافت خبرنامه موافقم.',
    success: 'لطفاً ایمیل خود را بررسی کنید و روی لینک تأیید بزنید. اگر ایمیل را ندیدید، پوشه هرزنامه را هم بررسی کنید.',
    error: 'ثبت عضویت انجام نشد. لطفاً دوباره تلاش کنید.',
    consentError: 'برای عضویت، تأیید دریافت خبرنامه لازم است.',
    invalid: 'ایمیل معتبر وارد کنید.',
    sending: 'در حال ثبت…',
  },
  en: {
    title: 'TBM technical newsletter',
    text: 'Technical guides, articles and product updates; no noisy promotions.',
    placeholder: 'Your email',
    button: 'Subscribe',
    consent: 'I agree to receive the newsletter.',
    success: 'Please check your inbox and click the confirmation link. If you cannot find the email, check your spam folder.',
    error: 'Subscription failed. Please try again.',
    consentError: 'Please accept the newsletter consent to subscribe.',
    invalid: 'Enter a valid email address.',
    sending: 'Submitting…',
  },
  ar: {
    title: 'نشرة TBM الفنية',
    text: 'أدلة فنية ومقالات وتحديثات المنتجات؛ دون إعلانات مزعجة.',
    placeholder: 'بريدكم الإلكتروني',
    button: 'اشتراك',
    consent: 'أوافق على تخزين البريد واستلام النشرة.',
    success: 'يرجى مراجعة بريدكم والضغط على رابط التأكيد. إذا لم تجدوا الرسالة، تحققوا من مجلد الرسائل غير المرغوبة.',
    error: 'تعذر إتمام الاشتراك. حاولوا مرة أخرى.',
    consentError: 'يلزم الموافقة على استلام النشرة للاشتراك.',
    invalid: 'أدخلوا بريداً إلكترونياً صالحاً.',
    sending: 'جارٍ الإرسال…',
  },
} as const

type State = 'idle' | 'sending' | 'done' | 'error'

export function NewsletterForm() {
  const locale = (useLocale() as 'fa' | 'en' | 'ar') || 'fa'
  const t = copy[locale] ?? copy.fa
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [state, setState] = useState<State>('idle')

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(null)

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setMessage({ kind: 'error', text: t.invalid })
      return
    }
    if (!consent) {
      setMessage({ kind: 'error', text: t.consentError })
      return
    }

    setState('sending')
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          consent: true,
          locale,
          website: '',
          attribution: getAttribution(),
        }),
      })
      if (!response.ok) throw new Error('Subscription failed')
      trackEvent('newsletter_subscribe', { locale })
      setState('done')
      setMessage({ kind: 'success', text: t.success })
      setEmail('')
      setConsent(false)
    } catch {
      setState('error')
      setMessage({ kind: 'error', text: t.error })
    }
  }

  return (
    <div className={styles.wrap}>
      <strong className={styles.title}>{t.title}</strong>
      <p className={styles.text}>{t.text}</p>
      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.row}>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            autoComplete="email"
            dir="ltr"
            disabled={state === 'sending'}
          />
          <button type="submit" disabled={state === 'sending'}>
            {state === 'sending' ? t.sending : t.button}
          </button>
        </div>
        <label className={styles.consent}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>{t.consent}</span>
        </label>
        <input
          className={styles.honeypot}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
      </form>
      {message ? (
        <p
          className={message.kind === 'success' ? styles.success : styles.error}
          role={message.kind === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  )
}
