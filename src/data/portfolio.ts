import type { Locale } from '@/i18n/routing'

export type PortfolioProject = {
  name: string
  city: string
}

export type PortfolioGroup = {
  key: string
  title: string
  tag: string
  count: number
  projects: PortfolioProject[]
}

export type PortfolioContent = {
  eyebrow: string
  title: string
  subtitle: string
  stats: { value: string; label: string }[]
  categoriesTitle: string
  allProjects: string
  allProjectsCount: string
  inProgress: string
  inProgressCount: string
  completed: string
  completedCount: string
  searchLabel: string
  searchPlaceholder: string
  catalogButton: string
  catalogNote: string
  viewAll: string
  empty: string
  exhibitionsTitle: string
  videosTitle: string
  groups: PortfolioGroup[]
  exhibitions: { title: string; city: string; year: string }[]
  videos: { title: string; duration: string }[]
  features: { title: string; text: string }[]
}

const fa: PortfolioContent = {
  eyebrow: 'TBM INDUSTRIAL GROUP / PORTFOLIO',
  title: 'پورتفولیوی پروژه‌ها و نمایشگاه‌ها',
  subtitle: 'نمونه‌ای از پروژه‌های انجام‌شده توسط گروه صنعتی TBM در سراسر کشور',
  stats: [
    { value: '۳۵۰+', label: 'پروژه انجام‌شده' },
    { value: '۱۲۰+', label: 'مشتری سازمانی' },
    { value: '۱۵+', label: 'سال تجربه' },
    { value: 'کلیه استان‌ها', label: 'پروژه در سراسر کشور' },
  ],
  categoriesTitle: 'دسته‌بندی پروژه‌ها',
  allProjects: 'همه پروژه‌ها',
  allProjectsCount: '۲۸',
  inProgress: 'پروژه‌های در حال اجرا',
  inProgressCount: '۱۲',
  completed: 'پروژه‌های تکمیل‌شده',
  completedCount: '۱۶',
  searchLabel: 'جستجوی پروژه',
  searchPlaceholder: 'نام پروژه، کارفرما، محصول...',
  catalogButton: 'مشاهده کاتالوگ تخصصی',
  catalogNote: 'برای مشاهده جزئیات بیشتر، کاتالوگ محصولات را ببینید.',
  viewAll: 'مشاهده همه',
  empty: 'پروژه‌ای با این مشخصات پیدا نشد.',
  exhibitionsTitle: 'نمایشگاه‌ها',
  videosTitle: 'ویدیوهای تبلیغاتی',
  groups: [
    {
      key: 'hospitals',
      title: 'پروژه‌های بیمارستانی',
      tag: 'بیمارستانی',
      count: 6,
      projects: [
        { name: 'بیمارستان یازرلو', city: 'تهران' },
        { name: 'بیمارستان گنجویان', city: 'مشهد' },
        { name: 'بیمارستان نظام مافی', city: 'رشت' },
        { name: 'بیمارستان کارون', city: 'اهواز' },
        { name: 'بیمارستان امام خمینی', city: 'تهران' },
        { name: 'بیمارستان امام علی', city: 'تهران' },
      ],
    },
    {
      key: 'private-companies',
      title: 'شرکت‌های خصوصی',
      tag: 'شرکت خصوصی',
      count: 8,
      projects: [
        { name: 'رادیولوژی دکتر بابایی', city: 'اصفهان' },
        { name: 'تولید آهک سیمسکو', city: 'سمنان' },
        { name: 'صندوق قرض‌الحسنه ولی عصر (عج)', city: 'تهران' },
        { name: 'اسلوبیس', city: 'تهران' },
        { name: 'آزادی', city: 'تهران' },
        { name: 'نمرخ', city: 'تهران' },
      ],
    },
    {
      key: 'government',
      title: 'سازمان‌های دولتی',
      tag: 'سازمان دولتی',
      count: 8,
      projects: [
        { name: 'سد جز', city: 'خوزستان' },
        { name: 'نیروگاه فراب', city: 'سمنان' },
        { name: 'بانک ملی', city: 'کرمانشاه' },
        { name: 'بانک ملی', city: 'سراسر کشور' },
        { name: 'نیروی دریایی', city: 'رامسر' },
        { name: 'سازمان هواپیمایی', city: 'تهران' },
      ],
    },
    {
      key: 'private',
      title: 'پروژه‌های خصوصی',
      tag: 'پروژه خصوصی',
      count: 6,
      projects: [
        { name: 'ویلاهای لوکس', city: 'سراسر کشور' },
        { name: 'مشاغل و اصناف', city: 'سراسر کشور' },
        { name: 'منازل مسکونی', city: 'سراسر کشور' },
        { name: 'هتل‌های ۵ و ۴ ستاره', city: 'سراسر کشور' },
        { name: 'باغ ویلا', city: 'تهران' },
        { name: 'عمارت گردشگری', city: 'کیش' },
      ],
    },
  ],
  exhibitions: [
    { title: 'نمایشگاه بین‌المللی انرژی‌های تجدیدپذیر', city: 'تهران', year: '۱۴۰۱' },
    { title: 'نمایشگاه بین‌المللی صنعت ساختمان', city: 'تهران', year: '۱۴۰۱' },
    { title: 'نمایشگاه بین‌المللی انرژی', city: 'تهران', year: '۱۴۰۲' },
    { title: 'نمایشگاه بین‌المللی صنعت برق ایران', city: 'تهران', year: '۱۴۰۲' },
  ],
  videos: [
    { title: 'معرفی گروه صنعتی TBM', duration: '۰۲:۴۵' },
    { title: 'پروژه بیمارستانی', duration: '۰۳:۱۲' },
    { title: 'پروژه نیروگاه و صنعتی', duration: '۰۴:۱۸' },
    { title: 'سیستم‌های خورشیدی', duration: '۰۲:۵۸' },
  ],
  features: [
    { title: 'راهکارهای سفارشی', text: 'مطابق نیاز پروژه شما' },
    { title: 'خدمات پس از فروش', text: 'گارانتی و سرویس دوره‌ای' },
    { title: 'پشتیبانی ۲۴/۷', text: 'پاسخگویی سریع و دائمی' },
    { title: 'کیفیت و استاندارد', text: 'استفاده از برندهای معتبر' },
    { title: 'تیم مهندسی مجرب', text: 'مشاوره و اجرای تخصصی' },
  ],
}

const en: PortfolioContent = {
  eyebrow: 'TBM INDUSTRIAL GROUP / PORTFOLIO',
  title: 'Portfolio of Projects and Exhibitions',
  subtitle: 'A selection of projects delivered by TBM Industrial Group across the country',
  stats: [
    { value: '350+', label: 'Projects completed' },
    { value: '120+', label: 'Enterprise customers' },
    { value: '15+', label: 'Years of experience' },
    { value: 'All provinces', label: 'Projects nationwide' },
  ],
  categoriesTitle: 'Project categories',
  allProjects: 'All projects',
  allProjectsCount: '28',
  inProgress: 'In-progress projects',
  inProgressCount: '12',
  completed: 'Completed projects',
  completedCount: '16',
  searchLabel: 'Search projects',
  searchPlaceholder: 'Project name, client, product...',
  catalogButton: 'View specialized catalog',
  catalogNote: 'For more details, view the product catalog.',
  viewAll: 'View all',
  empty: 'No project matched this search.',
  exhibitionsTitle: 'Exhibitions',
  videosTitle: 'Promotional videos',
  groups: [
    {
      key: 'hospitals',
      title: 'Hospital projects',
      tag: 'Hospital',
      count: 6,
      projects: [
        { name: 'Yazarlou Hospital', city: 'Tehran' },
        { name: 'Ganjavian Hospital', city: 'Mashhad' },
        { name: 'Nezam Mafi Hospital', city: 'Rasht' },
        { name: 'Karoun Hospital', city: 'Ahvaz' },
        { name: 'Imam Khomeini Hospital', city: 'Tehran' },
        { name: 'Imam Ali Hospital', city: 'Tehran' },
      ],
    },
    {
      key: 'private-companies',
      title: 'Private companies',
      tag: 'Private company',
      count: 8,
      projects: [
        { name: 'Dr. Babaei Radiology', city: 'Isfahan' },
        { name: 'Simco Lime Production', city: 'Semnan' },
        { name: 'Vali-e-Asr Interest-Free Fund', city: 'Tehran' },
        { name: 'Aslubis', city: 'Tehran' },
        { name: 'Azadi', city: 'Tehran' },
        { name: 'Namrokh', city: 'Tehran' },
      ],
    },
    {
      key: 'government',
      title: 'Government organizations',
      tag: 'Government',
      count: 8,
      projects: [
        { name: 'Jaz Dam', city: 'Khuzestan' },
        { name: 'Farab Power Plant', city: 'Semnan' },
        { name: 'Bank Melli', city: 'Kermanshah' },
        { name: 'Bank Melli', city: 'Nationwide' },
        { name: 'Navy', city: 'Ramsar' },
        { name: 'Civil Aviation Organization', city: 'Tehran' },
      ],
    },
    {
      key: 'private',
      title: 'Private projects',
      tag: 'Private project',
      count: 6,
      projects: [
        { name: 'Luxury villas', city: 'Nationwide' },
        { name: 'Businesses and guilds', city: 'Nationwide' },
        { name: 'Residential homes', city: 'Nationwide' },
        { name: '5- and 4-star hotels', city: 'Nationwide' },
        { name: 'Garden villa', city: 'Tehran' },
        { name: 'Tourism mansion', city: 'Kish' },
      ],
    },
  ],
  exhibitions: [
    { title: 'International Renewable Energy Exhibition', city: 'Tehran', year: '2022' },
    { title: 'International Building Industry Exhibition', city: 'Tehran', year: '2022' },
    { title: 'International Energy Exhibition', city: 'Tehran', year: '2023' },
    { title: 'International Iran Electricity Industry Exhibition', city: 'Tehran', year: '2023' },
  ],
  videos: [
    { title: 'TBM Industrial Group introduction', duration: '02:45' },
    { title: 'Hospital project', duration: '03:12' },
    { title: 'Power plant and industrial project', duration: '04:18' },
    { title: 'Solar systems', duration: '02:58' },
  ],
  features: [
    { title: 'Custom solutions', text: 'Tailored to your project' },
    { title: 'After-sales service', text: 'Warranty and periodic service' },
    { title: '24/7 support', text: 'Fast and continuous response' },
    { title: 'Quality and standards', text: 'Trusted brands' },
    { title: 'Experienced engineering team', text: 'Specialized consulting and execution' },
  ],
}

const ar: PortfolioContent = {
  eyebrow: 'TBM INDUSTRIAL GROUP / PORTFOLIO',
  title: 'ملف المشاريع والمعارض',
  subtitle: 'نماذج من المشاريع التي أنجزتها مجموعة TBM الصناعية في جميع أنحاء البلاد',
  stats: [
    { value: '+350', label: 'مشروع منجز' },
    { value: '+120', label: 'عميل مؤسسي' },
    { value: '+15', label: 'سنة خبرة' },
    { value: 'جميع المحافظات', label: 'مشاريع في كل البلاد' },
  ],
  categoriesTitle: 'تصنيف المشاريع',
  allProjects: 'جميع المشاريع',
  allProjectsCount: '28',
  inProgress: 'مشاريع قيد التنفيذ',
  inProgressCount: '12',
  completed: 'مشاريع مكتملة',
  completedCount: '16',
  searchLabel: 'البحث عن مشروع',
  searchPlaceholder: 'اسم المشروع، العميل، المنتج...',
  catalogButton: 'عرض الكتالوج المتخصص',
  catalogNote: 'لمزيد من التفاصيل، اطلع على كتالوج المنتجات.',
  viewAll: 'عرض الكل',
  empty: 'لا يوجد مشروع مطابق.',
  exhibitionsTitle: 'المعارض',
  videosTitle: 'فيديوهات ترويجية',
  groups: [
    {
      key: 'hospitals',
      title: 'مشاريع المستشفيات',
      tag: 'مستشفى',
      count: 6,
      projects: [
        { name: 'مستشفى يازرلو', city: 'طهران' },
        { name: 'مستشفى غنجويان', city: 'مشهد' },
        { name: 'مستشفى نظام مافي', city: 'رشت' },
        { name: 'مستشفى كارون', city: 'الأهواز' },
        { name: 'مستشفى الإمام الخميني', city: 'طهران' },
        { name: 'مستشفى الإمام علي', city: 'طهران' },
      ],
    },
    {
      key: 'private-companies',
      title: 'الشركات الخاصة',
      tag: 'شركة خاصة',
      count: 8,
      projects: [
        { name: 'أشعة الدكتور بابائي', city: 'أصفهان' },
        { name: 'إنتاج الجير سيمسكو', city: 'سمنان' },
        { name: 'صندوق قرض الحسنة ولي العصر (عج)', city: 'طهران' },
        { name: 'أسلوبيس', city: 'طهران' },
        { name: 'آزادي', city: 'طهران' },
        { name: 'نمرخ', city: 'طهران' },
      ],
    },
    {
      key: 'government',
      title: 'المؤسسات الحكومية',
      tag: 'مؤسسة حكومية',
      count: 8,
      projects: [
        { name: 'سد جاز', city: 'خوزستان' },
        { name: 'محطة فراب للطاقة', city: 'سمنان' },
        { name: 'بنك ملي', city: 'كرمانشاه' },
        { name: 'بنك ملي', city: 'جميع أنحاء البلاد' },
        { name: 'القوات البحرية', city: 'رامسر' },
        { name: 'منظمة الطيران المدني', city: 'طهران' },
      ],
    },
    {
      key: 'private',
      title: 'المشاريع الخاصة',
      tag: 'مشروع خاص',
      count: 6,
      projects: [
        { name: 'فلل فاخرة', city: 'جميع أنحاء البلاد' },
        { name: 'الأعمال والحرف', city: 'جميع أنحاء البلاد' },
        { name: 'منازل سكنية', city: 'جميع أنحاء البلاد' },
        { name: 'فنادق 5 و4 نجوم', city: 'جميع أنحاء البلاد' },
        { name: 'حديقة فيلا', city: 'طهران' },
        { name: 'قصر سياحي', city: 'كيش' },
      ],
    },
  ],
  exhibitions: [
    { title: 'المعرض الدولي للطاقة المتجددة', city: 'طهران', year: '2022' },
    { title: 'المعرض الدولي لصناعة البناء', city: 'طهران', year: '2022' },
    { title: 'المعرض الدولي للطاقة', city: 'طهران', year: '2023' },
    { title: 'المعرض الدولي لصناعة الكهرباء في إيران', city: 'طهران', year: '2023' },
  ],
  videos: [
    { title: 'تعريف مجموعة TBM الصناعية', duration: '02:45' },
    { title: 'مشروع مستشفى', duration: '03:12' },
    { title: 'مشروع محطة طاقة وصناعي', duration: '04:18' },
    { title: 'الأنظمة الشمسية', duration: '02:58' },
  ],
  features: [
    { title: 'حلول مخصصة', text: 'وفق احتياج مشروعك' },
    { title: 'خدمات ما بعد البيع', text: 'ضمان وصيانة دورية' },
    { title: 'دعم 24/7', text: 'استجابة سريعة ومستمرة' },
    { title: 'الجودة والمعايير', text: 'علامات تجارية موثوقة' },
    { title: 'فريق هندسي ذو خبرة', text: 'استشارة وتنفيذ متخصص' },
  ],
}

export const portfolioContent: Record<Locale, PortfolioContent> = { fa, en, ar }
