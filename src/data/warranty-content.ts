import type { Locale } from '@/i18n/routing'

export type WarrantyFormCopy = {
  name: string
  phone: string
  subject: string
  requestType: string
  requestTypePlaceholder: string
  description: string
  file: string
  fileHint: string
  consent: string
  submit: string
  submitting: string
  error: string
  successTitle: string
  successNote: string
  trackingCode: string
  trackingPhone: string
  trackingButton: string
  trackingNote: string
  statuses: string[]
  requestTypes: string[]
}

export type WarrantyContent = {
  eyebrow: string
  title: string
  lead: string
  heroBenefits: { title: string; text: string }[]
  tabs: string[]
  quickTitle: string
  quickSteps: string[]
  companyTitle: string
  companyTerms: string[]
  warrantyTitle: string
  warrantyRules: string[]
  afterSalesTitle: string
  afterSales: string[]
  afterSalesButton: string
  complaintsTitle: string
  complaintsIntro: string
  complaintSteps: string[]
  complaintsButton: string
  privacyTitle: string
  privacyItems: string[]
  privacySeal: string
  trackingTitle: string
  requestTitle: string
  bottom: { title: string; text: string }[]
  closing: string
  form: WarrantyFormCopy
}

const fa: WarrantyContent = {
  eyebrow: 'پشتیبانی و خدمات TBM',
  title: 'گارانتی، خدمات و خدمات پس از فروش',
  lead: 'تعهد ما به کیفیت، شفافیت خدمات و اعتماد شما، در هر مرحله همراه شما هستیم.',
  heroBenefits: [
    { title: 'گارانتی معتبر', text: 'تضمین کیفیت و اصالت' },
    { title: 'پشتیبانی تخصصی', text: 'کارشناسان مجرب در کنار شما' },
    { title: 'رسیدگی سریع', text: 'پاسخگویی در کوتاه‌ترین زمان' },
    { title: 'حفظ محرمانگی اطلاعات', text: 'امنیت و حریم خصوصی شما' },
  ],
  tabs: ['قوانین گارانتی', 'خدمات پس از فروش', 'شرایط و قوانین شرکت', 'ثبت شکایات و بازرسی', 'حریم خصوصی', 'پیگیری درخواست'],
  quickTitle: 'راهنمای سریع مشتری',
  quickSteps: ['انتخاب موضوع مورد نظر از تب‌ها', 'مطالعه قوانین و شرایط مربوطه', 'ثبت درخواست یا ثبت شکایت', 'دریافت کد پیگیری', 'پیگیری وضعیت درخواست'],
  companyTitle: 'شرایط و قوانین شرکت',
  companyTerms: [
    'ثبت درخواست به منزله پذیرش شرایط است.',
    'زمان‌بندی خدمات بر اساس نوع درخواست و اولویت انجام می‌شود.',
    'هزینه‌های خارج از گارانتی پس از تأیید مشتری انجام می‌شود.',
    'مسئولیت نگهداری صحیح دستگاه با بهره‌بردار است.',
    'اطلاعات فنی اعلام‌شده مشتری باید صحیح باشد.',
  ],
  warrantyTitle: 'قوانین گارانتی',
  warrantyRules: [
    'شروع گارانتی از تاریخ فاکتور معتبر است.',
    'نصب و بهره‌برداری باید مطابق دستورالعمل انجام شود.',
    'آسیب ناشی از نوسانات شدید، رطوبت، ضربه، آتش‌سوزی، دستکاری غیرمجاز یا نصب غیراصولی مشمول گارانتی نیست.',
    'شماره سریال و فاکتور خرید برای بررسی الزامی است.',
    'قطعات مصرفی طبق شرایط اعلامی بررسی می‌شوند.',
  ],
  afterSalesTitle: 'خدمات پس از فروش',
  afterSales: ['مشاوره فنی', 'نصب و راه‌اندازی', 'سرویس دوره‌ای', 'تأمین قطعات', 'تعمیرات تخصصی', 'بازدید محل', 'قرارداد نگهداری', 'پشتیبانی تلفنی و حضوری'],
  afterSalesButton: 'ثبت درخواست خدمات',
  complaintsTitle: 'ثبت شکایات و بازرسی',
  complaintsIntro: 'فرآیند ثبت و بررسی شکایات با حفظ حقوق مشتریان، شفافیت و پیگیری دقیق انجام می‌شود.',
  complaintSteps: ['ثبت شکایت توسط مشتری', 'بررسی اولیه و دریافت اطلاعات تکمیلی', 'ارجاع به مسئول مربوطه', 'تماس با مشتری و پیگیری موضوع', 'اعلام نتیجه و ارائه راهکار مناسب'],
  complaintsButton: 'ثبت شکایت',
  privacyTitle: 'سیاست حفظ حریم خصوصی',
  privacyItems: [
    'اطلاعات شخصی و سازمانی مشتریان محرمانه تلقی می‌شود.',
    'اطلاعات فقط برای ارائه خدمات، پشتیبانی و بهبود کیفیت استفاده می‌گردد.',
    'اطلاعات به هیچ عنوان در اختیار اشخاص ثالث قرار نمی‌گیرد.',
    'اسناد و مکاتبات مشتریان به صورت امن نگهداری می‌شوند.',
    'دسترسی به اطلاعات مشتریان صرفاً برای پرسنل مجاز و از طریق سامانه کنترل‌شده پیگیری درخواست‌ها امکان‌پذیر است.',
  ],
  privacySeal: 'اطلاعات شما نزد TBM محفوظ است',
  trackingTitle: 'پیگیری درخواست',
  requestTitle: 'ثبت درخواست / شکایت',
  bottom: [
    { title: 'گارانتی معتبر', text: 'تا ۲۴ ماه گارانتی' },
    { title: 'پاسخگویی سریع', text: 'میانگین پاسخ کمتر از ۲ ساعت' },
    { title: 'پشتیبانی تخصصی', text: 'تیم کارشناسان مجرب' },
    { title: 'خدمات در سراسر کشور', text: 'شبکه گسترده نمایندگان' },
    { title: 'رضایت مشتریان', text: 'بیش از ۹۵٪ رضایت' },
  ],
  closing: 'گروه صنعتی TBM با بیش از ۱۸ سال تجربه در طراحی، تولید و پشتیبانی تجهیزات الکترونیک قدرت، همراه شما در تمام مراحل انتخاب، نصب و بهره‌برداری است.',
  form: {
    name: 'نام و نام خانوادگی',
    phone: 'شماره تماس',
    subject: 'موضوع',
    requestType: 'نوع درخواست',
    requestTypePlaceholder: 'انتخاب کنید',
    description: 'شرح درخواست',
    file: 'ارسال فایل یا مدارک (در صورت نیاز)',
    fileHint: 'در این فرم امکان بارگذاری فایل وجود ندارد. فایل را به info@tbmgroup.ir ایمیل کنید و نام و شماره تماس خود را بنویسید.',
    consent: 'با ثبت این فرم، با ذخیره اطلاعات تماس و پیگیری درخواست توسط کارشناسان TBM موافقم.',
    submit: 'ارسال درخواست',
    submitting: 'در حال ارسال...',
    error: 'ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید یا با شماره‌های پشتیبانی ۰۲۱-۸۸۷۰۰۲۸۰ یا ۰۹۹۲-۵۵۴-۲۱۱۴ تماس بگیرید.',
    successTitle: 'درخواست شما ثبت شد.',
    successNote: 'کارشناسان TBM در اولین فرصت با شما تماس می‌گیرند.',
    trackingCode: 'کد پیگیری',
    trackingPhone: 'شماره تماس',
    trackingButton: 'پیگیری',
    trackingNote: 'استعلام خودکار وضعیت در سایت هنوز فعال نیست. برای پیگیری، کد رهگیری را به پشتیبانی TBM اعلام کنید: تلفن‌های ۰۲۱-۸۸۷۰۰۲۸۰ یا ۰۹۹۲-۵۵۴-۲۱۱۴ یا ایمیل info@tbmgroup.ir',
    statuses: ['در حال بررسی', 'ارجاع به کارشناس', 'تکمیل خدمت'],
    requestTypes: ['گارانتی', 'خدمات پس از فروش', 'شکایت', 'پیگیری درخواست', 'سایر'],
  },
}

const en: WarrantyContent = {
  eyebrow: 'TBM Support and Service',
  title: 'Warranty, Service and After-Sales',
  lead: 'Our commitment to quality, service transparency and your trust accompanies you at every step.',
  heroBenefits: [
    { title: 'Valid warranty', text: 'Quality and authenticity guaranteed' },
    { title: 'Specialized support', text: 'Experienced specialists beside you' },
    { title: 'Fast response', text: 'Answer in the shortest time' },
    { title: 'Data confidentiality', text: 'Your security and privacy' },
  ],
  tabs: ['Warranty rules', 'After-sales service', 'Company terms', 'Complaints and inspection', 'Privacy', 'Request tracking'],
  quickTitle: 'Customer quick guide',
  quickSteps: ['Select the relevant topic from the tabs', 'Read the applicable rules and terms', 'Submit a request or complaint', 'Receive a tracking code', 'Track your request status'],
  companyTitle: 'Company terms and conditions',
  companyTerms: [
    'Submitting a request constitutes acceptance of the terms.',
    'Service scheduling depends on the request type and priority.',
    'Costs outside the warranty are performed after customer approval.',
    'Proper maintenance of the equipment is the operator responsibility.',
    'Technical information provided by the customer must be accurate.',
  ],
  warrantyTitle: 'Warranty rules',
  warrantyRules: [
    'Warranty starts from the valid invoice date.',
    'Installation and operation must follow the instructions.',
    'Damage from severe voltage fluctuations, moisture, impact, fire, unauthorized tampering or improper installation is not covered.',
    'Serial number and purchase invoice are required for review.',
    'Consumable parts are reviewed under the stated terms.',
  ],
  afterSalesTitle: 'After-sales services',
  afterSales: ['Technical consultation', 'Installation and commissioning', 'Periodic service', 'Spare parts supply', 'Specialized repairs', 'On-site visits', 'Maintenance contracts', 'Phone and on-site support'],
  afterSalesButton: 'Request service',
  complaintsTitle: 'Complaints and inspection',
  complaintsIntro: 'Complaints are recorded and reviewed with customer rights, transparency and precise follow-up.',
  complaintSteps: ['Customer submits a complaint', 'Initial review and additional information', 'Referral to the responsible team', 'Customer contact and follow-up', 'Final result and appropriate solution'],
  complaintsButton: 'Submit complaint',
  privacyTitle: 'Privacy policy',
  privacyItems: [
    'Customer personal and organizational information is confidential.',
    'Information is used only to provide service, support and improve quality.',
    'Information is never shared with third parties.',
    'Customer documents and correspondence are stored securely.',
    'Access is limited to authorized staff through a controlled request-tracking system.',
  ],
  privacySeal: 'Your information is protected by TBM',
  trackingTitle: 'Request tracking',
  requestTitle: 'Request / complaint submission',
  bottom: [
    { title: 'Valid warranty', text: 'Up to 24 months warranty' },
    { title: 'Fast response', text: 'Average reply under 2 hours' },
    { title: 'Specialized support', text: 'Experienced specialist team' },
    { title: 'Nationwide service', text: 'Wide authorized partner network' },
    { title: 'Customer satisfaction', text: 'Over 95% satisfaction' },
  ],
  closing: 'With more than 18 years of experience in designing, manufacturing and supporting power-electronics equipment, TBM Industrial Group supports you through selection, installation and operation.',
  form: {
    name: 'Full name',
    phone: 'Phone number',
    subject: 'Subject',
    requestType: 'Request type',
    requestTypePlaceholder: 'Select',
    description: 'Request description',
    file: 'Send a file or documents (if needed)',
    fileHint: 'Files cannot be uploaded in this form. Email them to info@tbmgroup.ir and include your name and phone number.',
    consent: 'I agree to store my contact details and process this request by TBM specialists.',
    submit: 'Submit request',
    submitting: 'Submitting...',
    error: 'The request could not be saved. Please try again or call TBM support on +98 21 8870 0280 or +98 992 554 2114.',
    successTitle: 'Your request has been submitted.',
    successNote: 'TBM specialists will contact you as soon as possible.',
    trackingCode: 'Tracking code',
    trackingPhone: 'Phone number',
    trackingButton: 'Track',
    trackingNote: 'Automatic online status checking is not active yet. To follow up, send your tracking code to TBM support: call +98 21 8870 0280 or +98 992 554 2114, or email info@tbmgroup.ir.',
    statuses: ['Under review', 'Referred to specialist', 'Service completed'],
    requestTypes: ['Warranty', 'After-sales service', 'Complaint', 'Request tracking', 'Other'],
  },
}

const ar: WarrantyContent = {
  eyebrow: 'دعم وخدمة TBM',
  title: 'الضمان والخدمة وخدمات ما بعد البيع',
  lead: 'التزامنا بالجودة وشفافية الخدمة وثقتكم يرافقكم في كل خطوة.',
  heroBenefits: [
    { title: 'ضمان موثوق', text: 'ضمان الجودة والأصالة' },
    { title: 'دعم متخصص', text: 'خبراء ذوو خبرة إلى جانبكم' },
    { title: 'استجابة سريعة', text: 'رد في أقصر وقت ممكن' },
    { title: 'سرية المعلومات', text: 'أمنكم وخصوصيتكم' },
  ],
  tabs: ['قواعد الضمان', 'خدمات ما بعد البيع', 'شروط الشركة', 'الشكاوى والتفتيش', 'الخصوصية', 'متابعة الطلب'],
  quickTitle: 'دليل العميل السريع',
  quickSteps: ['اختر الموضوع من التبويبات', 'اقرأ القواعد والشروط ذات الصلة', 'قدّم طلباً أو شكوى', 'احصل على رمز التتبع', 'تابع حالة طلبك'],
  companyTitle: 'شروط وأحكام الشركة',
  companyTerms: [
    'تقديم الطلب يعني قبول الشروط.',
    'يتم جدولة الخدمة حسب نوع الطلب والأولوية.',
    'التكاليف خارج الضمان تُنفذ بعد موافقة العميل.',
    'مسؤولية الصيانة الصحيحة للجهاز تقع على المشغل.',
    'يجب أن تكون المعلومات الفنية المقدمة من العميل صحيحة.',
  ],
  warrantyTitle: 'قواعد الضمان',
  warrantyRules: [
    'يبدأ الضمان من تاريخ الفاتورة المعتمدة.',
    'يجب أن يتم التركيب والتشغيل وفق التعليمات.',
    'الأضرار الناتجة عن تقلبات الجهد الشديدة أو الرطوبة أو الصدمات أو الحريق أو العبث غير المصرح به أو التركيب غير الصحيح غير مشمولة بالضمان.',
    'يلزم رقم التسلسل وفاتورة الشراء للمراجعة.',
    'تُراجع القطع الاستهلاكية وفق الشروط المعلنة.',
  ],
  afterSalesTitle: 'خدمات ما بعد البيع',
  afterSales: ['استشارة فنية', 'التركيب والتشغيل', 'الصيانة الدورية', 'توريد قطع الغيار', 'إصلاحات متخصصة', 'زيارات ميدانية', 'عقود الصيانة', 'دعم هاتفي وميداني'],
  afterSalesButton: 'طلب خدمة',
  complaintsTitle: 'الشكاوى والتفتيش',
  complaintsIntro: 'تُسجل الشكاوى وتُراجع مع حفظ حقوق العملاء والشفافية والمتابعة الدقيقة.',
  complaintSteps: ['يقدم العميل الشكوى', 'مراجعة أولية واستلام معلومات إضافية', 'إحالة إلى المسؤول المختص', 'التواصل مع العميل والمتابعة', 'إعلان النتيجة وتقديم الحل المناسب'],
  complaintsButton: 'تقديم شكوى',
  privacyTitle: 'سياسة الخصوصية',
  privacyItems: [
    'تعتبر معلومات العملاء الشخصية والتنظيمية سرية.',
    'تُستخدم المعلومات فقط لتقديم الخدمة والدعم وتحسين الجودة.',
    'لا تُشارك المعلومات مع أي طرف ثالث.',
    'تُحفظ مستندات ومراسلات العملاء بشكل آمن.',
    'الوصول محدود للموظفين المصرح لهم عبر نظام خاضع للرقابة لمتابعة الطلبات.',
  ],
  privacySeal: 'معلوماتكم محفوظة لدى TBM',
  trackingTitle: 'متابعة الطلب',
  requestTitle: 'تسجيل طلب / شكوى',
  bottom: [
    { title: 'ضمان موثوق', text: 'حتى 24 شهراً' },
    { title: 'استجابة سريعة', text: 'متوسط الرد أقل من ساعتين' },
    { title: 'دعم متخصص', text: 'فريق خبراء ذو خبرة' },
    { title: 'خدمة في كل البلاد', text: 'شبكة وكلاء واسعة' },
    { title: 'رضا العملاء', text: 'أكثر من 95% رضا' },
  ],
  closing: 'بخبرة تتجاوز 18 عاماً في تصميم وتصنيع ودعم معدات إلكترونيات القدرة، ترافقكم مجموعة TBM الصناعية في جميع مراحل الاختيار والتركيب والتشغيل.',
  form: {
    name: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    subject: 'الموضوع',
    requestType: 'نوع الطلب',
    requestTypePlaceholder: 'اختر',
    description: 'وصف الطلب',
    file: 'إرسال ملف أو مستندات (إن لزم)',
    fileHint: 'لا يمكن رفع الملفات في هذا النموذج. أرسلها إلى info@tbmgroup.ir مع ذكر اسمك ورقم هاتفك.',
    consent: 'أوافق على حفظ بيانات الاتصال ومعالجة الطلب من قبل خبراء TBM.',
    submit: 'إرسال الطلب',
    submitting: 'جارٍ الإرسال...',
    error: 'تعذر تسجيل الطلب. حاول مرة أخرى أو اتصل بدعم TBM على 021-88700280 أو 0992-554-2114.',
    successTitle: 'تم تسجيل طلبك.',
    successNote: 'سيتواصل معك خبراء TBM في أقرب فرصة.',
    trackingCode: 'رمز التتبع',
    trackingPhone: 'رقم الهاتف',
    trackingButton: 'متابعة',
    trackingNote: 'الاستعلام التلقائي عن الحالة في الموقع غير مفعّل بعد. للمتابعة، أرسل رمز التتبع إلى دعم TBM: الهاتف 021-88700280 أو 0992-554-2114 أو البريد info@tbmgroup.ir.',
    statuses: ['قيد المراجعة', 'محال إلى المختص', 'اكتملت الخدمة'],
    requestTypes: ['الضمان', 'خدمات ما بعد البيع', 'شكوى', 'متابعة الطلب', 'أخرى'],
  },
}

export const warrantyContent: Record<Locale, WarrantyContent> = { fa, en, ar }
