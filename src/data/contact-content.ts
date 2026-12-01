import type { Locale } from '@/i18n/routing'

export type ContactCopy = {
  metaTitle?: string
  metaDescription?: string
  eyebrow: string
  title: string
  intro: string
  home: string
  benefits: { title: string; description: string }[]
  waysEyebrow: string
  waysTitle: string
  email: string
  phone: string
  fax: string
  sellers: string
  afterSales: string
  emergency: string
  headOffice: string
  address: string
  mapTitle: string
  mapCta: string
  requestEyebrow: string
  requestTitle: string
  requestText: string
  formSideTitle: string
  formSideItems: { title: string; description: string }[]
  facts: { value: string; label: string }[]
  faqEyebrow: string
  faqTitle: string
  faq: { q: string; a: string }[]
  ctaTitle: string
  ctaText: string
  ctaLabel: string
  emailAddresses: { main: string; sales: string; manager: string }
  phoneNumbers: {
    tehran: string
    dezful: string
    fax: string
    salesPrimary: string
    salesSecondary: string
    afterSales: string
    emergency: string
  }
}

export const contactContent: Record<Locale, ContactCopy> = {
  fa: {
    eyebrow: 'تماس با ما',
    title: 'ارتباط مستقیم با متخصصان گروه صنعتی TBM',
    intro: 'برای مشاوره خرید، استعلام قیمت، خدمات پس از فروش یا ثبت درخواست و شکایت، از راه‌های ارتباطی زیر با کارشناسان ما در تماس باشید.',
    home: 'صفحه اصلی',
    benefits: [
      { title: 'پاسخ‌گویی و راهنمایی', description: 'مشاوره رایگان برای انتخاب راهکار متناسب با نیاز شما' },
      { title: 'مشاوره تخصصی', description: 'ارتباط با کارشناسان آشنا به تجهیزات برق و الکترونیک قدرت' },
      { title: 'پیگیری درخواست', description: 'ثبت درخواست برای پیگیری توسط واحد مرتبط' },
      { title: 'حفظ محرمانگی', description: 'استفاده از اطلاعات تماس برای پیگیری درخواست شما' },
    ],
    waysEyebrow: 'راه‌های ارتباطی',
    waysTitle: 'از مسیر مناسب با واحد مربوطه ارتباط بگیرید',
    email: 'ایمیل',
    phone: 'تلفن',
    fax: 'فکس',
    sellers: 'فروشندگان و مشاوره خرید',
    afterSales: 'خدمات پس از فروش',
    emergency: 'ارتباط فوری (SOS)',
    headOffice: 'آدرس دفتر مرکزی و کارخانه',
    address: 'ایران، استان خوزستان، دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹',
    mapTitle: 'موقعیت دفتر مرکزی گروه صنعتی TBM در دزفول',
    mapCta: 'مسیریابی در گوگل مپ',
    requestEyebrow: 'ثبت درخواست و شکایت',
    requestTitle: 'پیام خود را برای واحد مربوطه ارسال کنید',
    requestText: 'فرم زیر را تکمیل کنید تا درخواست شما با موضوع مشخص در سیستم پیگیری ثبت شود.',
    formSideTitle: 'درخواست شما با دقت بررسی می‌شود',
    formSideItems: [
      { title: 'حفظ اطلاعات', description: 'اطلاعات تماس شما فقط برای پیگیری درخواست استفاده می‌شود.' },
      { title: 'ارجاع هدفمند', description: 'موضوع انتخابی به کارشناسان واحد مرتبط کمک می‌کند درخواست را بهتر بررسی کنند.' },
      { title: 'پاسخ‌گویی تخصصی', description: 'برای مسائل فنی، مدل دستگاه و شرح دقیق مشکل را در پیام بنویسید.' },
    ],
    facts: [
      { value: '۱۳۷۹', label: 'سال آغاز فعالیت گروه صنعتی TBM' },
      { value: '۱ تا ۲ سال', label: 'گارانتی محصولات، بسته به مدل' },
      { value: '۵ سال', label: 'خدمات پس از فروش اعلام‌شده' },
      { value: 'تا ۲۴ ساعت', label: 'آمادگی نصب پس از ارسال دستگاه' },
    ],
    faqEyebrow: 'پاسخ به پرسش‌های متداول',
    faqTitle: 'پیش از تماس، پاسخ پرسش‌های رایج را ببینید',
    faq: [
      { q: 'دفتر مرکزی گروه صنعتی TBM کجا قرار دارد؟', a: 'دفتر مرکزی و کارخانه گروه صنعتی TBM در استان خوزستان، شهر دزفول، خیابان امام سجاد، نبش شهید مؤمن، پلاک ۷۷ / ۷۹ قرار دارد. نقشه و لینک مسیریابی در همین صفحه درج شده است.' },
      { q: 'برای خرید یا دریافت مشاوره استابلایزر و UPS با کدام شماره تماس بگیرم؟', a: 'برای ارتباط با دفتر و واحد فروش می‌توانید با شماره ۰۲۱۸۸۷۰۰۲۸۰ یا شماره همراه فروش ۰۹۰۵۸۶۳۰۴۴۲ تماس بگیرید. همچنین امکان ارسال درخواست از طریق فرم همین صفحه وجود دارد.' },
      { q: 'چطور درخواست خدمات پس از فروش یا شکایت ثبت کنم؟', a: 'در فرم ثبت درخواست، موضوع «خدمات پس از فروش و تعمیرات» یا «ثبت شکایت یا انتقاد» را انتخاب کنید، شماره تماس و شرح کامل موضوع را وارد کنید تا درخواست در سیستم پیگیری ثبت شود.' },
      { q: 'آیا برای ارسال مدارک فنی امکان پیوست فایل وجود دارد؟', a: 'فرم آنلاین در حال حاضر برای ثبت متن و اطلاعات تماس استفاده می‌شود. برای ارسال فایل فنی، عکس یا مستندات، آن‌ها را به نشانی info@tbmgroup.ir ایمیل کنید و نام و شماره تماس خود را در پیام بنویسید.' },
      { q: 'آیا امکان نصب و راه‌اندازی تجهیزات در محل وجود دارد؟', a: 'در وب‌سایت رسمی TBM اعلام شده است که این مجموعه تا ۲۴ ساعت پس از ارسال دستگاه، برای نصب، راه‌اندازی و آموزش کار با دستگاه با اعزام نیروی متخصص آماده ارائه خدمات است. هماهنگی شرایط هر سفارش از طریق کارشناسان انجام می‌شود.' },
    ],
    ctaTitle: 'برای انتخاب تجهیزات مناسب نیاز به راهنمایی دارید؟',
    ctaText: 'نوع مصرف‌کننده، توان موردنیاز و شرایط برق محل نصب را با کارشناسان TBM مطرح کنید.',
    ctaLabel: 'درخواست مشاوره',
    emailAddresses: {
      main: 'info@tbmgroup.ir',
      sales: 'Sales@tbmgroup.ir',
      manager: 'Salesmanager@tbmgroup.ir',
    },
    phoneNumbers: {
      tehran: '021 8870 0280',
      dezful: '061 4232 9070',
      fax: '061 4232 2922',
      salesPrimary: '0905 863 0442',
      salesSecondary: '0900 242 8585',
      afterSales: '0992 554 2114',
      emergency: '0912 074 5215',
    },
  },
  en: {
    eyebrow: 'Contact us',
    title: 'Talk directly with TBM Industrial Group specialists',
    intro: 'Contact our team for product advice, quotations, after-sales service, or to submit a request or complaint.',
    home: 'Home',
    benefits: [
      { title: 'Guidance and response', description: 'Free consultation to help identify a suitable solution' },
      { title: 'Technical consultation', description: 'Speak with specialists in power and electrical equipment' },
      { title: 'Request follow-up', description: 'Submit a request for review by the relevant team' },
      { title: 'Information privacy', description: 'Your contact details are used to follow up on your request' },
    ],
    waysEyebrow: 'Contact channels',
    waysTitle: 'Choose the right channel for your request',
    email: 'Email',
    phone: 'Telephone',
    fax: 'Fax',
    sellers: 'Sales and product advice',
    afterSales: 'After-sales service',
    emergency: 'Urgent contact (SOS)',
    headOffice: 'Head office and factory',
    address: 'No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran',
    mapTitle: 'TBM Industrial Group head office in Dezful',
    mapCta: 'Get directions on Google Maps',
    requestEyebrow: 'Requests and complaints',
    requestTitle: 'Send your message to the relevant team',
    requestText: 'Complete the form to register your request with a clear subject for follow-up.',
    formSideTitle: 'Your request will be reviewed',
    formSideItems: [
      { title: 'Information privacy', description: 'Your contact details are used only to follow up on your request.' },
      { title: 'Relevant routing', description: 'Selecting a subject helps the right team review your request.' },
      { title: 'Technical details', description: 'For technical issues, include the equipment model and a clear description.' },
    ],
    facts: [
      { value: '2000', label: 'Year TBM Industrial Group began operations' },
      { value: '1–2 years', label: 'Product warranty, depending on model' },
      { value: '5 years', label: 'Published after-sales service term' },
      { value: 'Up to 24 hours', label: 'Installation readiness after shipment' },
    ],
    faqEyebrow: 'Frequently asked questions',
    faqTitle: 'Quick answers before you contact us',
    faq: [
      { q: 'Where is the TBM Industrial Group head office?', a: 'The head office and factory are located at No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran. A map and directions link are provided on this page.' },
      { q: 'Which number should I call for stabilizer or UPS sales advice?', a: 'For sales and product consultation, call +98 21 8870 0280 or +98 905 863 0442. You can also submit a request using the form on this page.' },
      { q: 'How can I submit an after-sales or complaint request?', a: 'Choose “After-sales service and repairs” or “Complaint or feedback” in the form, then provide your phone number and a clear description.' },
      { q: 'Can I attach technical documents to the online form?', a: 'The online form currently collects contact details and text messages. Send technical files, images or documents to info@tbmgroup.ir and include your name and phone number.' },
      { q: 'Does TBM provide equipment installation and commissioning?', a: 'The official TBM website states that specialist installation, commissioning and user training can be arranged within 24 hours after equipment shipment. Confirm the details with the team for each order.' },
    ],
    ctaTitle: 'Need help selecting the right equipment?',
    ctaText: 'Discuss the load type, required capacity and site power conditions with TBM specialists.',
    ctaLabel: 'Request consultation',
    emailAddresses: {
      main: 'info@tbmgroup.ir',
      sales: 'Sales@tbmgroup.ir',
      manager: 'Salesmanager@tbmgroup.ir',
    },
    phoneNumbers: {
      tehran: '021 8870 0280',
      dezful: '061 4232 9070',
      fax: '061 4232 2922',
      salesPrimary: '0905 863 0442',
      salesSecondary: '0900 242 8585',
      afterSales: '0992 554 2114',
      emergency: '0912 074 5215',
    },
  },
  ar: {
    eyebrow: 'اتصل بنا',
    title: 'تواصل مباشرة مع متخصصي مجموعة TBM الصناعية',
    intro: 'تواصل مع فريقنا للحصول على استشارة المنتجات أو الأسعار أو خدمات ما بعد البيع أو لتقديم طلب أو شكوى.',
    home: 'الرئيسية',
    benefits: [
      { title: 'الرد والإرشاد', description: 'استشارة مجانية للمساعدة في اختيار الحل المناسب' },
      { title: 'استشارة فنية', description: 'التواصل مع متخصصين في معدات الطاقة والكهرباء' },
      { title: 'متابعة الطلب', description: 'تسجيل الطلب لمراجعته من قبل الفريق المختص' },
      { title: 'سرية المعلومات', description: 'تُستخدم بيانات الاتصال لمتابعة طلبك' },
    ],
    waysEyebrow: 'طرق التواصل',
    waysTitle: 'اختر قناة التواصل المناسبة لطلبك',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    fax: 'الفاكس',
    sellers: 'المبيعات واستشارة المنتجات',
    afterSales: 'خدمات ما بعد البيع',
    emergency: 'الاتصال العاجل (SOS)',
    headOffice: 'المكتب الرئيسي والمصنع',
    address: 'رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران',
    mapTitle: 'المكتب الرئيسي لمجموعة TBM الصناعية في دزفول',
    mapCta: 'الاتجاهات عبر خرائط Google',
    requestEyebrow: 'تسجيل الطلبات والشكاوى',
    requestTitle: 'أرسل رسالتك إلى الفريق المختص',
    requestText: 'أكمل النموذج لتسجيل طلبك بموضوع واضح حتى تتم متابعته.',
    formSideTitle: 'سيتم مراجعة طلبك بعناية',
    formSideItems: [
      { title: 'سرية المعلومات', description: 'تُستخدم بيانات الاتصال لمتابعة طلبك فقط.' },
      { title: 'التوجيه المناسب', description: 'يساعد اختيار الموضوع الفريق المختص على مراجعة طلبك.' },
      { title: 'التفاصيل الفنية', description: 'للمشكلات الفنية، اذكر طراز الجهاز ووصفاً واضحاً للمشكلة.' },
    ],
    facts: [
      { value: '2000', label: 'سنة بدء نشاط مجموعة TBM الصناعية' },
      { value: '1–2 سنة', label: 'ضمان المنتج حسب الطراز' },
      { value: '5 سنوات', label: 'مدة خدمات ما بعد البيع المنشورة' },
      { value: 'حتى 24 ساعة', label: 'الاستعداد للتركيب بعد الشحن' },
    ],
    faqEyebrow: 'الأسئلة الشائعة',
    faqTitle: 'إجابات سريعة قبل التواصل معنا',
    faq: [
      { q: 'أين يقع المكتب الرئيسي لمجموعة TBM الصناعية؟', a: 'يقع المكتب الرئيسي والمصنع في رقم 77/79، شارع الإمام سجاد، زاوية شهيد مؤمن، دزفول، خوزستان، إيران. تتوفر الخريطة ورابط الاتجاهات في هذه الصفحة.' },
      { q: 'ما الرقم المناسب لاستشارة المبيعات حول مثبتات الجهد أو UPS؟', a: 'للتواصل مع المبيعات والاستشارات، اتصل على +98 21 8870 0280 أو +98 905 863 0442. ويمكنك أيضاً إرسال طلب عبر النموذج في هذه الصفحة.' },
      { q: 'كيف أقدم طلب خدمة ما بعد البيع أو شكوى؟', a: 'اختر «خدمات ما بعد البيع والإصلاح» أو «شكوى أو ملاحظات» في النموذج، ثم أدخل رقم هاتفك ووصفاً واضحاً للموضوع.' },
      { q: 'هل يمكن إرفاق مستندات فنية بالنموذج؟', a: 'يجمع النموذج الإلكتروني حالياً بيانات الاتصال والرسائل النصية. أرسل الملفات الفنية أو الصور أو المستندات إلى info@tbmgroup.ir مع ذكر اسمك ورقم هاتفك.' },
      { q: 'هل توفر TBM خدمة تركيب المعدات وتشغيلها؟', a: 'يذكر الموقع الرسمي لـ TBM أن الشركة مستعدة لترتيب التركيب والتشغيل وتدريب المستخدم خلال 24 ساعة بعد شحن الجهاز. يرجى تأكيد التفاصيل مع الفريق لكل طلب.' },
    ],
    ctaTitle: 'هل تحتاج إلى مساعدة في اختيار المعدات المناسبة؟',
    ctaText: 'ناقش نوع الحمل والقدرة المطلوبة وظروف الكهرباء في موقع التركيب مع متخصصي TBM.',
    ctaLabel: 'طلب استشارة',
    emailAddresses: {
      main: 'info@tbmgroup.ir',
      sales: 'Sales@tbmgroup.ir',
      manager: 'Salesmanager@tbmgroup.ir',
    },
    phoneNumbers: {
      tehran: '021 8870 0280',
      dezful: '061 4232 9070',
      fax: '061 4232 2922',
      salesPrimary: '0905 863 0442',
      salesSecondary: '0900 242 8585',
      afterSales: '0992 554 2114',
      emergency: '0912 074 5215',
    },
  },
}

