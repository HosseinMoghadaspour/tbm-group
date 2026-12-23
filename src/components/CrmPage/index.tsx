'use client'

import { useState, type FormEvent } from 'react'
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Headphones,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react'

import { BrandLogo } from '@/components/BrandLogo'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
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
  trust: string[]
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
    eyebrow: 'گروه صنعتی TBM / ثبت درخواست',
    title: 'ثبت و پیگیری درخواست مشتری',
    subtitle: 'فرم ساده برای ثبت درخواست؛ کارشناسان TBM آن را بررسی و پیگیری می‌کنند.',
    benefits: [
      { title: 'بررسی کارشناسی', text: 'درخواست شما توسط کارشناسان TBM بررسی می‌شود' },
      { title: 'پیگیری شفاف', text: 'کد پیگیری دریافت می‌کنید و می‌توانید درخواست را پیگیری کنید' },
      { title: 'فرم راهنمادار', text: 'پرسش‌های مرحله‌به‌مرحله با توضیح ساده' },
      { title: 'پاسخگویی سریع', text: 'پاسخگویی در کوتاه‌ترین زمان ممکن' },
    ],
    steps: ['اطلاعات تماس', 'موضوع درخواست', 'اطلاعات برق و مصرف', 'توضیحات تکمیلی', 'آدرس و زمان تماس', 'ثبت نهایی'],
    sectionTitles: ['اطلاعات تماس', 'موضوع درخواست', 'اطلاعات برق و مصرف', 'توضیحات تکمیلی', 'آدرس و زمان تماس (اختیاری)', 'فوریت و تأیید نهایی'],
    fields: {
      name: 'نام و نام خانوادگی',
      phone: 'شماره تماس',
      email: 'ایمیل',
      company: 'نام شرکت یا سازمان',
      position: 'سمت شغلی',
      nationalId: 'کد ملی',
      requestType: 'نوع درخواست',
      productCategory: 'محصول موردنیاز',
      modelOrCapacity: 'مدل یا ظرفیت (اگر می‌دانید)',
      description: 'شرح درخواست',
      inputVoltage: 'ولتاژ برق محل',
      consumersCount: 'تعداد دستگاه‌ها',
      powerConsumption: 'توان مصرفی',
      loadType: 'نوع دستگاه‌ها',
      sitePowerStatus: 'وضعیت برق محل',
      supportNeeded: 'پشتیبانی موردنیاز',
      technicalNeeds: 'نیازهای اضافه',
      files: 'ارسال فایل‌ها و مدارک',
      province: 'استان',
      city: 'شهر',
      postalCode: 'کد پستی',
      address: 'آدرس کامل',
      preferredDate: 'تاریخ تماس ترجیحی',
      preferredTime: 'بازه زمانی تماس',
      urgency: 'درجه فوریت',
      consent: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    },
    placeholders: {
      name: 'نام و نام خانوادگی خود را وارد کنید',
      phone: 'شماره تماس خود را وارد کنید',
      email: 'ایمیل خود را وارد کنید',
      company: 'نام شرکت یا سازمان',
      position: 'سمت شغلی خود را وارد کنید',
      nationalId: 'کد ملی',
      modelOrCapacity: 'مثلاً ۱۰۰۰۰ ولت‌آمپر (VA) یا نام مدل',
      requestType: 'انتخاب کنید',
      productCategory: 'انتخاب کنید',
      description: 'مثلاً: برای منزل استابلایزر می‌خواهم / دستگاه یو پی اس من خطا می‌دهد...',
      inputVoltage: 'مثلاً ۲۲۰ ولت یا ۳۸۰ ولت',
      consumersCount: 'مثلاً ۵ دستگاه',
      powerConsumption: 'مثلاً ۵۰۰۰ وات (روی پلاک دستگاه نوشته شده)',
      loadType: 'مثلاً موتور، کولر، یخچال، سرور یا دستگاه صنعتی',
      sitePowerStatus: 'مثلاً قطعی مکرر، ولتاژ پایین یا نوسان شدید',
      supportNeeded: 'مثلاً نصب، آموزش، تعمیر یا تأمین قطعه',
      province: 'استان',
      city: 'شهر',
      postalCode: 'کد پستی',
      address: 'آدرس کامل محل نصب',
      preferredDate: 'تاریخ تماس',
      preferredTime: 'مثلاً صبح یا بعدازظهر',
    },
    requestOptions: [
      { value: 'price_quote', label: 'استعلام قیمت' },
      { value: 'technical_consultation', label: 'مشاوره خرید و انتخاب محصول' },
      { value: 'after_sales', label: 'پشتیبانی و خدمات پس از فروش' },
      { value: 'complaint', label: 'ثبت شکایت' },
      { value: 'other', label: 'سایر' },
    ],
    productOptions: [
      { value: 'stabilizer', label: 'استابلایزر (تثبیت‌کننده ولتاژ)' },
      { value: 'ups', label: 'یو پی اس (برق پشتیبان بدون وقفه)' },
      { value: 'protector', label: 'محافظ برق' },
      { value: 'generator', label: 'موتور برق' },
      { value: 'solar', label: 'سیستم خورشیدی' },
      { value: 'industrial_panel', label: 'تابلو برق صنعتی' },
      { value: 'diesel_generator', label: 'دیزل ژنراتور' },
      { value: 'other', label: 'سایر / نمی‌دانم' },
    ],
    urgencyOptions: [
      { value: 'normal', label: 'عادی', text: 'در زمان معمول' },
      { value: 'important', label: 'مهم', text: 'در اولویت بررسی' },
      { value: 'urgent', label: 'فوری', text: 'نیاز به اقدام سریع' },
      { value: 'sos', label: 'اضطراری', text: 'برای شرایط اضطراری مثل قطعی کامل برق' },
    ],
    technicalOptions: [
      { value: 'single_phase', label: 'تک‌فاز' },
      { value: 'three_phase', label: 'سه‌فاز' },
      { value: 'installation', label: 'نصب و راه‌اندازی' },
      { value: 'training', label: 'آموزش استفاده' },
      { value: 'maintenance', label: 'قرارداد نگهداری' },
      { value: 'emergency_support', label: 'پشتیبانی اضطراری' },
      { value: 'remote_monitoring', label: 'پایش از راه دور' },
      { value: 'energy_audit', label: 'بهینه‌سازی مصرف برق' },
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
    process: ['ثبت درخواست در سایت', 'بررسی توسط کارشناسان', 'تماس برای تکمیل اطلاعات', 'پیشنهاد راهکار مناسب', 'پیگیری و پاسخ نهایی'],
    supportTitle: 'پشتیبانی و ارتباط',
    supportText: 'برای راهنمایی و مشاوره با ما در ارتباط باشید',
    supportHours: 'شنبه تا پنجشنبه، ۸ تا ۱۷',
    supportButton: 'ارسال درخواست',
    consent: 'با ثبت این فرم، با ذخیره اطلاعات و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    trust: [
      'اطلاعات شما فقط برای پیگیری همین درخواست استفاده می‌شود.',
      'پاسخ‌گویی در ساعات کاری: شنبه تا پنجشنبه، ۸ تا ۱۷',
      'از شماره تماس شما برای تبلیغات استفاده نمی‌شود.',
    ],
    submit: 'ثبت نهایی درخواست',
    submitting: 'در حال ثبت...',
    successTitle: 'درخواست شما با موفقیت ثبت شد.',
    successText: 'کد پیگیری زیر را ذخیره کنید. کارشناسان TBM درخواست شما را بررسی و با شما تماس می‌گیرند.',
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
    voiceTitle: 'توضیحات بیشتر',
    voiceText: 'هر توضیح اضافه‌ای که به بررسی درخواست کمک می‌کند اینجا بنویسید.',
    fileText: 'در این فرم امکان بارگذاری فایل وجود ندارد. فایل‌ها را به info@tbmgroup.ir ایمیل کنید و نام و شماره تماس خود را بنویسید.',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP / REQUEST',
    title: 'Register and Track Your Request',
    subtitle: 'A simple request form; TBM specialists review and follow up on every request.',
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
      { value: 'sos', label: 'Emergency', text: 'For emergency situations such as a full outage' },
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
    trust: [
      'Your details are used only to follow up on this request.',
      'Response during working hours: Saturday–Thursday, 08:00–17:00',
      'Your phone number is not used for advertising.',
    ],
    submit: 'Submit request',
    submitting: 'Submitting...',
    successTitle: 'Your request has been submitted successfully.',
    successText: 'Save the tracking code below. TBM specialists will review your request and contact you.',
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
    voiceTitle: 'Additional details',
    voiceText: 'Add any extra details that help us review your request.',
    fileText: 'Files cannot be uploaded in this form. Email them to info@tbmgroup.ir and include your name and phone number.',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية / تسجيل الطلب',
    title: 'تسجيل طلب العميل ومتابعته',
    subtitle: 'نموذج بسيط لتسجيل الطلب؛ يراجعه مختصو TBM ويتابعونه معك.',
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
      { value: 'sos', label: 'طارئ', text: 'لحالات الطوارئ مثل انقطاع الكهرباء الكامل' },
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
    trust: [
      'تُستخدم بياناتكم فقط لمتابعة هذا الطلب.',
      'الاستجابة خلال ساعات العمل: السبت إلى الخميس، 8:00–17:00',
      'لا نستخدم رقم هاتفكم للإعلانات.',
    ],
    submit: 'تسجيل الطلب النهائي',
    submitting: 'جارٍ التسجيل...',
    successTitle: 'تم تسجيل طلبك بنجاح.',
    successText: 'احفظ رمز التتبع أدناه. سيراجع مختصو TBM طلبك ويتواصلون معك.',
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
    voiceTitle: 'تفاصيل إضافية',
    voiceText: 'اكتب أي تفاصيل إضافية تساعدنا في مراجعة طلبك.',
    fileText: 'لا يمكن رفع الملفات في هذا النموذج. أرسلها إلى info@tbmgroup.ir مع ذكر اسمك ورقم هاتفك.',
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
  const contact = contactContent[locale] ?? contactContent.fa
  const email = contact.emailAddresses.main
  const logoAlt = locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'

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
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo className={styles.heroBrandLogo} width={160} height={59} priority alt={logoAlt} />
          </div>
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
            <a href={'mailto:' + email}><Mail size={14} />{email}</a>
            <span><Clock size={14} />{t.supportHours}</span>
            <a className={styles.supportButton} href="#crm-form">{t.supportButton}</a>
          </section>
          <div className={styles.supportPhones}>
            <SupportPhoneList
              locale={locale}
              layout="list"
              dense
              ids={['tehran', 'salesPrimary', 'afterSales', 'emergency']}
            />
          </div>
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
                  <label><span>{t.fields.company} <i>{t.optional}</i></span><input value={form.company} onChange={(e) => update('company', e.target.value)} placeholder={t.placeholders.company} maxLength={160} /></label>
                  <label><span>{t.fields.position} <i>{t.optional}</i></span><input value={form.position} onChange={(e) => update('position', e.target.value)} placeholder={t.placeholders.position} maxLength={120} /></label>
                  <label><span>{t.fields.nationalId} <i>{t.optional}</i></span><input dir="ltr" value={form.nationalId} onChange={(e) => update('nationalId', e.target.value)} placeholder={t.placeholders.nationalId} maxLength={30} /></label>
                </div>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(2)}</span>{t.sectionTitles[1]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.requestType} *</span><select required value={form.requestType} onChange={(e) => update('requestType', e.target.value)}><option value="" disabled>{t.placeholders.requestType || '—'}</option>{t.requestOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label><span>{t.fields.productCategory} *</span><select required value={form.productCategory} onChange={(e) => update('productCategory', e.target.value)}><option value="" disabled>{t.placeholders.productCategory || '—'}</option>{t.productOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label><span>{t.fields.modelOrCapacity} <i>{t.optional}</i></span><input value={form.modelOrCapacity} onChange={(e) => update('modelOrCapacity', e.target.value)} placeholder={t.placeholders.modelOrCapacity} maxLength={160} /></label>
                </div>
                <label className={styles.fullField}><span>{t.fields.description} *</span><textarea required rows={4} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder={t.placeholders.description} maxLength={2000} /></label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(3)}</span>{t.sectionTitles[2]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.inputVoltage} <i>{t.optional}</i></span><input value={form.inputVoltage} onChange={(e) => update('inputVoltage', e.target.value)} placeholder={t.placeholders.inputVoltage} maxLength={120} /></label>
                  <label><span>{t.fields.consumersCount} <i>{t.optional}</i></span><input value={form.consumersCount} onChange={(e) => update('consumersCount', e.target.value)} placeholder={t.placeholders.consumersCount} maxLength={60} /></label>
                  <label><span>{t.fields.powerConsumption} <i>{t.optional}</i></span><input value={form.powerConsumption} onChange={(e) => update('powerConsumption', e.target.value)} placeholder={t.placeholders.powerConsumption} maxLength={120} /></label>
                  <label><span>{t.fields.loadType} <i>{t.optional}</i></span><input value={form.loadType} onChange={(e) => update('loadType', e.target.value)} placeholder={t.placeholders.loadType} maxLength={120} /></label>
                  <label><span>{t.fields.sitePowerStatus} <i>{t.optional}</i></span><input value={form.sitePowerStatus} onChange={(e) => update('sitePowerStatus', e.target.value)} placeholder={t.placeholders.sitePowerStatus} maxLength={160} /></label>
                  <label><span>{t.fields.supportNeeded} <i>{t.optional}</i></span><input value={form.supportNeeded} onChange={(e) => update('supportNeeded', e.target.value)} placeholder={t.placeholders.supportNeeded} maxLength={160} /></label>
                </div>
                <div className={styles.chips}>
                  {t.technicalOptions.map((option) => (
                    <button type="button" key={option.value} className={form.technicalNeeds.includes(option.value) ? styles.chipActive : styles.chip} onClick={() => toggleTechnical(option.value)}>
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.fileField}>
                  <span>{t.fields.files}</span>
                  <span className={styles.fileBox}>
                    <Mail size={17} />
                    <span>{t.fileText}</span>
                  </span>
                  <a className={styles.fileLink} href={'mailto:' + email + '?subject=TBM%20Request'} dir="ltr">{email}</a>
                </div>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(4)}</span>{t.sectionTitles[3]}</h2>
                <p className={styles.sectionText}>{t.voiceText}</p>
                <label className={styles.fullField}><span>{t.voiceTitle} <i>{t.optional}</i></span><textarea rows={3} value={form.audioNote} onChange={(e) => update('audioNote', e.target.value)} placeholder={t.voiceText} maxLength={1000} /></label>
              </section>

              <section className={styles.formSection}>
                <h2><span>{numberFormat.format(5)}</span>{t.sectionTitles[4]}</h2>
                <div className={styles.fieldGrid}>
                  <label><span>{t.fields.province} <i>{t.optional}</i></span><input value={form.province} onChange={(e) => update('province', e.target.value)} placeholder={t.placeholders.province} maxLength={120} /></label>
                  <label><span>{t.fields.city} <i>{t.optional}</i></span><input value={form.city} onChange={(e) => update('city', e.target.value)} placeholder={t.placeholders.city} maxLength={120} /></label>
                  <label><span>{t.fields.postalCode} <i>{t.optional}</i></span><input dir="ltr" value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} placeholder={t.placeholders.postalCode} maxLength={30} /></label>
                  <label><span>{t.fields.preferredDate} <i>{t.optional}</i></span><input type="date" value={form.preferredDate} onChange={(e) => update('preferredDate', e.target.value)} /></label>
                  <label><span>{t.fields.preferredTime} <i>{t.optional}</i></span><input value={form.preferredTime} onChange={(e) => update('preferredTime', e.target.value)} placeholder={t.placeholders.preferredTime} maxLength={60} /></label>
                </div>
                <label className={styles.fullField}><span>{t.fields.address} <i>{t.optional}</i></span><textarea rows={2} value={form.address} onChange={(e) => update('address', e.target.value)} placeholder={t.placeholders.address} maxLength={500} /></label>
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
                <ul className={styles.trustRow}>
                  {t.trust.map((item, index) => {
                    const Icon = [ShieldCheck, Clock, Lock][index] ?? ShieldCheck
                    return (
                      <li key={item}>
                        <Icon size={14} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    )
                  })}
                </ul>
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
