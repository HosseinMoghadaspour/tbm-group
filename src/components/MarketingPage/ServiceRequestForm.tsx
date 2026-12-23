'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Clock3, CloudUpload, Lock, Send, ShieldCheck } from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import styles from './ReferencePages.module.css'

import {
  getAttribution,
} from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'

type Status = 'idle' | 'submitting' | 'success' | 'error'

const consentText = {
  fa: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
  en: 'I agree to TBM storing my details and following up on this request.',
  ar: 'أوافق على حفظ بياناتي ومتابعة الطلب من قبل خبراء TBM.',
} as const

const formCopy = {
  fa: {
    group: 'گروه خدمات',
    groupPlaceholder: 'انتخاب کنید',
    groupOptions: ['خدمات محصولات', 'خدمات پس از فروش', 'مشاوره و طراحی پروژه', 'تأمین قطعات و تجهیزات'],
    category: 'دسته خدمات',
    categoryOptions: ['UPS', 'استابلایزر ولتاژ', 'محافظ برق', 'موتور برق', 'سیستم خورشیدی', 'واریابل صنعتی سفاز', 'پروژه‌های دیزل ژنراتور'],
    subcategory: 'زیر دسته خدمات',
    subcategoryOptions: ['مشاوره خرید و انتخاب', 'نصب و راه‌اندازی', 'سرویس و نگهداری', 'تعمیرات تخصصی', 'تأمین قطعات', 'بازدید و عیب‌یابی'],
    requestType: 'نوع درخواست',
    requestTypeOptions: ['درخواست مشاوره', 'درخواست نصب', 'درخواست تعمیرات', 'درخواست سرویس دوره‌ای', 'استعلام قیمت', 'سایر موارد'],
    model: 'مدل دستگاه یا پروژه (اختیاری)',
    modelPlaceholder: 'مثلاً مدل دستگاه یا نام پروژه',
    message: 'شرح درخواست',
    messagePlaceholder: 'مشکل یا درخواست خود را با جزئیات توضیح دهید...',
    name: 'نام و نام خانوادگی',
    namePlaceholder: 'نام و نام خانوادگی خود را وارد کنید',
    phone: 'شماره تماس',
    phonePlaceholder: 'شماره تماس خود را وارد کنید',
    email: 'ایمیل (اختیاری)',
    emailPlaceholder: 'ایمیل خود را وارد کنید',
    date: 'تاریخ خرید (اختیاری)',
    technician: 'نام کارشناس نصب (اختیاری)',
    technicianPlaceholder: 'نام کارشناس نصب را وارد کنید',
    documents: 'ارسال مدارک و مستندات',
    documentsText: 'برای ارسال فاکتور، کارت گارانتی، عکس یا فایل فنی از ایمیل رسمی TBM استفاده کنید:',
    submit: 'ارسال درخواست',
    submitting: 'در حال ارسال...',
    required: 'تکمیل این فیلد الزامی است.',
    invalidPhone: 'شماره تماس را به‌درستی وارد کنید.',
    invalidEmail: 'فرمت ایمیل معتبر نیست.',
    successTitle: 'درخواست شما با موفقیت ثبت شد.',
    successText: 'کارشناسان TBM درخواست شما را بررسی و برای پیگیری با شما تماس خواهند گرفت.',
    errorTitle: 'ارسال درخواست انجام نشد.',
    errorText: 'لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.',
    another: 'ثبت درخواست جدید',
    emailAddress: 'info@tbmgroup.ir',
    trust: [
      'اطلاعات شما فقط برای پیگیری همین درخواست استفاده می‌شود.',
      'پاسخ‌گویی در ساعات کاری: شنبه تا پنجشنبه، ۸ تا ۱۷',
      'از شماره تماس شما برای تبلیغات استفاده نمی‌شود.',
    ],
  },
  en: {
    group: 'Service group',
    groupPlaceholder: 'Select a group',
    groupOptions: ['Product services', 'After-sales support', 'Project consulting and design', 'Parts and equipment supply'],
    category: 'Service category',
    categoryOptions: ['UPS systems', 'Voltage stabilizers', 'Power protectors', 'Generator sets', 'Solar systems', 'Industrial variac', 'Diesel generator projects'],
    subcategory: 'Service type',
    subcategoryOptions: ['Consultation and selection', 'Installation and commissioning', 'Maintenance', 'Specialist repair', 'Spare parts', 'Inspection and diagnostics'],
    requestType: 'Request type',
    requestTypeOptions: ['Technical consultation', 'Installation request', 'Repair request', 'Scheduled maintenance', 'Price quotation', 'Other'],
    model: 'Equipment or project model (optional)',
    modelPlaceholder: 'e.g. model name or project name',
    message: 'Request details',
    messagePlaceholder: 'Describe the issue or your request with as much detail as possible...',
    name: 'Full name',
    namePlaceholder: 'Enter your full name',
    phone: 'Phone number',
    phonePlaceholder: 'Enter your phone number',
    email: 'Email (optional)',
    emailPlaceholder: 'Enter your email',
    date: 'Purchase date (optional)',
    technician: 'Installation specialist (optional)',
    technicianPlaceholder: 'Enter the specialist name',
    documents: 'Send documents and attachments',
    documentsText: 'For invoices, warranty cards, photos or technical files, please use the official TBM email:',
    submit: 'Submit request',
    submitting: 'Submitting...',
    required: 'This field is required.',
    invalidPhone: 'Please enter a valid phone number.',
    invalidEmail: 'Please enter a valid email address.',
    successTitle: 'Your request has been submitted.',
    successText: 'The TBM team will review your request and contact you to follow up.',
    errorTitle: 'The request could not be submitted.',
    errorText: 'Please check your connection and try again.',
    another: 'Submit another request',
    emailAddress: 'info@tbmgroup.ir',
    trust: [
      'Your details are used only to follow up on this request.',
      'Response during working hours: Saturday–Thursday, 08:00–17:00',
      'Your phone number is not used for advertising.',
    ],
  },
  ar: {
    group: 'مجموعة الخدمات',
    groupPlaceholder: 'اختر المجموعة',
    groupOptions: ['خدمات المنتجات', 'خدمات ما بعد البيع', 'استشارات وتصميم المشاريع', 'توفير القطع والمعدات'],
    category: 'فئة الخدمة',
    categoryOptions: ['أنظمة UPS', 'مثبتات الجهد', 'واقيات الكهرباء', 'المولدات', 'أنظمة الطاقة الشمسية', 'المحول المتغير الصناعي', 'مشاريع مولدات الديزل'],
    subcategory: 'نوع الخدمة',
    subcategoryOptions: ['الاستشارة والاختيار', 'التركيب والتشغيل', 'الصيانة', 'الإصلاح المتخصص', 'قطع الغيار', 'الفحص والتشخيص'],
    requestType: 'نوع الطلب',
    requestTypeOptions: ['استشارة فنية', 'طلب تركيب', 'طلب إصلاح', 'صيانة دورية', 'طلب سعر', 'أخرى'],
    model: 'طراز الجهاز أو المشروع (اختياري)',
    modelPlaceholder: 'مثلاً اسم الطراز أو المشروع',
    message: 'تفاصيل الطلب',
    messagePlaceholder: 'اشرح المشكلة أو طلبك بالتفصيل...',
    name: 'الاسم الكامل',
    namePlaceholder: 'أدخل اسمك الكامل',
    phone: 'رقم الهاتف',
    phonePlaceholder: 'أدخل رقم هاتفك',
    email: 'البريد الإلكتروني (اختياري)',
    emailPlaceholder: 'أدخل بريدك الإلكتروني',
    date: 'تاريخ الشراء (اختياري)',
    technician: 'فني التركيب (اختياري)',
    technicianPlaceholder: 'أدخل اسم الفني',
    documents: 'إرسال المستندات والمرفقات',
    documentsText: 'لإرسال الفواتير أو بطاقات الضمان أو الصور أو الملفات الفنية، يرجى استخدام بريد TBM الرسمي:',
    submit: 'إرسال الطلب',
    submitting: 'جارٍ الإرسال...',
    required: 'هذا الحقل مطلوب.',
    invalidPhone: 'يرجى إدخال رقم هاتف صحيح.',
    invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    successTitle: 'تم إرسال طلبك بنجاح.',
    successText: 'سيقوم فريق TBM بمراجعة طلبك والتواصل معك للمتابعة.',
    errorTitle: 'تعذر إرسال الطلب.',
    errorText: 'يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
    another: 'إرسال طلب آخر',
    emailAddress: 'info@tbmgroup.ir',
    trust: [
      'تُستخدم بياناتكم فقط لمتابعة هذا الطلب.',
      'الاستجابة خلال ساعات العمل: السبت إلى الخميس، 8:00–17:00',
      'لا نستخدم رقم هاتفكم للإعلانات.',
    ],
  },
} satisfies Record<Locale, Record<string, string | string[]>>

const normalizeDigits = (value: string) =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10))

export function ServiceRequestForm({ locale }: { locale: Locale }) {
  const t = formCopy[locale] ?? formCopy.fa
  const [status, setStatus] = useState<Status>('idle')
  const [feedback, setFeedback] = useState('')
  const [phoneError, setPhoneError] = useState(false)
  const [emailError, setEmailError] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const name = String(values.get('name') || '').trim()
    const phone = normalizeDigits(String(values.get('phone') || '').trim())
    const email = String(values.get('email') || '').trim()
    const serviceGroup = String(values.get('serviceGroup') || '')
    const category = String(values.get('category') || '')
    const subcategory = String(values.get('subcategory') || '')
    const requestType = String(values.get('requestType') || '')
    const model = String(values.get('model') || '').trim()
    const message = String(values.get('message') || '').trim()
    const purchaseDate = String(values.get('purchaseDate') || '')
    const technician = String(values.get('technician') || '').trim()
    const consent = values.get('consent') === 'on'

    const validPhone = /^[+0-9\s()-]{8,24}$/.test(phone)
    const validEmail = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    setPhoneError(!validPhone)
    setEmailError(!validEmail)
    if (!name || !validPhone || !validEmail || !message || !consent) return

    setStatus('submitting')
    setFeedback('')

    const details = [
      'Service group: ' + serviceGroup,
      'Category: ' + category,
      'Service type: ' + subcategory,
      'Request type: ' + requestType,
      model ? 'Equipment / project: ' + model : '',
      purchaseDate ? 'Purchase / warranty date: ' + purchaseDate : '',
      technician ? 'Installation specialist: ' + technician : '',
      '',
      message,
    ].filter(Boolean).join('\n')

    try {
      const response = await fetch('/api/leads/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || undefined,
          message: details,
          locale,
          sourcePath: '/' + locale + '/services',
          requestType: 'after_sales',
          consent,
          attribution: getAttribution(),
        }),
      })
      if (!response.ok) throw new Error('Lead submission failed')
      setStatus('success')
      trackEvent('generate_lead', { form: 'service_request', source_path: '/' + locale + '/services' })
      setFeedback(t.successText as string)
      form.reset()
      setPhoneError(false)
      setEmailError(false)
    } catch {
      setStatus('error')
      setFeedback(t.errorText as string)
    }
  }

  if (status === 'success') {
    return (
      <div className={styles.formFeedback} data-status="success" role="status" aria-live="polite">
        <CheckCircle2 size={22} />
        <strong>{t.successTitle}</strong>
        <p>{feedback}</p>
        <button type="button" onClick={() => setStatus('idle')}>{t.another}</button>
      </div>
    )
  }

  return (
    <form className={styles.requestForm} onSubmit={handleSubmit}>
      <label className={styles.requestField}>
        <span>{t.group}</span>
        <select name="serviceGroup" defaultValue="" required>
          <option value="" disabled>{t.groupPlaceholder}</option>
          {(t.groupOptions as string[]).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>

      <label className={styles.requestField}>
        <span>{t.category}</span>
        <select name="category" defaultValue="" required>
          <option value="" disabled>{t.groupPlaceholder}</option>
          {(t.categoryOptions as string[]).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>

      <label className={styles.requestField}>
        <span>{t.subcategory}</span>
        <select name="subcategory" defaultValue="">
          <option value="">{t.groupPlaceholder}</option>
          {(t.subcategoryOptions as string[]).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>

      <label className={styles.requestField}>
        <span>{t.requestType}</span>
        <select name="requestType" defaultValue="" required>
          <option value="" disabled>{t.groupPlaceholder}</option>
          {(t.requestTypeOptions as string[]).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>

      <label className={styles.requestField}>
        <span>{t.model}</span>
        <input name="model" placeholder={t.modelPlaceholder as string} />
      </label>

      <label className={styles.requestField}>
        <span>{t.message}</span>
        <textarea name="message" rows={3} minLength={8} required placeholder={t.messagePlaceholder as string} />
      </label>

      <label className={styles.requestField}>
        <span>{t.name}</span>
        <input name="name" autoComplete="name" required minLength={2} placeholder={t.namePlaceholder as string} />
      </label>

      <label className={styles.requestField}>
        <span>{t.phone}</span>
        <input
          name="phone"
          autoComplete="tel"
          dir="ltr"
          inputMode="tel"
          required
          placeholder={t.phonePlaceholder as string}
          aria-invalid={phoneError}
          onChange={() => { if (phoneError) setPhoneError(false) }}
        />
        {phoneError && <small>{t.invalidPhone}</small>}
      </label>

      <label className={styles.requestField}>
        <span>{t.email}</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          inputMode="email"
          placeholder={t.emailPlaceholder as string}
          aria-invalid={emailError}
          onChange={() => { if (emailError) setEmailError(false) }}
        />
        {emailError && <small>{t.invalidEmail}</small>}
      </label>

      <label className={styles.requestField}>
        <span>{t.date}</span>
        <input name="purchaseDate" type="date" />
      </label>

      <label className={styles.requestField}>
        <span>{t.technician}</span>
        <input name="technician" placeholder={t.technicianPlaceholder as string} />
      </label>

      <div className={styles.formHelp}>
        <CloudUpload size={27} />
        <div>
          <strong>{t.documents}</strong>
          <div>{t.documentsText}</div>
          <a href="mailto:info@tbmgroup.ir?subject=TBM%20Service%20Request">{t.emailAddress}</a>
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

      <label className={styles.consentRow}>
        <input type="checkbox" name="consent" required />
        <span>{consentText[locale] || consentText.fa}</span>
      </label>

      <button className={styles.formSubmit} type="submit" disabled={status === 'submitting'}>
        <Send size={15} />
        {status === 'submitting' ? t.submitting : t.submit}
      </button>

      {status === 'error' && (
        <p className={styles.formFeedback} data-status="error" role="alert">
          <AlertCircle size={18} />
          <strong>{t.errorTitle}</strong>
          <span>{feedback}</span>
        </p>
      )}
    </form>
  )
}
