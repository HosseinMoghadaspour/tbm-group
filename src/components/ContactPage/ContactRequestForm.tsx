'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, CheckCircle2, Clock3, Lock, Paperclip, Send, ShieldCheck } from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import { getAttribution } from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'
import styles from './contact.module.css'

type FormValues = {
  name: string
  company: string
  phone: string
  email: string
  subject: string
  message: string
  consent: boolean
}

const normalizeDigits = (value: string) => value.replace(/[۰-۹٠-٩]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10))

const productNames: Record<string, Record<Locale, string>> = {
  'hybrid-stabilizer': { fa: 'استابلایزر هایبرید', en: 'Hybrid stabilizer', ar: 'مثبت الجهد الهجين' },
  'servo-stabilizer': { fa: 'استابلایزر سرووموتوری', en: 'Servo stabilizer', ar: 'مثبت الجهد سيرفو' },
  'relay-stabilizer': { fa: 'استابلایزر رله‌ای', en: 'Relay stabilizer', ar: 'مثبت الجهد بالريليه' },
  'static-stabilizer': { fa: 'استابلایزر استاتیک', en: 'Static stabilizer', ar: 'مثبت الجهد الاستاتيكي' },
  ups: { fa: 'دستگاه یو پی اس (UPS)', en: 'UPS system', ar: 'نظام UPS' },
  'special-ups': { fa: 'یو پی اس خاص و هوشمند', en: 'Special smart UPS', ar: 'نظام UPS خاص وذكي' },
  'generator-avr': { fa: 'دیزل ژنراتور و قطعات AVR', en: 'Diesel generator and AVR parts', ar: 'مولد الديزل وقطع AVR' },
  'industrial-panels': { fa: 'تابلو برق صنعتی', en: 'Industrial electrical panel', ar: 'لوحة كهربائية صناعية' },
}

const labels = {
  fa: {
    name: 'نام و نام خانوادگی',
    company: 'شرکت / سازمان',
    phone: 'شماره تماس',
    email: 'ایمیل',
    subject: 'موضوع درخواست',
    subjectPlaceholder: 'موضوع درخواست را انتخاب کنید',
    subjects: ['مشاوره و استعلام قیمت محصولات', 'خرید و همکاری با واحد فروش', 'خدمات پس از فروش و تعمیرات', 'ثبت شکایت یا انتقاد', 'نمایندگی و همکاری تجاری', 'سایر موارد'],
    message: 'شرح درخواست یا شکایت',
    submit: 'ارسال درخواست',
    submitting: 'در حال ارسال درخواست...',
    required: 'تکمیل این فیلد الزامی است.',
    invalidPhone: 'شماره تماس را به‌درستی وارد کنید.',
    invalidEmail: 'فرمت ایمیل معتبر نیست.',
    successTitle: 'درخواست شما ثبت شد',
    success: 'اطلاعات شما با موفقیت دریافت شد. کارشناسان TBM درخواست را بررسی و پیگیری می‌کنند.',
    trackingLabel: 'کد پیگیری',
    errorTitle: 'ارسال درخواست ناموفق بود',
    error: 'لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید یا با شماره‌های تماس درج‌شده ارتباط بگیرید.',
    privacy: 'اطلاعات تماس شما فقط برای پیگیری همین درخواست استفاده می‌شود.',
    consent: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    trust: [
      'اطلاعات شما فقط برای پیگیری همین درخواست استفاده می‌شود.',
      'پاسخ‌گویی در ساعات کاری: شنبه تا پنجشنبه، ۸ تا ۱۷',
      'از شماره تماس شما برای تبلیغات استفاده نمی‌شود.',
    ],
    attachmentTitle: 'نیاز به ارسال فایل یا مستندات دارید؟',
    attachmentText: 'فایل‌های فنی، تصاویر یا مستندات را با ذکر نام و شماره تماس به ایمیل رسمی ما ارسال کنید.',
    emailAddress: 'info@tbmgroup.ir',
  },
  en: {
    name: 'Full name',
    company: 'Company / organization',
    phone: 'Phone number',
    email: 'Email address',
    subject: 'Request subject',
    subjectPlaceholder: 'Select a request subject',
    subjects: ['Product consultation and quotation', 'Purchase and sales cooperation', 'After-sales service and repairs', 'Complaint or feedback', 'Dealership and business cooperation', 'Other'],
    message: 'Request details or complaint',
    submit: 'Submit request',
    submitting: 'Submitting request...',
    required: 'This field is required.',
    invalidPhone: 'Please enter a valid phone number.',
    invalidEmail: 'Please enter a valid email address.',
    successTitle: 'Your request has been received',
    success: 'Your information was submitted successfully. The TBM team will review and follow up.',
    trackingLabel: 'Tracking code',
    errorTitle: 'The request could not be submitted',
    error: 'Please check your connection and try again, or contact us using the phone numbers shown on this page.',
    privacy: 'Your contact details are used only to follow up on this request.',
    consent: 'I agree to TBM storing my details and following up on this request.',
    trust: [
      'Your details are used only to follow up on this request.',
      'Response during working hours: Saturday–Thursday, 08:00–17:00',
      'Your phone number is not used for advertising.',
    ],
    attachmentTitle: 'Need to send files or documents?',
    attachmentText: 'Email technical files, images or documents to our official address and include your name and phone number.',
    emailAddress: 'info@tbmgroup.ir',
  },
  ar: {
    name: 'الاسم الكامل',
    company: 'الشركة / المؤسسة',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني',
    subject: 'موضوع الطلب',
    subjectPlaceholder: 'اختر موضوع الطلب',
    subjects: ['استشارة المنتجات وطلب السعر', 'الشراء والتعاون مع المبيعات', 'خدمات ما بعد البيع والإصلاح', 'شكوى أو ملاحظات', 'الوكالة والتعاون التجاري', 'أخرى'],
    message: 'تفاصيل الطلب أو الشكوى',
    submit: 'إرسال الطلب',
    submitting: 'جارٍ إرسال الطلب...',
    required: 'هذا الحقل مطلوب.',
    invalidPhone: 'يرجى إدخال رقم هاتف صحيح.',
    invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    successTitle: 'تم استلام طلبك',
    success: 'تم إرسال معلوماتك بنجاح. سيقوم فريق TBM بمراجعة الطلب ومتابعته.',
    trackingLabel: 'رمز المتابعة',
    errorTitle: 'تعذر إرسال الطلب',
    error: 'يرجى التحقق من الاتصال والمحاولة مرة أخرى أو التواصل معنا عبر أرقام الهاتف في هذه الصفحة.',
    privacy: 'تُستخدم بيانات الاتصال الخاصة بك لمتابعة هذا الطلب فقط.',
    consent: 'أوافق على حفظ بياناتي ومتابعة الطلب من قبل خبراء TBM.',
    trust: [
      'تُستخدم بياناتكم فقط لمتابعة هذا الطلب.',
      'الاستجابة خلال ساعات العمل: السبت إلى الخميس، 8:00–17:00',
      'لا نستخدم رقم هاتفكم للإعلانات.',
    ],
    attachmentTitle: 'هل تحتاج إلى إرسال ملفات أو مستندات؟',
    attachmentText: 'أرسل الملفات الفنية أو الصور أو المستندات إلى بريدنا الرسمي مع ذكر اسمك ورقم هاتفك.',
    emailAddress: 'info@tbmgroup.ir',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

export function ContactRequestForm({ locale }: { locale: Locale }) {
  const t = labels[locale] ?? labels.fa
  const subjectOptions = t.subjects as string[]
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [trackingCode, setTrackingCode] = useState('')
  const successRef = useRef<HTMLDivElement | null>(null)
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: { name: '', company: '', phone: '', email: '', subject: '', message: '', consent: false },
  })

  useEffect(() => {
    if (status === 'success') successRef.current?.focus()
  }, [status])

  useEffect(() => {
    const productSlug = new URLSearchParams(window.location.search).get('product')
    if (productSlug) {
      const productName = productNames[productSlug]?.[locale] || productSlug
      const message =
        locale === 'en'
          ? 'Consultation request for: ' + productName
          : locale === 'ar'
            ? 'طلب استشارة حول: ' + productName
            : 'درخواست مشاوره درباره محصول: ' + productName
      setValue('subject', subjectOptions[0] || '')
      setValue('message', message)
    }
  }, [locale, setValue, subjectOptions])

  const onSubmit = async (data: FormValues) => {
    setStatus('submitting')
    try {
      const details = [
        'Subject: ' + data.subject,
        data.company ? 'Company / Organization: ' + data.company : '',
        '',
        data.message,
      ].filter(Boolean).join('\n')

      const response = await fetch('/api/leads/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name.trim(),
          phone: normalizeDigits(data.phone.trim()),
          email: data.email.trim() || undefined,
          message: details,
          locale,
          sourcePath: '/' + locale + '/contact',
          requestType: 'technical_consultation',
          consent: data.consent,
          attribution: getAttribution(),
        }),
      })

      const result = (await response.json()) as { trackingCode?: string }
      if (!response.ok || !result.trackingCode) throw new Error('The lead could not be created')
      setTrackingCode(result.trackingCode)
      setStatus('success')
      trackEvent('generate_lead', { form: 'contact_form', source_path: '/' + locale + '/contact' })
      reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className={styles.formCard}>
      {status === 'success' ? (
        <div className={styles.formFeedback} role="status" aria-live="polite" tabIndex={-1} ref={successRef}>
          <span className={styles.feedbackIcon}><CheckCircle2 size={27} /></span>
          <h3>{t.successTitle}</h3>
          <p>{t.success}</p>
          <p>
            {t.trackingLabel}:{' '}
            <strong><bdi dir="ltr">{trackingCode}</bdi></strong>
          </p>
          <button type="button" onClick={() => {
            setTrackingCode('')
            setStatus('idle')
          }}>
            {locale === 'en' ? 'Send another request' : locale === 'ar' ? 'إرسال طلب آخر' : 'ثبت درخواست جدید'}
          </button>
        </div>
      ) : (
        <>
          <form className={styles.requestForm} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={styles.formGrid}>
              <label className={styles.field}>
                <span>{t.name} <i>*</i></span>
                <input
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  placeholder={locale === 'en' ? 'Enter your full name' : locale === 'ar' ? 'أدخل اسمك الكامل' : 'نام و نام خانوادگی خود را وارد کنید'}
                  {...register('name', { required: true, minLength: 2 })}
                />
                {errors.name && <small id="contact-name-error">{t.required}</small>}
              </label>

              <label className={styles.field}>
                <span>{t.company}</span>
                <input
                  autoComplete="organization"
                  placeholder={locale === 'en' ? 'Company name (optional)' : locale === 'ar' ? 'اسم الشركة (اختياري)' : 'نام شرکت یا سازمان (اختیاری)'}
                  {...register('company')}
                />
              </label>

              <label className={styles.field}>
                <span>{t.phone} <i>*</i></span>
                <input
                  autoComplete="tel"
                  dir="ltr"
                  inputMode="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                  placeholder="09xx xxx xxxx"
                  {...register('phone', {
                    required: true,
                    validate: (value) => /^[+0-9۰-۹٠-٩\s()-]{8,24}$/.test(value.trim()),
                  })}
                />
                {errors.phone && <small id="contact-phone-error">{errors.phone.type === 'validate' ? t.invalidPhone : t.required}</small>}
              </label>

              <label className={styles.field}>
                <span>{t.email}</span>
                <input
                  autoComplete="email"
                  dir="ltr"
                  inputMode="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  placeholder="name@example.com"
                  {...register('email', {
                    validate: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
                  })}
                />
                {errors.email && <small id="contact-email-error">{t.invalidEmail}</small>}
              </label>

              <label className={styles.field + ' ' + styles.fullField}>
                <span>{t.subject} <i>*</i></span>
                <select
                  defaultValue=""
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  {...register('subject', { required: true })}
                >
                  <option value="" disabled>{t.subjectPlaceholder}</option>
                  {(t.subjects as string[]).map((subject) => <option key={subject} value={subject}>{subject}</option>)}
                </select>
                {errors.subject && <small id="contact-subject-error">{t.required}</small>}
              </label>

              <label className={styles.field + ' ' + styles.fullField}>
                <span>{t.message} <i>*</i></span>
                <textarea
                  rows={5}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  placeholder={locale === 'en' ? 'Describe your request in a few sentences...' : locale === 'ar' ? 'يرجى وصف طلبك في بضع جمل...' : 'درخواست خود را با ذکر جزئیات لازم شرح دهید...'}
                  {...register('message', { required: true, minLength: 10 })}
                />
                {errors.message && <small id="contact-message-error">{t.required}</small>}
              </label>
            </div>

            <div className={styles.attachmentHint}>
              <span><Paperclip size={19} /></span>
              <div>
                <strong>{t.attachmentTitle}</strong>
                <p>{t.attachmentText}</p>
                <a href="mailto:info@tbmgroup.ir?subject=TBM%20Contact%20Request">info@tbmgroup.ir</a>
              </div>
            </div>

            <ul className={styles.trustRow}>
              {(t.trust as string[]).map((item, index) => {
                const Icon = [ShieldCheck, Clock3, Lock][index] ?? ShieldCheck
                return (
                  <li key={item}>
                    <Icon size={14} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                )
              })}
            </ul>

            <div className={styles.formBottom}>
              <label className={styles.consentRow}>
                <input
                  type="checkbox"
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
                  {...register('consent', { required: true })}
                />
                <span>{t.consent}</span>
              </label>
              {errors.consent && <small id="contact-consent-error">{t.required}</small>}
              <button type="submit" disabled={status === 'submitting'}>
                <Send size={16} />
                {status === 'submitting' ? t.submitting : t.submit}
              </button>
            </div>
          </form>
          {status === 'error' && (
            <div className={styles.errorMessage} role="alert">
              <AlertCircle size={19} />
              <div><strong>{t.errorTitle}</strong><p>{t.error}</p></div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
