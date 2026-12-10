'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Headphones,
  Lock,
  Mail,
  PhoneCall,
  Send,
  ShieldCheck,
  Upload,
  Users,
  Zap,
} from 'lucide-react'

import { HeroPowerScene } from '@/components/TbmHome/HeroPowerScene'
import { contactContent } from '@/data/contact-content'
import type { Locale } from '@/i18n/routing'
import { getAttribution } from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'

import styles from './crm.module.css'

type Option = { value: string; label: string }

type Copy = {
  eyebrow: string
  title: string
  subtitle: string
  benefits: { title: string; text: string }[]
  steps: string[]
  sectionTitles: string[]
  fields: Record<string, string>
  placeholders: Record<string, string>
  requestOptions: Option[]
  productOptions: Option[]
  urgencyOptions: { value: string; label: string; text: string }[]
  technicalOptions: Option[]
  summary: { title: string; name: string; company: string; request: string; product: string; urgency: string; status: string; notSubmitted: string; submitted: string }
  processTitle: string
  process: string[]
  supportTitle: string
  supportText: string
  supportHours: string
  supportButton: string
  consent: string
  submit: string
  submitting: string
  successTitle: string
  successText: string
  trackingLabel: string
  newRequest: string
  error: string
  stats: { value: string; label: string }[]
  optional: string
  required: string
  voiceTitle: string
  voiceText: string
  fileText: string
}

const copy: Record<Locale, Copy> = {
  fa: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CRM',
    title: 'سامانه CRM و ثبت درخواست مشتری',
    subtitle: 'ثبت هوشمند درخواست‌ها؛ نیازسنجی دقیق و پیگیری حرفه‌ای',
    benefits: [
      { title: 'تحلیل فنی دقیق', text: 'بررسی تخصصی توسط کارشناسان' },
      { title: 'پیگیری شفاف', text: 'دریافت کد پیگیری و مشاهده وضعیت' },
      { title: 'فرم حرفه‌ای و استاندارد', text: 'فرم چندبخشی با راهنمای گام‌به‌گام' },
      { title: 'پاسخگویی سریع', text: 'پاسخگویی در کوتاه‌ترین زمان ممکن' },
    ],
    steps: ['اطلاعات فردی', 'موضوع درخواست', 'اطلاعات فنی و نیازمندی', 'توضیحات تکمیلی', 'آدرس و زمان تماس', 'ثبت نهایی'],
    sectionTitles: ['اطلاعات فردی', 'موضوع درخواست', 'اطلاعات فنی و نیازمندی', 'توضیحات تکمیلی و یادداشت صوتی', 'آدرس و زمان تماس', 'درجه فوریت و تأیید نهایی'],
    fields: {
      name: 'نام و نام خانوادگی',
      phone: 'شماره تماس',
      email: 'ایمیل',
      company: 'نام شرکت / سازمان',
      position: 'سمت',
      nationalId: 'کد ملی / شناسه',
      requestType: 'نوع درخواست',
      productCategory: 'دسته محصول',
      modelOrCapacity: 'مدل یا ظرفیت موردنیاز',
      description: 'شرح نیاز',
      inputVoltage: 'ولتاژ ورودی',
      consumersCount: 'تعداد مصرف‌کننده',
      powerConsumption: 'توان مصرفی',
      loadType: 'نوع بار',
      sitePowerStatus: 'وضعیت برق سایت',
      supportNeeded: 'نیاز به پشتیبانی',
      technicalNeeds: 'مشخصات فنی',
      files: 'فایل‌ها و مدارک',
      province: 'استان',
      city: 'شهر',
      postalCode: 'کد پستی',
      address: 'آدرس کامل',
      preferredDate: 'تاریخ تماس ترجیحی',
      preferredTime: 'بازه زمانی',
      urgency: 'درجه فوریت',
      consent: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    },
    placeholders: {
      name: 'نام و نام خانوادگی خود را وارد کنید',
      phone: 'شماره تماس خود را وارد کنید',
      email: 'ایمیل خود را وارد کنید',
      company: 'نام شرکت یا سازمان',
      position: 'سمت خود را وارد کنید',
      nationalId: 'کد ملی یا شناسه',
      modelOrCapacity: 'مثلاً 10000VA یا مدل مشخص',
      requestType: 'انتخاب کنید',
      productCategory: 'انتخاب کنید',
      description: 'نیاز یا مشکل خود را توضیح دهید...',
      inputVoltage: 'مثلاً 220V یا 380V',
      consumersCount: 'تعداد تجهیزات یا مصرف‌کننده',
      powerConsumption: 'مثلاً 5000W',
      loadType: 'نوع بار مصرفی',
      sitePowerStatus: 'وضعیت برق محل نصب',
      supportNeeded: 'نوع پشتیبانی موردنیاز',
      province: 'استان',
      city: 'شهر',
      postalCode: 'کد پستی',
      address: 'آدرس کامل محل نصب',
      preferredDate: 'تاریخ تماس',
      preferredTime: 'بازه زمانی تماس',
    },
    requestOptions: [
      { value: 'price_quote', label: 'استعلام قیمت' },
      { value: 'technical_consultation', label: 'مشاوره فنی' },
      { value: 'after_sales', label: 'پشتیبانی و خدمات پس از فروش' },
      { value: 'complaint', label: 'ثبت شکایت' },
      { value: 'other', label: 'سایر' },
    ],
    productOptions: [
      { value: 'stabilizer', label: 'استابلایزر' },
      { value: 'ups', label: 'UPS' },
      { value: 'protector', label: 'محافظ برق' },
      { value: 'generator', label: 'موتور برق' },
      { value: 'solar', label: 'سیستم خورشیدی' },
      { value: 'industrial_panel', label: 'تابلو / پنل صنعتی' },
      { value: 'diesel_generator', label: 'دیزل ژنراتور' },
      { value: 'other', label: 'سایر' },
    ],
    urgencyOptions: [
      { value: 'normal', label: 'عادی', text: 'در سریع‌ترین زمان ممکن' },
      { value: 'important', label: 'مهم', text: 'در اولویت بررسی' },
      { value: 'urgent', label: 'فوری', text: 'نیاز به اقدام فوری' },
      { value: 'sos', label: 'بحرانی (SOS)', text: 'نیاز به اقدام فوری و فوری' },
    ],
    technicalOptions: [
      { value: 'single_phase', label: 'تک‌فاز' },
      { value: 'three_phase', label: 'سه‌فاز' },
      { value: 'installation', label: 'نیاز به نصب' },
      { value: 'training', label: 'نیاز به آموزش' },
      { value: 'maintenance', label: 'قرارداد نگهداری' },
      { value: 'emergency_support', label: 'پشتیبانی اضطراری' },
      { value: 'remote_monitoring', label: 'مانیتورینگ از راه دور' },
      { value: 'energy_audit', label: 'ممیزی انرژی' },
    ],
    summary: {
      title: 'خلاصه درخواست',
      name: 'نام و نام خانوادگی',
      company: 'شرکت / سازمان',
      request: 'نوع درخواست',
      product: 'دسته محصول',
      urgency: 'اولویت',
      status: 'وضعیت',
      notSubmitted: 'ثبت نشده',
      submitted: 'ثبت شد',
    },
    processTitle: 'فرآیند رسیدگی به درخواست شما',
    process: ['ثبت درخواست در سیستم', 'بررسی کارشناسان', 'نیازسنجی و جمع‌آوری اطلاعات', 'پیشنهاد راهکار مناسب', 'پیگیری و پاسخ نهایی'],
    supportTitle: 'پشتیبانی و ارتباط',
    supportText: 'برای راهنمایی و مشاوره با ما در ارتباط باشید',
    supportHours: 'شنبه تا پنجشنبه، ۸ تا ۱۷',
    supportButton: 'ارسال درخواست',
    consent: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    submit: 'ثبت نهایی درخواست',
    submitting: 'در حال ثبت...',
    successTitle: 'درخواست شما با موفقیت ثبت شد.',
    successText: 'درخواست شما در سامانه CRM گروه صنعتی TBM ثبت شد و برای کارشناسان ارسال گردید.',
    trackingLabel: 'کد پیگیری',
    newRequest: 'ثبت درخواست جدید',
    error: 'ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید یا با پشتیبانی TBM تماس بگیرید.',
    stats: [
      { value: '۱۰۰۰+', label: 'مشتری راضی' },
      { value: '۲۵۰+', label: 'پروژه موفق' },
      { value: 'تخصصی', label: 'پشتیبانی تخصصی' },
      { value: 'معتبر', label: 'گارانتی معتبر' },
      { value: 'امن', label: 'امنیت اطلاعات' },
    ],
    optional: 'اختیاری',
    required: 'الزامی',
    voiceTitle: 'ضبط صوت',
    voiceText: 'در صورت تمایل، توضیحات خود را به‌صورت فایل صوتی پیوست کنید.',
    fileText: 'حداکثر ۵ مگابایت — فرمت‌های مجاز: JPG، PDF، PNG، MP3',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CRM',
    title: 'TBM CRM and Customer Request System',
    subtitle: 'Smart request intake, precise needs assessment and professional follow-up',
    benefits: [
      { title: 'Accurate technical analysis', text: 'Reviewed by TBM specialists' },
      { title: 'Transparent follow-up', text: 'Tracking code and status visibility' },
      { title: 'Professional standard form', text: 'Structured sections with clear guidance' },
      { title: 'Fast response', text: 'Reply in the shortest possible time' },
    ],
    steps: ['Personal information', 'Request details', 'Technical requirements', 'Additional notes', 'Address and contact time', 'Final submission'],
    sectionTitles: ['Personal information', 'Request details', 'Technical requirements', 'Additional notes and voice note', 'Address and contact time', 'Priority and final confirmation'],
    fields: {
      name: 'Full name',
      phone: 'Phone number',
      email: 'Email',
      company: 'Company / organization',
      position: 'Position',
      nationalId: 'National ID / reference',
      requestType: 'Request type',
      productCategory: 'Product category',
      modelOrCapacity: 'Required model or capacity',
      description: 'Requirement description',
      inputVoltage: 'Input voltage',
      consumersCount: 'Number of consumers',
      powerConsumption: 'Power consumption',
      loadType: 'Load type',
      sitePowerStatus: 'Site power status',
      supportNeeded: 'Support needed',
      technicalNeeds: 'Technical requirements',
      files: 'Files and documents',
      province: 'Province',
      city: 'City',
      postalCode: 'Postal code',
      address: 'Full address',
      preferredDate: 'Preferred contact date',
      preferredTime: 'Preferred time window',
      urgency: 'Priority',
      consent: 'I agree to store my details and process this request by TBM specialists.',
    },
    placeholders: {
      name: 'Enter your full name',
      phone: 'Enter your phone number',
      email: 'Enter your email',
      company: 'Company or organization name',
      position: 'Your position',
      nationalId: 'National ID or reference',
      modelOrCapacity: 'e.g. 10000VA or a specific model',
      requestType: 'Select',
      productCategory: 'Select',
      description: 'Describe your requirement or problem...',
      inputVoltage: 'e.g. 220V or 380V',
      consumersCount: 'Number of devices or consumers',
      powerConsumption: 'e.g. 5000W',
      loadType: 'Type of load',
      sitePowerStatus: 'Power condition at the site',
      supportNeeded: 'Type of support needed',
      province: 'Province',
      city: 'City',
      postalCode: 'Postal code',
      address: 'Full installation address',
      preferredDate: 'Contact date',
      preferredTime: 'Contact time window',
    },
    requestOptions: [
      { value: 'price_quote', label: 'Request a quotation' },
      { value: 'technical_consultation', label: 'Technical consultation' },
      { value: 'after_sales', label: 'Service and after-sales' },
      { value: 'complaint', label: 'Complaint' },
      { value: 'other', label: 'Other' },
    ],
    productOptions: [
      { value: 'stabilizer', label: 'Voltage stabilizer' },
      { value: 'ups', label: 'UPS' },
      { value: 'protector', label: 'Power protector' },
      { value: 'generator', label: 'Generator' },
      { value: 'solar', label: 'Solar system' },
      { value: 'industrial_panel', label: 'Industrial panel' },
      { value: 'diesel_generator', label: 'Diesel generator' },
      { value: 'other', label: 'Other' },
    ],
    urgencyOptions: [
      { value: 'normal', label: 'Normal', text: 'As soon as possible' },
      { value: 'important', label: 'Important', text: 'Priority review' },
      { value: 'urgent', label: 'Urgent', text: 'Immediate action required' },
      { value: 'sos', label: 'Critical (SOS)', text: 'Critical and urgent action' },
    ],
    technicalOptions: [
      { value: 'single_phase', label: 'Single-phase' },
      { value: 'three_phase', label: 'Three-phase' },
      { value: 'installation', label: 'Installation required' },
      { value: 'training', label: 'Training required' },
      { value: 'maintenance', label: 'Maintenance contract' },
      { value: 'emergency_support', label: 'Emergency support' },
      { value: 'remote_monitoring', label: 'Remote monitoring' },
      { value: 'energy_audit', label: 'Energy audit' },
    ],
    summary: {
      title: 'Request summary',
      name: 'Full name',
      company: 'Company / organization',
      request: 'Request type',
      product: 'Product category',
      urgency: 'Priority',
      status: 'Status',
      notSubmitted: 'Not submitted',
      submitted: 'Submitted',
    },
    processTitle: 'How we handle your request',
    process: ['Request registered', 'Specialist review', 'Needs assessment and data collection', 'Recommended solution', 'Follow-up and final response'],
    supportTitle: 'Support and contact',
    supportText: 'Contact us for guidance and consultation',
    supportHours: 'Saturday–Thursday, 08:00–17:00',
    supportButton: 'Send request',
    consent: 'I agree to store my details and process this request by TBM specialists.',
    submit: 'Submit request',
    submitting: 'Submitting...',
    successTitle: 'Your request has been submitted successfully.',
    successText: 'Your request was saved in the TBM CRM and sent to the specialists.',
    trackingLabel: 'Tracking code',
    newRequest: 'Submit a new request',
    error: 'The request could not be saved. Please try again or contact TBM support.',
    stats: [
      { value: '1,000+', label: 'Satisfied customers' },
      { value: '250+', label: 'Successful projects' },
      { value: 'Expert', label: 'Specialized support' },
      { value: 'Valid', label: 'Trusted warranty' },
      { value: 'Secure', label: 'Data security' },
    ],
    optional: 'Optional',
    required: 'Required',
    voiceTitle: 'Voice note',
    voiceText: 'You may attach a voice note describing your request.',
    fileText: 'Maximum 5 MB — allowed: JPG, PDF, PNG, MP3',
  },
  ar: {
    eyebrow: 'TBM INDUSTRIAL GROUP / CRM',
    title: 'نظام CRM وتسجيل طلبات العملاء',
    subtitle: 'تسجيل ذكي للطلبات؛ تقييم دقيق للاحتياج ومتابعة احترافية',
    benefits: [
      { title: 'تحليل فني دقيق', text: 'مراجعة متخصصة من خبراء TBM' },
      { title: 'متابعة شفافة', text: 'رمز تتبع وإمكانية معرفة الحالة' },
      { title: 'نموذج احترافي ومعياري', text: 'أقسام منظمة مع إرشاد خطوة بخطوة' },
      { title: 'استجابة سريعة', text: 'رد في أقصر وقت ممكن' },
    ],
    steps: ['المعلومات الشخصية', 'موضوع الطلب', 'المتطلبات الفنية', 'ملاحظات إضافية', 'العنوان ووقت التواصل', 'التسجيل النهائي'],
    sectionTitles: ['المعلومات الشخصية', 'موضوع الطلب', 'المتطلبات الفنية', 'ملاحظات إضافية وملاحظة صوتية', 'العنوان ووقت التواصل', 'درجة الأولوية والتأكيد النهائي'],
    fields: {
      name: 'الاسم الكامل',
      phone: 'رقم الهاتف',
      email: 'البريد الإلكتروني',
      company: 'اسم الشركة / المؤسسة',
      position: 'المنصب',
      nationalId: 'الرقم الوطني / المرجع',
      requestType: 'نوع الطلب',
      productCategory: 'فئة المنتج',
      modelOrCapacity: 'الطراز أو السعة المطلوبة',
      description: 'وصف الاحتياج',
      inputVoltage: 'جهد الإدخال',
      consumersCount: 'عدد المستهلكين',
      powerConsumption: 'القدرة المستهلكة',
      loadType: 'نوع الحمل',
      sitePowerStatus: 'حالة الكهرباء في الموقع',
      supportNeeded: 'الدعم المطلوب',
      technicalNeeds: 'المتطلبات الفنية',
      files: 'الملفات والمستندات',
      province: 'المحافظة',
      city: 'المدينة',
      postalCode: 'الرمز البريدي',
      address: 'العنوان الكامل',
      preferredDate: 'تاريخ التواصل المفضل',
      preferredTime: 'الفترة الزمنية',
      urgency: 'درجة الأولوية',
      consent: 'أوافق على حفظ بياناتي ومعالجة الطلب من قبل خبراء TBM.',
    },
    placeholders: {
      name: 'أدخل اسمك الكامل',
      phone: 'أدخل رقم هاتفك',
      email: 'أدخل بريدك الإلكتروني',
      company: 'اسم الشركة أو المؤسسة',
      position: 'منصبك',
      nationalId: 'الرقم الوطني أو المرجع',
      modelOrCapacity: 'مثلاً 10000VA أو طراز محدد',
      requestType: 'اختر',
      productCategory: 'اختر',
      description: 'اشرح احتياجك أو مشكلتك...',
      inputVoltage: 'مثلاً 220V أو 380V',
      consumersCount: 'عدد الأجهزة أو المستهلكين',
      powerConsumption: 'مثلاً 5000W',
      loadType: 'نوع الحمل',
      sitePowerStatus: 'حالة الكهرباء في موقع التركيب',
      supportNeeded: 'نوع الدعم المطلوب',
      province: 'المحافظة',
      city: 'المدينة',
      postalCode: 'الرمز البريدي',
      address: 'عنوان التركيب الكامل',
      preferredDate: 'تاريخ التواصل',
      preferredTime: 'فترة التواصل',
    },
    requestOptions: [
      { value: 'price_quote', label: 'طلب عرض سعر' },
      { value: 'technical_consultation', label: 'استشارة فنية' },
      { value: 'after_sales', label: 'الدعم وخدمات ما بعد البيع' },
      { value: 'complaint', label: 'تقديم شكوى' },
      { value: 'other', label: 'أخرى' },
    ],
    productOptions: [
      { value: 'stabilizer', label: 'مثبت الجهد' },
      { value: 'ups', label: 'UPS' },
      { value: 'protector', label: 'واقي الجهد' },
      { value: 'generator', label: 'مولد كهرباء' },
      { value: 'solar', label: 'نظام شمسي' },
      { value: 'industrial_panel', label: 'لوحة صناعية' },
      { value: 'diesel_generator', label: 'مولد ديزل' },
      { value: 'other', label: 'أخرى' },
    ],
    urgencyOptions: [
      { value: 'normal', label: 'عادي', text: 'في أقرب وقت ممكن' },
      { value: 'important', label: 'مهم', text: 'مراجعة ذات أولوية' },
      { value: 'urgent', label: 'عاجل', text: 'يتطلب إجراءً فورياً' },
      { value: 'sos', label: 'حرج (SOS)', text: 'إجراء عاجل وحرج' },
    ],
    technicalOptions: [
      { value: 'single_phase', label: 'أحادي الطور' },
      { value: 'three_phase', label: 'ثلاثي الأطوار' },
      { value: 'installation', label: 'يحتاج تركيب' },
      { value: 'training', label: 'يحتاج تدريب' },
      { value: 'maintenance', label: 'عقد صيانة' },
      { value: 'emergency_support', label: 'دعم طارئ' },
      { value: 'remote_monitoring', label: 'مراقبة عن بعد' },
      { value: 'energy_audit', label: 'تدقيق الطاقة' },
    ],
    summary: {
      title: 'ملخص الطلب',
      name: 'الاسم الكامل',
      company: 'الشركة / المؤسسة',
      request: 'نوع الطلب',
      product: 'فئة المنتج',
      urgency: 'الأولوية',
      status: 'الحالة',
      notSubmitted: 'لم يتم التسجيل',
      submitted: 'تم التسجيل',
    },
    processTitle: 'كيف نعالج طلبك',
    process: ['تسجيل الطلب في النظام', 'مراجعة المختصين', 'تقييم الاحتياج وجمع المعلومات', 'اقتراح الحل المناسب', 'المتابعة والرد النهائي'],
    supportTitle: 'الدعم والتواصل',
    supportText: 'تواصل معنا للحصول على الإرشاد والاستشارة',
    supportHours: 'السبت–الخميس، 8:00–17:00',
    supportButton: 'إرسال الطلب',
    consent: 'أوافق على حفظ بياناتي ومعالجة الطلب من قبل خبراء TBM.',
    submit: 'تسجيل الطلب النهائي',
    submitting: 'جارٍ التسجيل...',
    successTitle: 'تم تسجيل طلبك بنجاح.',
    successText: 'تم حفظ طلبك في نظام CRM لمجموعة TBM وإرساله إلى المختصين.',
    trackingLabel: 'رمز التتبع',
    newRequest: 'تسجيل طلب جديد',
    error: 'تعذر حفظ الطلب. حاول مرة أخرى أو تواصل مع دعم TBM.',
    stats: [
      { value: '+1000', label: 'عميل راضٍ' },
      { value: '+250', label: 'مشروع ناجح' },
      { value: 'متخصص', label: 'دعم متخصص' },
      { value: 'معتمد', label: 'ضمان موثوق' },
      { value: 'آمن', label: 'أمن المعلومات' },
    ],
    optional: 'اختياري',
    required: 'مطلوب',
    voiceTitle: 'ملاحظة صوتية',
    voiceText: 'يمكنك إرفاق ملاحظة صوتية توضح طلبك.',
    fileText: 'الحد الأقصى 5 ميغابايت — الصيغ المسموحة: JPG، PDF، PNG، MP3',
  },
}

type FormState = {
  name: string
  phone: string
  email: string
  company: string
  position: string
  nationalId: string
  requestType: string
  productCategory: string
  modelOrCapacity: string
  description: string
  inputVoltage: string
  consumersCount: string
  powerConsumption: string
  loadType: string
  sitePowerStatus: string
  supportNeeded: string
  technicalNeeds: string[]
  files: string[]
  audioNote: string
  province: string
  city: string
  postalCode: string
  address: string
  preferredDate: string
  preferredTime: string
  urgency: string
  consent: boolean
}

const emptyForm: FormState = {
  name: '',
  phone: '',
  email: '',
  company: '',
  position: '',
  nationalId: '',
  requestType: '',
  productCategory: '',
  modelOrCapacity: '',
  description: '',
  inputVoltage: '',
  consumersCount: '',
  powerConsumption: '',
  loadType: '',
  sitePowerStatus: '',
  supportNeeded: '',
  technicalNeeds: [],
  files: [],
  audioNote: '',
  province: '',
  city: '',
  postalCode: '',
  address: '',
  preferredDate: '',
  preferredTime: '',
  urgency: 'normal',
  consent: false,
}

const optionLabel = (options: Option[], value: string) =>
  options.find((option) => option.value === value)?.label || '—'

export function CrmPage({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const numberFormat = new Intl.NumberFormat(
    locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-EG' : 'en-US',
  )
  const [form, setForm] = useState<FormState>(emptyForm)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [tracking, setTracking] = useState('')
  const phone = contactContent.fa.phoneNumbers.tehran
  const email = contactContent.fa.emailAddresses.main
  const phoneHref = '+98' + phone.replace(/\D/g, '').replace(/^0/, '')

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    if (status === 'error') setStatus('idle')
  }

  const toggleTechnical = (value: string) => {
    setForm((previous) => ({
      ...previous,
      technicalNeeds: previous.technicalNeeds.includes(value)
        ? previous.technicalNeeds.filter((item) => item !== value)
        : [...previous.technicalNeeds, value],
    }))
  }

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const names = Array.from(event.target.files || []).map((file) => file.name).slice(0, 6)
    update('files', names)
  }

  const reset = () => {
    setForm(emptyForm)
    setStatus('idle')
    setTracking('')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'submitting') return
    setStatus('submitting')

    try {
      const response = await fetch('/api/crm/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, locale, attribution: getAttribution() }),
      })
      const data = (await response.json()) as { trackingCode?: string; error?: string }
      if (!response.ok || !data.trackingCode) throw new Error(data.error || 'Request failed')

      trackEvent('generate_lead', { form: 'crm_request', source_path: '/' + locale + '/crm' })
      setTracking(data.trackingCode)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <main className={styles.page} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <section className={styles.hero}>
        <HeroPowerScene className={styles.heroScene} anchor={locale === 'en' ? 'right' : 'left'} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
          <div className={styles.benefits}>
            {t.benefits.map((benefit, index) => {
              const Icon = [Zap, ClipboardCheck, FileText, Clock][index]
              return (
                <div key={benefit.title}>
                  <Icon size={22} />
                  <strong>{benefit.title}</strong>
                  <small>{benefit.text}</small>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className={styles.layout}>
        <aside className={styles.summarySide}>
          <h2><FileText size={18} />{t.summary.title}</h2>
          <dl>
            <div><dt>{t.summary.name}</dt><dd>{form.name || '—'}</dd></div>
            <div><dt>{t.summary.company}</dt><dd>{form.company || '—'}</dd></div>
            <div><dt>{t.summary.request}</dt><dd>{optionLabel(t.requestOptions, form.requestType)}</dd></div>
            <div><dt>{t.summary.product}</dt><dd>{optionLabel(t.productOptions, form.productCategory)}</dd></div>
            <div><dt>{t.summary.urgency}</dt><dd>{optionLabel(t.urgencyOptions, form.urgency)}</dd></div>
            <div>
              <dt>{t.summary.status}</dt>
              <dd className={status === 'success' ? styles.statusDone : styles.statusPending}>
                {status === 'success' ? t.summary.submitted : t.summary.notSubmitted}
              </dd>
            </div>
          </dl>

          <section className={styles.process}>
            <h3>{t.processTitle}</h3>
            <ol>
              {t.process.map((step, index) => (
                <li key={step}>
                  <b>{index + 1}</b>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.support}>
            <h3><Headphones size={16} />{t.supportTitle}</h3>
            <p>{t.supportText}</p>
            <a href={'tel:' + phoneHref}><PhoneCall size={14} /><bdi>{phone}</bdi></a>
            <a href={'mailto:' + email}><Mail size={14} />{email}</a>
            <span><Clock size={14} />{t.supportHours}</span>
            <a className={styles.supportButton} href="#crm-form">{t.supportButton}</a>
          </section>
        </aside>

        <div className={styles.formColumn}>
          {status === 'success' ? (
            <section className={styles.successPanel}>
              <CheckCircle2 size={34} />
              <h2>{t.successTitle}</h2>
              <p>{t.successText}</p>
              <div className={styles.trackingBox}>
                <span>{t.trackingLabel}</span>
                <bdi>{tracking}</bdi>
              </div>
              <button type="button" onClick={reset}>{t.newRequest}</button>
            </section>
          ) : (
            <form id="crm-form" className={styles.form} onSubmit={submit}>
              <nav className={styles.steps} aria-label="Steps">
                {t.steps.map((step, index) => (
                  <span key={step}><b>{numberFormat.format(index + 1)}</b>{step}</span>
                ))}
              </nav>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(1)}</span>{t.sectionTitles[0]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.name} *</span><input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder={t.placeholders.name} maxLength={120} /></label>
                  <label><span>{t.fields.phone} *</span><input required type="tel" dir="ltr" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder={t.placeholders.phone} maxLength={40} /></label>
                  <label><span>{t.fields.email} <i>{t.optional}</i></span><input type="email" dir="ltr" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder={t.placeholders.email} maxLength={160} /></label>
                  <label><span>{t.fields.company}</span><input value={form.company} onChange={(e) => update('company', e.target.value)} placeholder={t.placeholders.company} maxLength={160} /></label>
                  <label><span>{t.fields.position}</span><input value={form.position} onChange={(e) => update('position', e.target.value)} placeholder={t.placeholders.position} maxLength={120} /></label>
                  <label><span>{t.fields.nationalId}</span><input dir="ltr" value={form.nationalId} onChange={(e) => update('nationalId', e.target.value)} placeholder={t.placeholders.nationalId} maxLength={30} /></label>
                </div>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(2)}</span>{t.sectionTitles[1]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.requestType} *</span><select required value={form.requestType} onChange={(e) => update('requestType', e.target.value)}><option value="" disabled>{t.placeholders.requestType || '—'}</option>{t.requestOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label><span>{t.fields.productCategory} *</span><select required value={form.productCategory} onChange={(e) => update('productCategory', e.target.value)}><option value="" disabled>{t.placeholders.productCategory || '—'}</option>{t.productOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label><span>{t.fields.modelOrCapacity}</span><input value={form.modelOrCapacity} onChange={(e) => update('modelOrCapacity', e.target.value)} placeholder={t.placeholders.modelOrCapacity} maxLength={160} /></label>
                </div>
                <label className={styles.fullField}><span>{t.fields.description} *</span><textarea required rows={4} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder={t.placeholders.description} maxLength={2000} /></label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(3)}</span>{t.sectionTitles[2]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.inputVoltage}</span><input value={form.inputVoltage} onChange={(e) => update('inputVoltage', e.target.value)} placeholder={t.placeholders.inputVoltage} maxLength={120} /></label>
                  <label><span>{t.fields.consumersCount}</span><input value={form.consumersCount} onChange={(e) => update('consumersCount', e.target.value)} placeholder={t.placeholders.consumersCount} maxLength={60} /></label>
                  <label><span>{t.fields.powerConsumption}</span><input value={form.powerConsumption} onChange={(e) => update('powerConsumption', e.target.value)} placeholder={t.placeholders.powerConsumption} maxLength={120} /></label>
                  <label><span>{t.fields.loadType}</span><input value={form.loadType} onChange={(e) => update('loadType', e.target.value)} placeholder={t.placeholders.loadType} maxLength={120} /></label>
                  <label><span>{t.fields.sitePowerStatus}</span><input value={form.sitePowerStatus} onChange={(e) => update('sitePowerStatus', e.target.value)} placeholder={t.placeholders.sitePowerStatus} maxLength={160} /></label>
                  <label><span>{t.fields.supportNeeded}</span><input value={form.supportNeeded} onChange={(e) => update('supportNeeded', e.target.value)} placeholder={t.placeholders.supportNeeded} maxLength={160} /></label>
                </div>
                <div className={styles.chips}>
                  {t.technicalOptions.map((option) => (
                    <button type="button" key={option.value} className={form.technicalNeeds.includes(option.value) ? styles.chipActive : styles.chip} onClick={() => toggleTechnical(option.value)}>
                      {option.label}
                    </button>
                  ))}
                </div>
                <label className={styles.fileField}>
                  <span>{t.fields.files}</span>
                  <span className={styles.fileBox}>
                    <Upload size={17} />
                    <span>{form.files.length ? form.files.join('، ') : t.fileText}</span>
                    <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf,.mp3" onChange={handleFiles} />
                  </span>
                </label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(4)}</span>{t.sectionTitles[3]}</h2>
                <p className={styles.sectionText}>{t.voiceText}</p>
                <label className={styles.fullField}><span>{t.voiceTitle}</span><textarea rows={3} value={form.audioNote} onChange={(e) => update('audioNote', e.target.value)} placeholder={t.voiceText} maxLength={1000} /></label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(5)}</span>{t.sectionTitles[4]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.province}</span><input value={form.province} onChange={(e) => update('province', e.target.value)} placeholder={t.placeholders.province} maxLength={120} /></label>
                  <label><span>{t.fields.city}</span><input value={form.city} onChange={(e) => update('city', e.target.value)} placeholder={t.placeholders.city} maxLength={120} /></label>
                  <label><span>{t.fields.postalCode}</span><input dir="ltr" value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} placeholder={t.placeholders.postalCode} maxLength={30} /></label>
                  <label><span>{t.fields.preferredDate}</span><input type="date" value={form.preferredDate} onChange={(e) => update('preferredDate', e.target.value)} /></label>
                  <label><span>{t.fields.preferredTime}</span><input value={form.preferredTime} onChange={(e) => update('preferredTime', e.target.value)} placeholder={t.placeholders.preferredTime} maxLength={60} /></label>
                </div>
                <label className={styles.fullField}><span>{t.fields.address}</span><textarea rows={2} value={form.address} onChange={(e) => update('address', e.target.value)} placeholder={t.placeholders.address} maxLength={500} /></label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(6)}</span>{t.sectionTitles[5]}</h2>
                <div className={styles.urgencyGrid}>
                  {t.urgencyOptions.map((option) => (
                    <label key={option.value} className={form.urgency === option.value ? styles.urgencyActive : styles.urgency}>
                      <input type="radio" name="urgency" value={option.value} checked={form.urgency === option.value} onChange={() => update('urgency', option.value)} />
                      <span><strong>{option.label}</strong><small>{option.text}</small></span>
                      {form.urgency === option.value && <CheckCircle2 size={16} />}
                    </label>
                  ))}
                </div>
                <label className={styles.consent}>
                  <input type="checkbox" required checked={form.consent} onChange={(e) => update('consent', e.target.checked)} />
                  <span>{t.consent}</span>
                </label>
                <button className={styles.submitButton} type="submit" disabled={status === 'submitting'}>
                  {status === 'submitting' ? t.submitting : t.submit}
                  <Send size={16} />
                </button>
                {status === 'error' && <p className={styles.error}>{t.error}</p>}
              </section>
            </form>
          )}
        </div>
      </div>

      <section className={styles.bottomStats}>
        {t.stats.map((stat, index) => {
          const Icon = [Users, BadgeCheck, Headphones, ShieldCheck, Lock][index]
          return (
            <div key={stat.label}>
              <Icon size={22} />
              <strong>{stat.value}</strong>
              <small>{stat.label}</small>
            </div>
          )
        })}
      </section>
    </main>
  )
}
