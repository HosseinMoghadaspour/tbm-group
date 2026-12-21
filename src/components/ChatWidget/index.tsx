'use client'

import { useSupportContact } from '@/components/SupportBand/SupportContactProvider'
import Image from 'next/image'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Headphones,
  ImagePlus,
  MessageCircle,
  Mic,
  Minus,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'

import type { Locale } from '@/i18n/routing'
import { getSupportPhones, supportHours, telHref } from '@/data/support'
import type { AdvisorIntent, RecommendationCandidate } from '@/lib/advisor/types'
import { getAttribution } from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'
import styles from './ChatWidget.module.css'

type Message = { role: 'user' | 'assistant'; content: string; candidates?: RecommendationCandidate[] }
type Suggestion = { label: string; prompt?: string; openLeadForm?: boolean; intent: AdvisorIntent }
type LeadFields = { name: string; phone: string; email: string; company: string; city: string }
type VoiceState = 'idle' | 'listening' | 'unsupported' | 'error'
type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}
type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: Event) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike
  webkitSpeechRecognition?: new () => SpeechRecognitionLike
}

type ChatCopy = {
  bubbleLabel: string
  title: string
  eyebrow: string
  online: string
  quickMode: string
  newChat: string
  greetingTitle: string
  greeting: string
  placeholder: string
  send: string
  sending: string
  close: string
  minimize: string
  callNow: string
  error: string
  privacy: string
  suggestionsTitle: string
  suggestions: Suggestion[]
  requestExpert: string
  leadTitle: string
  leadDescription: string
  leadName: string
  leadPhone: string
  leadEmail: string
  leadCompany: string
  leadCity: string
  leadConsent: string
  leadSubmit: string
  leadSubmitting: string
  leadSuccess: string
  leadError: string
  leadClose: string
  voice: string
  listening: string
  voiceUnsupported: string
  voiceError: string
  image: string
  imageConsent: string
  imageConsentRequired: string
  imageAnalyzing: string
  imageError: string
  imagePrompt: string
  candidateHeading: string
  candidatePending: string
  candidateQualified: string
  candidateCapacity: string
  candidateTechnology: string
  candidateWarranty: string
  candidateFit: string
  candidateOverall: string
  candidateConfidence: string
  candidateScoreCoverage: string
  candidateTierRecommended: string
  candidateTierEconomic: string
  candidateTierProfessional: string
  candidateEconomicCaveat: string
  candidateStockUnknown: string
  candidateStockAvailable: string
  candidateStockLimited: string
  candidateStockOrderable: string
  candidateStockProject: string
  candidateStockUnavailable: string
  candidateDelivery: string
  candidateDays: string
  candidateReasonCapacity: string
  candidateReasonVoltage: string
  candidateReasonVerified: string
  candidateView: string
  candidateDatasheet: string
  candidateQuote: string
  candidateProforma: string
  candidateRequest: string
}

const copy: Record<Locale, ChatCopy> = {
  fa: {
    bubbleLabel: 'گفتگو با مشاور هوشمند برق و انرژی TBM',
    title: 'مشاور هوشمند TBM',
    eyebrow: 'انتخاب محصول مناسب با چند پرسش ساده',
    online: 'آماده راهنمایی',
    quickMode: 'پاسخ‌گویی سریع',
    newChat: 'شروع گفتگوی جدید',
    greetingTitle: 'نیاز شما را می‌فهمم، محاسبه می‌کنم و راهکار پیشنهاد می‌دهم',
    greeting: 'برای شروع، مسیر مرتبط با نیازتان را انتخاب کنید. فقط سؤال‌های لازم را مرحله‌به‌مرحله می‌پرسم.',
    placeholder: 'نیاز یا مشکل برق خود را توضیح دهید...',
    send: 'ارسال پیام',
    sending: 'در حال تحلیل و پاسخ‌گویی',
    close: 'بستن مشاور',
    minimize: 'کوچک کردن پنجره',
    callNow: 'تماس با پشتیبانی',
    error: 'ارتباط برقرار نشد. لطفاً دوباره تلاش کنید یا با کارشناسان TBM تماس بگیرید.',
    privacy: 'قیمت، موجودی و زمان تحویل فقط پس از اتصال به سامانه واقعی فروش/انبار قابل تأیید است.',
    suggestionsTitle: 'از کدام مسیر شروع کنیم؟',
    suggestions: [
      { label: 'انتخاب محصول مناسب', intent: 'product_selection', prompt: 'می‌خواهم با توجه به نیاز و شرایط واقعی مصرف، محصول مناسب TBM را انتخاب کنم. لطفاً با یک سؤال مرتبط شروع کنید.' },
      { label: 'مشکل برق دارم و محصول را نمی‌دانم', intent: 'power_problem', prompt: 'در برق محل من مشکل وجود دارد اما نمی‌دانم به محافظ، استابلایزر، UPS یا راهکار دیگری نیاز دارم. لطفاً ابتدا نوع مشکل را تشخیص دهید و یک سؤال در هر مرحله بپرسید.' },
      { label: 'مقایسه چند محصول', intent: 'compare_products', prompt: 'می‌خواهم دو یا چند محصول را مقایسه کنم. ابتدا نام یا مدل محصولات و کاربردم را بپرسید و فقط بر اساس مشخصات تأییدشده مقایسه کنید.' },
      { label: 'بررسی موجودی و زمان تحویل', intent: 'check_stock_delivery', prompt: 'می‌خواهم موجودی و زمان تحویل یک محصول را بررسی کنم. ابتدا محصول، مدل و تعداد موردنیاز را بپرسید؛ اگر اتصال انبار در دسترس نیست، شفاف اعلام کنید.' },
      { label: 'مشاوره پروژه صنعتی', intent: 'industrial_project', prompt: 'برای یک پروژه صنعتی به مشاوره مهندسی نیاز دارم. ابتدا نوع پروژه و اطلاعات اصلی بار را مرحله‌به‌مرحله جمع‌آوری کنید و در صورت نیاز پرونده را به مهندس ارجاع دهید.' },
      { label: 'استعلام قیمت', intent: 'price_quote', prompt: 'می‌خواهم برای محصول موردنیازم استعلام قیمت بگیرم. ابتدا محصول، مدل یا کاربرد و تعداد را مشخص کنید و قیمت را فقط از منبع رسمی و به‌روز اعلام کنید.' },
      { label: 'دریافت پیش‌فاکتور', intent: 'proforma_invoice', prompt: 'برای دریافت پیش‌فاکتور راهنمایی می‌خواهم. ابتدا محصول، تعداد و اطلاعات لازم را جمع‌آوری کنید و تا زمانی که سیستم رسمی پیش‌فاکتور متصل نیست، ادعا نکنید پیش‌فاکتور صادر شده است.' },
      { label: 'خدمات و پشتیبانی محصول', intent: 'after_sales', prompt: 'برای محصولی که تهیه کرده‌ام به خدمات یا پشتیبانی نیاز دارم. لطفاً مدل، شماره سریال و شرح مشکل را مرحله‌به‌مرحله بپرسید.' },
      { label: 'ارتباط با کارشناس انسانی', intent: 'human_expert', openLeadForm: true },
    ],
    requestExpert: 'ثبت درخواست تماس با کارشناس',
    leadTitle: 'ثبت درخواست تماس با کارشناس',
    leadDescription: 'شماره تماس خود را بگذارید تا کارشناسان TBM برای پیگیری با شما تماس بگیرند.',
    leadName: 'نام و نام خانوادگی',
    leadPhone: 'شماره تماس',
    leadEmail: 'ایمیل (اختیاری)',
    leadCompany: 'نام شرکت (اختیاری)',
    leadCity: 'شهر محل پروژه (اختیاری)',
    leadConsent: 'با ثبت این فرم، با ذخیره اطلاعات تماس و خلاصه این گفتگو برای پیگیری درخواست موافقم.',
    leadSubmit: 'ثبت درخواست',
    leadSubmitting: 'در حال ثبت...',
    leadSuccess: 'درخواست شما ثبت شد. کارشناسان TBM به‌زودی با شما تماس می‌گیرند؛ برای پیگیری فوری می‌توانید با ما تماس بگیرید.',
    leadError: 'ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید یا مستقیماً با TBM تماس بگیرید.',
    leadClose: 'بازگشت به گفتگو',
    voice: 'ورود صوتی',
    listening: 'در حال شنیدن؛ صحبت کنید...',
    voiceUnsupported: 'ورود صوتی در این مرورگر پشتیبانی نمی‌شود.',
    voiceError: 'دسترسی به میکروفون ممکن نشد. مجوز مرورگر را بررسی کنید.',
    image: 'تحلیل تصویر',
    imageConsent: 'موافقم تصویر برای استخراج مشخصات فنی به سرویس هوش مصنوعی ارسال شود. تصویر در سایت ذخیره نمی‌شود.',
    imageConsentRequired: 'برای تحلیل تصویر ابتدا رضایت را فعال کنید.',
    imageAnalyzing: 'در حال خواندن مشخصات تصویر...',
    imageError: 'تحلیل تصویر انجام نشد. تصویر واضح‌تری ارسال کنید یا اطلاعات پلاک را دستی بنویسید.',
    imagePrompt: 'اطلاعات زیر به‌صورت اولیه از تصویر استخراج شده‌اند؛ موارد را قطعی فرض نکنید و ابتدا از من بخواهید آن‌ها را تأیید کنم:\n',
    candidateHeading: 'محصولات پیشنهادی',
    candidatePending: 'برای این گزینه هنوز تأیید نهایی کارشناس TBM لازم است',
    candidateQualified: 'مناسب نیاز اعلام‌شده؛ موجودی و قیمت باید تأیید شود',
    candidateCapacity: 'ظرفیت',
    candidateTechnology: 'نوع فناوری',
    candidateWarranty: 'مدت گارانتی',
    candidateFit: 'میزان تطابق با نیاز',
    candidateOverall: 'امتیاز کلی',
    candidateConfidence: 'میزان اطمینان',
    candidateScoreCoverage: 'کامل بودن اطلاعات',
    candidateTierRecommended: 'پیشنهاد TBM',
    candidateTierEconomic: 'گزینه اقتصادی',
    candidateTierProfessional: 'گزینه حرفه‌ای',
    candidateEconomicCaveat: 'بر پایه کمترین ظرفیت واجد شرایط؛ قیمت تأیید نشده است.',
    candidateStockUnknown: 'موجودی و زمان تحویل هنوز از انبار تأیید نشده است',
    candidateStockAvailable: 'موجود — قابل تحویل',
    candidateStockLimited: 'موجودی محدود',
    candidateStockOrderable: 'قابل سفارش',
    candidateStockProject: 'تولید پروژه‌ای',
    candidateStockUnavailable: 'ناموجود',
    candidateDelivery: 'زمان تحویل',
    candidateDays: 'روز',
    candidateReasonCapacity: 'ظرفیت تأییدشده، بار محاسبه‌شده را با حاشیه اطمینان پوشش می‌دهد.',
    candidateReasonVoltage: 'بازه ولتاژ ورودی تأییدشده، محدوده اندازه‌گیری‌شده محل را پوشش می‌دهد.',
    candidateReasonVerified: 'این محصول در فهرست فنی تأییدشده TBM ثبت شده است.',
    candidateView: 'مشاهده محصول',
    candidateDatasheet: 'مشخصات فنی (PDF)',
    candidateQuote: 'استعلام قیمت',
    candidateProforma: 'پیش‌فاکتور',
    candidateRequest: 'درخواست بررسی کارشناس',
  },
  en: {
    bubbleLabel: 'Chat with the TBM Smart Power Advisor',
    title: 'TBM Smart Power Advisor',
    eyebrow: 'Find the right product with a few simple questions',
    online: 'Ready to guide you',
    quickMode: 'Quick guide mode',
    newChat: 'Start a new conversation',
    greetingTitle: 'We understand the need, calculate and recommend',
    greeting: 'Choose the path that best matches your request. The advisor will ask only relevant questions, one step at a time.',
    placeholder: 'Describe your electrical need or problem...',
    send: 'Send message',
    sending: 'Analyzing your requirements',
    close: 'Close advisor',
    minimize: 'Minimize advisor',
    callNow: 'Call support',
    error: 'Connection failed. Please try again or contact the TBM team.',
    privacy: 'Price, stock and delivery can only be confirmed by a connected live sales or inventory system.',
    suggestionsTitle: 'Choose a starting path',
    suggestions: [
      { label: 'Choose the right product', intent: 'product_selection', prompt: 'I want to select the right TBM product based on my actual load and site conditions. Start with one relevant question.' },
      { label: 'I have a power problem', intent: 'power_problem', prompt: 'I have an electrical problem but do not know whether I need a protector, stabilizer, UPS or another solution. Diagnose the symptom first and ask one question at a time.' },
      { label: 'Compare products', intent: 'compare_products', prompt: 'I want to compare two or more products. Ask for the model names and use case, and compare only verified specifications.' },
      { label: 'Check stock and delivery', intent: 'check_stock_delivery', prompt: 'I want to check stock and delivery for a product. Ask for the exact product, model and quantity. Be clear if a live inventory connection is unavailable.' },
      { label: 'Industrial project consulting', intent: 'industrial_project', prompt: 'I need engineering consultation for an industrial project. Collect project type and load information step by step and escalate to an engineer when required.' },
      { label: 'Request a quotation', intent: 'price_quote', prompt: 'I want a quotation. First identify product, model or application and quantity. Only state a price when a live approved price source is available.' },
      { label: 'Request a proforma invoice', intent: 'proforma_invoice', prompt: 'I need a proforma invoice. Collect product, quantity and required customer details, but do not claim an invoice has been issued unless the official system confirms it.' },
      { label: 'Service and support', intent: 'after_sales', prompt: 'I need service for an existing product. Ask for model, serial number and fault description step by step.' },
      { label: 'Speak to a human specialist', intent: 'human_expert', openLeadForm: true },
    ],
    requestExpert: 'Request a callback from a specialist',
    leadTitle: 'Request a callback from a specialist',
    leadDescription: 'Leave your phone number and the TBM team will call you to follow up.',
    leadName: 'Full name',
    leadPhone: 'Phone number',
    leadEmail: 'Email (optional)',
    leadCompany: 'Company (optional)',
    leadCity: 'Project city (optional)',
    leadConsent: 'I agree to store my contact details and this conversation summary to process my request.',
    leadSubmit: 'Register request',
    leadSubmitting: 'Submitting...',
    leadSuccess: 'Your request has been registered. The TBM team will contact you soon; for urgent follow-up, call us directly.',
    leadError: 'The request could not be saved. Please try again or contact TBM directly.',
    leadClose: 'Back to chat',
    voice: 'Voice input',
    listening: 'Listening; speak now...',
    voiceUnsupported: 'Voice input is not supported in this browser.',
    voiceError: 'Microphone access failed. Check your browser permission.',
    image: 'Analyze an image',
    imageConsent: 'I agree to send this image to the AI service for technical text extraction. The image is not stored on this website.',
    imageConsentRequired: 'Enable image-analysis consent before uploading.',
    imageAnalyzing: 'Reading the image...',
    imageError: 'Image analysis failed. Try a clearer image or type the nameplate details.',
    imagePrompt: 'The following information was provisionally extracted from an image. Do not treat it as confirmed; ask me to verify it first:\n',
    candidateHeading: 'Suggested products',
    candidatePending: 'A TBM specialist must confirm this option before purchase',
    candidateQualified: 'Fits your stated need; stock and price still need confirmation',
    candidateCapacity: 'Capacity',
    candidateTechnology: 'Technology type',
    candidateWarranty: 'Warranty period',
    candidateFit: 'Match with your need',
    candidateOverall: 'Overall score',
    candidateConfidence: 'Confidence',
    candidateScoreCoverage: 'Data completeness',
    candidateTierRecommended: 'TBM recommendation',
    candidateTierEconomic: 'Economic option',
    candidateTierProfessional: 'Professional option',
    candidateEconomicCaveat: 'Lowest qualified capacity; price is not verified.',
    candidateStockUnknown: 'Stock and delivery have not been verified by the inventory system',
    candidateStockAvailable: 'In stock — ready to deliver',
    candidateStockLimited: 'Limited stock',
    candidateStockOrderable: 'Available to order',
    candidateStockProject: 'Project build',
    candidateStockUnavailable: 'Out of stock',
    candidateDelivery: 'Delivery',
    candidateDays: 'days',
    candidateReasonCapacity: 'The verified rated capacity covers the calculated load with safety headroom.',
    candidateReasonVoltage: 'The verified input range covers the measured site voltage window.',
    candidateReasonVerified: 'This product is listed in the TBM verified technical catalog.',
    candidateView: 'View product',
    candidateDatasheet: 'Technical datasheet (PDF)',
    candidateQuote: 'Request price',
    candidateProforma: 'Proforma invoice',
    candidateRequest: 'Request engineer review',
  },
  ar: {
    bubbleLabel: 'محادثة مع مستشار الطاقة الذكي من TBM',
    title: 'مستشار TBM الذكي',
    eyebrow: 'اختيار المنتج المناسب بأسئلة بسيطة',
    online: 'جاهز للمساعدة',
    quickMode: 'إرشاد سريع',
    newChat: 'بدء محادثة جديدة',
    greetingTitle: 'نفهم احتياجك ونحسب ثم نقترح الحل',
    greeting: 'اختر المسار الأقرب إلى طلبك. سيطرح المستشار الأسئلة الضرورية فقط، سؤالاً واحداً في كل مرة.',
    placeholder: 'اشرح احتياجك أو مشكلة الكهرباء...',
    send: 'إرسال الرسالة',
    sending: 'جارٍ تحليل المتطلبات',
    close: 'إغلاق المستشار',
    minimize: 'تصغير النافذة',
    callNow: 'اتصل بالدعم',
    error: 'تعذر الاتصال. حاول مرة أخرى أو تواصل مع فريق TBM.',
    privacy: 'لا يمكن تأكيد السعر أو المخزون أو موعد التسليم إلا من خلال نظام مبيعات أو مخزون مباشر متصل.',
    suggestionsTitle: 'اختر نقطة البداية',
    suggestions: [
      { label: 'اختيار المنتج المناسب', intent: 'product_selection', prompt: 'أريد اختيار منتج TBM المناسب وفق الحمل وظروف الموقع الفعلية. ابدأ بسؤال واحد مناسب.' },
      { label: 'لدي مشكلة كهرباء', intent: 'power_problem', prompt: 'لدي مشكلة في الكهرباء ولا أعرف هل أحتاج إلى واقٍ أو مثبت جهد أو UPS أو حل آخر. شخّص نوع المشكلة أولاً واسأل سؤالاً واحداً في كل مرة.' },
      { label: 'مقارنة المنتجات', intent: 'compare_products', prompt: 'أريد مقارنة منتجين أو أكثر. اسأل عن أسماء الطرازات والاستخدام، وقارن المواصفات المؤكدة فقط.' },
      { label: 'التحقق من المخزون والتسليم', intent: 'check_stock_delivery', prompt: 'أريد التحقق من المخزون وموعد التسليم. اسأل عن المنتج والطراز والكمية، ووضح إذا لم يكن نظام المخزون المباشر متصلاً.' },
      { label: 'استشارة مشروع صناعي', intent: 'industrial_project', prompt: 'أحتاج إلى استشارة هندسية لمشروع صناعي. اجمع نوع المشروع وبيانات الأحمال خطوة بخطوة وأحِل الحالة إلى مهندس عند الحاجة.' },
      { label: 'طلب عرض سعر', intent: 'price_quote', prompt: 'أريد عرض سعر. حدد المنتج والطراز أو الاستخدام والكمية أولاً. لا تذكر السعر إلا إذا توفر مصدر أسعار مباشر ومعتمد.' },
      { label: 'طلب فاتورة أولية', intent: 'proforma_invoice', prompt: 'أحتاج إلى فاتورة أولية. اجمع المنتج والكمية وبيانات العميل المطلوبة، ولا تدّع إصدار الفاتورة ما لم يؤكده النظام الرسمي.' },
      { label: 'الخدمة والدعم', intent: 'after_sales', prompt: 'أحتاج إلى خدمة لمنتج موجود لدي. اسأل عن الطراز والرقم التسلسلي ووصف العطل خطوة بخطوة.' },
      { label: 'التواصل مع مختص بشري', intent: 'human_expert', openLeadForm: true },
    ],
    requestExpert: 'طلب اتصال من مختص',
    leadTitle: 'طلب اتصال من مختص',
    leadDescription: 'اترك رقم هاتفك ليتواصل معك فريق TBM لمتابعة طلبك.',
    leadName: 'الاسم الكامل',
    leadPhone: 'رقم الهاتف',
    leadEmail: 'البريد الإلكتروني (اختياري)',
    leadCompany: 'الشركة (اختياري)',
    leadCity: 'مدينة المشروع (اختياري)',
    leadConsent: 'أوافق على حفظ بيانات الاتصال وملخص المحادثة لمعالجة طلبي.',
    leadSubmit: 'تسجيل الطلب',
    leadSubmitting: 'جارٍ التسجيل...',
    leadSuccess: 'تم تسجيل طلبك وسيتواصل معك فريق TBM قريباً؛ للمتابعة العاجلة اتصل بنا مباشرة.',
    leadError: 'تعذر حفظ الطلب. حاول مرة أخرى أو تواصل مع TBM مباشرة.',
    leadClose: 'العودة إلى المحادثة',
    voice: 'الإدخال الصوتي',
    listening: 'جارٍ الاستماع؛ تحدث الآن...',
    voiceUnsupported: 'الإدخال الصوتي غير مدعوم في هذا المتصفح.',
    voiceError: 'تعذر الوصول إلى الميكروفون. تحقق من أذونات المتصفح.',
    image: 'تحليل صورة',
    imageConsent: 'أوافق على إرسال الصورة إلى خدمة الذكاء الاصطناعي لاستخراج المعلومات الفنية. لن يتم تخزين الصورة على الموقع.',
    imageConsentRequired: 'فعّل الموافقة على تحليل الصورة قبل الرفع.',
    imageAnalyzing: 'جارٍ قراءة الصورة...',
    imageError: 'تعذر تحليل الصورة. أرسل صورة أوضح أو اكتب بيانات لوحة المواصفات.',
    imagePrompt: 'المعلومات التالية مستخرجة مبدئياً من صورة. لا تعتبرها مؤكدة واطلب مني التحقق منها أولاً:\n',
    candidateHeading: 'المنتجات المقترحة',
    candidatePending: 'يحتاج هذا الخيار إلى تأكيد نهائي من مختص TBM قبل الشراء',
    candidateQualified: 'يناسب احتياجك المذكور؛ يجب تأكيد المخزون والسعر',
    candidateCapacity: 'السعة',
    candidateTechnology: 'نوع التقنية',
    candidateWarranty: 'مدة الضمان',
    candidateFit: 'مدى المطابقة مع احتياجك',
    candidateOverall: 'الدرجة الإجمالية',
    candidateConfidence: 'درجة الثقة',
    candidateScoreCoverage: 'اكتمال المعلومات',
    candidateTierRecommended: 'توصية TBM',
    candidateTierEconomic: 'الخيار الاقتصادي',
    candidateTierProfessional: 'الخيار الاحترافي',
    candidateEconomicCaveat: 'أقل سعة مؤهلة؛ السعر غير مؤكد.',
    candidateStockUnknown: 'لم يتم التحقق من المخزون وموعد التسليم من النظام',
    candidateStockAvailable: 'متوفر — جاهز للتسليم',
    candidateStockLimited: 'مخزون محدود',
    candidateStockOrderable: 'متاح للطلب',
    candidateStockProject: 'تصنيع لمشروع',
    candidateStockUnavailable: 'غير متوفر',
    candidateDelivery: 'التسليم',
    candidateDays: 'يوم',
    candidateReasonCapacity: 'السعة المعتمدة تغطي الحمل المحسوب بهامش أمان.',
    candidateReasonVoltage: 'نطاق الجهد المعتمد يغطي نطاق الجهد المقاس في الموقع.',
    candidateReasonVerified: 'هذا المنتج مسجل في كتالوج TBM الفني المعتمد.',
    candidateView: 'عرض المنتج',
    candidateDatasheet: 'المواصفات الفنية (PDF)',
    candidateQuote: 'طلب السعر',
    candidateProforma: 'فاتورة أولية',
    candidateRequest: 'طلب مراجعة مهندس',
  },
}

const emptyLead: LeadFields = { name: '', phone: '', email: '', company: '', city: '' }

const createSessionId = () => {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    // Fall through to the timestamp-based id.
  }
  return 'tbm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}

const phoneTokenPattern = /^(?:\+?98|0)\d{2,3}(?:[\s\u00a0-]?\d{3,4}){2}$/

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokens = text.split(
    /(\[[^\]]+\]\((?:https?:\/\/|\/(?:fa|en|ar)\/)[^)\s]+\)|\*\*[^*]+\*\*|https?:\/\/[^\s)]+|\/(?:fa|en|ar)\/[A-Za-z0-9\-_/]+|(?<![\d])(?:\+?98|0)\d{2,3}(?:[\s\u00a0-]?\d{3,4}){2}(?!\d))/g,
  )
  return tokens.filter(Boolean).map((token, index) => {
    const key = keyPrefix + '-' + index
    const bold = token.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={key}>{bold[1]}</strong>
    const markdownLink = token.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/(?:fa|en|ar)\/)[^)\s]+)\)$/)
    if (markdownLink) {
      const href = markdownLink[2]
      const external = /^https?:\/\//i.test(href)
      return (
        <a
          key={key}
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {markdownLink[1]}
        </a>
      )
    }
    if (/^(https?:\/\/|\/(?:fa|en|ar)\/)/.test(token)) {
      const external = /^https?:\/\//i.test(token)
      return (
        <a
          key={key}
          href={token}
          dir="ltr"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {token}
        </a>
      )
    }
    if (phoneTokenPattern.test(token)) {
      return (
        <bdi key={key} dir="ltr" className={styles.phoneInline}>
          {token}
        </bdi>
      )
    }
    return <span key={key}>{token}</span>
  })
}

/** Safe, dependency-free rich text renderer for assistant answers. */
function RichMessage({ text }: { text: string }) {
  const lines = text.split(/\r?\n/)
  const blocks: ReactNode[] = []
  let listItems: string[] = []
  let listCount = 0

  const flushList = () => {
    if (!listItems.length) return
    listCount += 1
    const currentCount = listCount
    const items = listItems
    listItems = []
    blocks.push(
      <ul className={styles.richList} key={'list-' + currentCount}>
        {items.map((item, index) => (
          <li key={index}>{renderInline(item, 'li-' + currentCount + '-' + index)}</li>
        ))}
      </ul>,
    )
  }

  lines.forEach((line, index) => {
    const bullet = line.match(/^\s*[•\-*]\s+(.*)$/)
    if (bullet) {
      listItems.push(bullet[1])
      return
    }
    flushList()
    if (!line.trim()) {
      blocks.push(<span className={styles.richGap} key={'gap-' + index} aria-hidden="true" />)
      return
    }
    blocks.push(<p key={'line-' + index}>{renderInline(line, 'line-' + index)}</p>)
  })
  flushList()
  return <>{blocks}</>
}

export function ChatWidget({ locale }: { locale: Locale }) {
  const supportContact = useSupportContact()
  const t = copy[locale] ?? copy.fa
  const isRtl = locale !== 'en'
  const supportTehran = getSupportPhones(locale, supportContact).tehran
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const [leadFields, setLeadFields] = useState<LeadFields>(emptyLead)
  const [leadConsent, setLeadConsent] = useState(false)
  const [selectedIntent, setSelectedIntent] = useState<AdvisorIntent>('unknown')
  const [selectedCandidateSku, setSelectedCandidateSku] = useState<string | null>(null)
  const [leadStatus, setLeadStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [imageConsent, setImageConsent] = useState(false)
  const [imageStatus, setImageStatus] = useState<'idle' | 'analyzing' | 'error'>('idle')
  const [serviceMode, setServiceMode] = useState<'ai' | 'fallback' | null>(null)
  const sessionIdRef = useRef('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  useEffect(() => {
    try {
      const key = 'tbm-chat-session'
      const existing = sessionStorage.getItem(key)
      sessionIdRef.current = existing || createSessionId()
      sessionStorage.setItem(key, sessionIdRef.current)
    } catch {
      sessionIdRef.current = createSessionId()
    }

    const openAssistant = () => setOpen(true)
    window.addEventListener('tbm:open-chat', openAssistant)
    return () => window.removeEventListener('tbm:open-chat', openAssistant)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open, showLeadForm])

  useEffect(() => {
    if (!open || showLeadForm) return
    const timeoutId = window.setTimeout(() => inputRef.current?.focus(), 220)
    return () => window.clearTimeout(timeoutId)
  }, [open, showLeadForm])

  const sendMessage = async (suggestion?: string, intentOverride?: AdvisorIntent) => {
    const trimmed = (suggestion ?? input).trim()
    if (!trimmed || isStreaming) return

    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }]
    if (!messages.length) {
      trackEvent('chat_start', { intent: intentOverride ?? selectedIntent })
    }
    setMessages([...nextMessages, { role: 'assistant', content: '' }])
    setInput('')
    setShowLeadForm(false)
    setIsStreaming(true)
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const conversationPayload = nextMessages
        .slice(-24)
        .map(({ role, content }) => ({ role, content }))
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          locale,
          intent: intentOverride ?? selectedIntent,
          messages: conversationPayload,
        }),
      })

      if (!response.ok || !response.body) throw new Error('Chat request failed')

      const responseMode = response.headers.get('X-TBM-Advisor-Mode')
      setServiceMode(responseMode === 'fallback' ? 'fallback' : 'ai')

      const rawCandidates = response.headers.get('X-TBM-Advisor-Candidates')
      let candidates: RecommendationCandidate[] = []
      if (rawCandidates) {
        try {
          const parsed = JSON.parse(decodeURIComponent(rawCandidates))
          if (Array.isArray(parsed)) candidates = parsed.slice(0, 3) as RecommendationCandidate[]
        } catch {
          candidates = []
        }
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (controller.signal.aborted) {
          reader.cancel().catch(() => {})
          return
        }
        assistantText += decoder.decode(value, { stream: true })
        setMessages([...nextMessages, { role: 'assistant', content: assistantText }])
      }

      assistantText += decoder.decode()
      if (!assistantText.trim()) throw new Error('Empty chat response')
      setMessages([...nextMessages, { role: 'assistant', content: assistantText, candidates }])
      reader.releaseLock()
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') return
      setMessages([...nextMessages, { role: 'assistant', content: t.error }])
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        setIsStreaming(false)
      }
    }
  }

  const resetChat = () => {
    abortRef.current?.abort()
    abortRef.current = null
    recognitionRef.current?.stop()
    setMessages([])
    setInput('')
    setIsStreaming(false)
    setShowLeadForm(false)
    setLeadFields(emptyLead)
    setLeadConsent(false)
    setLeadStatus('idle')
    setSelectedIntent('unknown')
    setSelectedCandidateSku(null)
    setVoiceState('idle')
    setImageConsent(false)
    setImageStatus('idle')
    setServiceMode(null)
    const nextSession = createSessionId()
    sessionIdRef.current = nextSession
    try {
      sessionStorage.setItem('tbm-chat-session', nextSession)
    } catch {
      // Session storage may be unavailable in private mode.
    }
  }

  const chooseSuggestion = (suggestion: Suggestion) => {
    setSelectedIntent(suggestion.intent)
    if (suggestion.openLeadForm) {
      setShowLeadForm(true)
      setSelectedCandidateSku(null)
      setLeadStatus('idle')
      return
    }
    if (suggestion.prompt) void sendMessage(suggestion.prompt, suggestion.intent)
  }

  useEffect(() => () => {
    recognitionRef.current?.stop()
    abortRef.current?.abort()
  }, [])

  const startVoiceInput = () => {
    const speechWindow = window as SpeechRecognitionWindow
    const SpeechRecognitionConstructor =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition

    if (!SpeechRecognitionConstructor) {
      setVoiceState('unsupported')
      return
    }

    try {
      recognitionRef.current?.stop()
      const recognition = new SpeechRecognitionConstructor()
      recognition.lang = locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-SA' : 'en-US'
      recognition.continuous = false
      recognition.interimResults = false
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim()
        if (transcript) {
          setInput((previous) => [previous.trim(), transcript].filter(Boolean).join(' '))
        }
      }
      recognition.onerror = () => setVoiceState('error')
      recognition.onend = () => setVoiceState('idle')
      recognitionRef.current = recognition
      setVoiceState('listening')
      recognition.start()
    } catch {
      setVoiceState('error')
    }
  }

  const analyzeImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!imageConsent) {
      setImageStatus('error')
      return
    }

    setImageStatus('analyzing')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('locale', locale)
      formData.append('consent', 'true')

      const response = await fetch('/api/advisor/image', { method: 'POST', body: formData })
      const result = await response.json() as { analysis?: string; error?: string }
      if (!response.ok || !result.analysis) throw new Error(result.error || 'Image analysis failed')

      setImageStatus('idle')
      await sendMessage(t.imagePrompt + result.analysis)
    } catch {
      setImageStatus('error')
    }
  }

  const updateLeadField = (field: keyof LeadFields, value: string) => {
    setLeadFields((previous) => ({ ...previous, [field]: value }))
    setLeadStatus('idle')
  }

  const submitLead = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!leadConsent || leadStatus === 'submitting') return
    setLeadStatus('submitting')

    try {
      const response = await fetch('/api/advisor/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...leadFields,
          sessionId: sessionIdRef.current,
          locale,
          intent: selectedIntent,
          selectedSku: selectedCandidateSku,
          consent: leadConsent,
          attribution: getAttribution(),
          message: messages.filter((message) => message.role === 'user').slice(-3).map((message) => message.content).join('\n').slice(0, 1800),
        }),
      })

      if (!response.ok) throw new Error('Lead submission failed')
      trackEvent('chat_lead', {
        intent: selectedIntent,
        sku: selectedCandidateSku || undefined,
      })
      setLeadStatus('success')
    } catch {
      setLeadStatus('error')
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage()
  }

  return (
    <div className={styles.widget} dir={isRtl ? 'rtl' : 'ltr'}>
      {open && (
        <section className={styles.panel} role="dialog" aria-modal="false" aria-label={t.title}>
          <header className={styles.panelHeader}>
            <div className={styles.headerTop}>
              <div className={styles.headerBrand}>
                <div className={styles.avatar}>
                  <span className={styles.avatarOrbit} />
                  <Bot size={23} strokeWidth={1.7} />
                  <span className={styles.avatarSpark}><Sparkles size={10} /></span>
                </div>
                <div className={styles.headerCopy}>
                  <div className={styles.headerEyebrow}>{t.eyebrow}</div>
                  <h2>{t.title}</h2>
                  <span className={styles.online} data-mode={serviceMode ?? 'ai'}>
                    <i />
                    {serviceMode === 'fallback' ? t.quickMode : t.online}
                  </span>
                </div>
              </div>
              <div className={styles.headerActions}>
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label={t.newChat}
                    title={t.newChat}
                    onClick={resetChat}
                  >
                    <RotateCcw size={15} />
                  </button>
                )}
                <button type="button" aria-label={t.minimize} onClick={() => setOpen(false)}><Minus size={17} /></button>
                <button type="button" aria-label={t.close} onClick={() => setOpen(false)}><X size={18} /></button>
              </div>
            </div>
            <div className={styles.headerSupport}>
              <span className={styles.supportLogoPlate}>
                <Image src="/tbm-group-logo.png" alt="TBM Group" width={68} height={25} className={styles.supportLogo} />
              </span>
              <a
                className={styles.callSupport}
                href={telHref(supportTehran)}
                aria-label={t.callNow}
                title={t.callNow + ' · ' + (supportHours[locale] ?? supportHours.fa)}
              >
                <PhoneCall size={14} />
                <span>{t.callNow}</span>
                <bdi dir="ltr">{supportTehran}</bdi>
              </a>
            </div>
            <div className={styles.headerGlow} />
          </header>

          <div className={styles.conversation} ref={scrollRef} aria-live="polite">
            {messages.length === 0 && (
              <div className={styles.welcome}>
                <div className={styles.welcomeBrand}>
                  <span className={styles.welcomeBadge}>
                    <Sparkles size={12} />
                    {locale === 'en'
                      ? 'SMART PRODUCT ADVISOR'
                      : locale === 'ar'
                        ? 'المستشار الذكي لاختيار المنتج'
                        : 'مشاور هوشمند انتخاب محصول'}
                  </span>
                  <span className={styles.welcomeLine} />
                </div>
                <h3>{t.greetingTitle}</h3>
                <p>{t.greeting}</p>
                <div className={styles.suggestionTitle}>{t.suggestionsTitle}</div>
                <div className={styles.suggestions}>
                  {t.suggestions.map((suggestion, index) => (
                    <button
                      type="button"
                      key={suggestion.label}
                      disabled={isStreaming}
                      onClick={() => chooseSuggestion(suggestion)}
                    >
                      <span className={styles.suggestionIcon}>
                        {index === 0 ? <Zap size={15} /> : index === 8 ? <PhoneCall size={15} /> : index === 7 ? <Headphones size={15} /> : <MessageCircle size={15} />}
                      </span>
                      {suggestion.label}
                      <ArrowUpRight size={13} className={styles.suggestionArrow} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div className={message.role === 'user' ? styles.userRow : styles.assistantRow} key={index}>
                {message.role === 'assistant' && <span className={styles.messageAvatar}><Bot size={15} /></span>}
                <div className={styles.messageContent}>
                  <div className={message.role === 'user' ? styles.userMessage : styles.assistantMessage}>
                    {message.content ? (
                      message.role === 'assistant' ? (
                        <RichMessage text={message.content} />
                      ) : (
                        message.content
                      )
                    ) : isStreaming && index === messages.length - 1 ? (
                      <span className={styles.typing} aria-label={t.sending}><i /><i /><i /></span>
                    ) : null}
                  </div>
                  {message.role === 'assistant' && message.candidates?.length ? (
                    <div className={styles.candidateList}>
                      <h3>{t.candidateHeading}</h3>
                      {message.candidates.slice(0, 3).map((candidate) => {
                        const productHref = candidate.productUrl?.startsWith('/')
                          ? candidate.productUrl
                          : '/' + locale + '/products/' + candidate.productSlug
                        const datasheetHref = candidate.datasheetUrl?.startsWith('https://')
                          ? candidate.datasheetUrl
                          : null
                        const tierLabel =
                          candidate.tier === 'recommended'
                            ? t.candidateTierRecommended
                            : candidate.tier === 'economic'
                              ? t.candidateTierEconomic
                              : candidate.tier === 'professional'
                                ? t.candidateTierProfessional
                                : null
                        const stockLabel =
                          candidate.availability === 'available'
                            ? t.candidateStockAvailable
                            : candidate.availability === 'limited'
                              ? t.candidateStockLimited
                              : candidate.availability === 'orderable'
                                ? t.candidateStockOrderable
                                : candidate.availability === 'project_only'
                                  ? t.candidateStockProject
                                  : candidate.availability === 'unavailable'
                                    ? t.candidateStockUnavailable
                                    : t.candidateStockUnknown
                        const openLead = (intent: 'price_quote' | 'proforma_invoice' | 'human_expert') => {
                          setSelectedIntent(intent)
                          setSelectedCandidateSku(candidate.sku)
                          setShowLeadForm(true)
                          setLeadStatus('idle')
                          trackEvent(intent === 'price_quote' ? 'quote_request' : intent === 'proforma_invoice' ? 'proforma_request' : 'cta_click', {
                            sku: candidate.sku,
                            product: candidate.productTitle,
                            tier: candidate.tier,
                          })
                        }
                        return (
                          <article className={styles.candidateCard} key={candidate.sku}>
                            <div className={styles.candidateTop}>
                              <strong>{candidate.productTitle}</strong>
                              <span>
                                {locale === 'en' ? 'Code: ' : locale === 'ar' ? 'الرمز: ' : 'کد محصول: '}
                                {candidate.sku}
                              </span>
                            </div>
                            <div className={styles.candidateBadges}>
                              {tierLabel ? (
                                <span className={styles.candidateTier} data-tier={candidate.tier}>
                                  {tierLabel}
                                </span>
                              ) : null}
                              {candidate.technicalFitPercent !== null ? (
                                <span className={styles.candidateMetric}>
                                  {t.candidateFit}: {candidate.technicalFitPercent}%
                                </span>
                              ) : null}
                              {candidate.overallScore !== null ? (
                                <span className={styles.candidateMetric}>
                                  {t.candidateOverall}: {candidate.overallScore}
                                </span>
                              ) : null}
                              {candidate.confidencePercent !== null ? (
                                <span className={styles.candidateMetric}>
                                  {t.candidateConfidence}: {candidate.confidencePercent}%
                                </span>
                              ) : null}
                            </div>
                            <div className={styles.candidateSpecs}>
                              <span>
                                {t.candidateCapacity}: {new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(candidate.capacityVA)}{' '}
                                {locale === 'fa' ? 'ولت‌آمپر (VA)' : locale === 'ar' ? 'فولت أمبير (VA)' : 'VA'}
                              </span>
                              {candidate.technology ? <span>{t.candidateTechnology}: {candidate.technology}</span> : null}
                              {candidate.warrantyMonths ? <span>{t.candidateWarranty}: {candidate.warrantyMonths} {locale === 'fa' ? 'ماه' : locale === 'ar' ? 'شهر' : 'months'}</span> : null}
                            </div>
                            <p className={styles.candidatePending}>
                              {candidate.recommendationStatus === 'technically_qualified'
                                ? t.candidateQualified
                                : t.candidatePending}
                            </p>
                            <p className={styles.candidateStock}>
                              {stockLabel}
                              {candidate.deliveryDays !== null && candidate.availability !== 'unknown'
                                ? ` — ${t.candidateDelivery}: ${candidate.deliveryDays} ${t.candidateDays}`
                                : ''}
                            </p>
                            <ul className={styles.candidateReasons}>
                              <li>{t.candidateReasonVerified}</li>
                              {candidate.technicalFitBreakdown && candidate.technicalFitBreakdown.capacity > 0 ? (
                                <li>{t.candidateReasonCapacity}</li>
                              ) : null}
                              {candidate.technicalFitBreakdown && candidate.technicalFitBreakdown.voltage > 0 ? (
                                <li>{t.candidateReasonVoltage}</li>
                              ) : null}
                              {candidate.tier === 'economic' ? <li>{t.candidateEconomicCaveat}</li> : null}
                            </ul>
                            <div className={styles.candidateActions}>
                              <a href={productHref}>{t.candidateView}</a>
                              {datasheetHref ? <a href={datasheetHref} target="_blank" rel="noopener noreferrer">{t.candidateDatasheet}</a> : null}
                              <button type="button" onClick={() => openLead('price_quote')}>{t.candidateQuote}</button>
                              <button type="button" onClick={() => openLead('proforma_invoice')}>{t.candidateProforma}</button>
                              <button type="button" onClick={() => openLead('human_expert')}>{t.candidateRequest}</button>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.panelFooter}>
            {showLeadForm ? (
              <form className={styles.leadForm} onSubmit={submitLead}>
                <div className={styles.leadFormHeading}>
                  <div>
                    <h3>{t.leadTitle}</h3>
                    <p>{t.leadDescription}</p>
                  </div>
                  <button type="button" onClick={() => setShowLeadForm(false)} aria-label={t.leadClose}><X size={16} /></button>
                </div>
                <div className={styles.leadFormGrid}>
                  <input value={leadFields.name} onChange={(event) => updateLeadField('name', event.target.value)} placeholder={t.leadName} aria-label={t.leadName} maxLength={120} required />
                  <input value={leadFields.phone} onChange={(event) => updateLeadField('phone', event.target.value)} placeholder={t.leadPhone} aria-label={t.leadPhone} type="tel" dir="ltr" maxLength={40} required />
                  <input value={leadFields.email} onChange={(event) => updateLeadField('email', event.target.value)} placeholder={t.leadEmail} aria-label={t.leadEmail} type="email" dir="ltr" maxLength={160} />
                  <input value={leadFields.company} onChange={(event) => updateLeadField('company', event.target.value)} placeholder={t.leadCompany} aria-label={t.leadCompany} maxLength={160} />
                  <input value={leadFields.city} onChange={(event) => updateLeadField('city', event.target.value)} placeholder={t.leadCity} aria-label={t.leadCity} maxLength={120} />
                </div>
                <label className={styles.leadConsent}>
                  <input type="checkbox" checked={leadConsent} onChange={(event) => { setLeadConsent(event.target.checked); setLeadStatus('idle') }} required />
                  <span>{t.leadConsent}</span>
                </label>
                <button className={styles.leadSubmit} type="submit" disabled={leadStatus === 'submitting' || leadStatus === 'success'}>
                  {leadStatus === 'submitting' ? t.leadSubmitting : t.leadSubmit}
                </button>
                {leadStatus === 'success' && <p className={styles.leadSuccess}>{t.leadSuccess}</p>}
                {leadStatus === 'error' && <p className={styles.leadError}>{t.leadError}</p>}
                <button className={styles.leadBack} type="button" onClick={() => setShowLeadForm(false)}>{t.leadClose}</button>
              </form>
            ) : (
              <>
                {messages.length >= 2 && (
                  <button className={styles.leadRequestButton} type="button" onClick={() => { setSelectedIntent('human_expert'); setShowLeadForm(true); setLeadStatus('idle') }}>
                    <PhoneCall size={14} />
                    {t.requestExpert}
                  </button>
                )}
                <input
                  ref={imageInputRef}
                  className={styles.hiddenFileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={analyzeImage}
                  aria-label={t.image}
                />
                <label className={styles.imageConsent}>
                  <input
                    type="checkbox"
                    checked={imageConsent}
                    onChange={(event) => { setImageConsent(event.target.checked); setImageStatus('idle') }}
                  />
                  <span>{t.imageConsent}</span>
                </label>
                <form className={styles.composer} onSubmit={handleSubmit}>
                  <button
                    className={styles.composerUtility}
                    type="button"
                    disabled={isStreaming || !imageConsent || imageStatus === 'analyzing'}
                    onClick={() => imageInputRef.current?.click()}
                    aria-label={t.image}
                    title={t.image}
                  >
                    <ImagePlus size={16} />
                  </button>
                  <button
                    className={styles.composerUtility}
                    type="button"
                    disabled={isStreaming}
                    onClick={startVoiceInput}
                    aria-label={t.voice}
                    title={t.voice}
                  >
                    <Mic size={16} />
                  </button>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={t.placeholder}
                    disabled={isStreaming}
                    maxLength={1500}
                    aria-label={t.placeholder}
                  />
                  <button type="submit" disabled={isStreaming || !input.trim()} aria-label={t.send}>
                    {isStreaming ? <span className={styles.sendSpinner} /> : <Send size={17} />}
                  </button>
                </form>
                {voiceState === 'listening' && <p className={styles.toolStatus}>{t.listening}</p>}
                {voiceState === 'unsupported' && <p className={styles.toolStatus}>{t.voiceUnsupported}</p>}
                {voiceState === 'error' && <p className={styles.toolError}>{t.voiceError}</p>}
                {imageStatus === 'analyzing' && <p className={styles.toolStatus}>{t.imageAnalyzing}</p>}
                {imageStatus === 'error' && <p className={styles.toolError}>{t.imageError}</p>}
                <div className={styles.disclaimer}><ShieldCheck size={12} /><span>{t.privacy}</span></div>
              </>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        className={open ? styles.launcherOpen : styles.launcher}
        aria-label={open ? t.close : t.bubbleLabel}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <span className={styles.launcherClose}><ChevronDown size={21} /></span>
        ) : (
          <>
            <span className={styles.launcherAvatar}>
              <span className={styles.launcherHalo} />
              <Bot size={24} strokeWidth={1.7} />
              <i />
            </span>
            <span className={styles.launcherText}>
              <strong>{t.title}</strong>
              <small>{t.eyebrow}</small>
            </span>
            <span className={styles.launcherArrow}><MessageCircle size={17} /></span>
          </>
        )}
      </button>
    </div>
  )
}
