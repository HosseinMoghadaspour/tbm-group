import type { AdvisorLocale, AdvisorProfile } from './types'

type LocalizedQuestion = { fa: string; en: string; ar: string }

const text = (locale: AdvisorLocale, copy: LocalizedQuestion) => copy[locale]

const questions = {
  symptom: {
    fa: 'مشکل اصلی برق محل چیست: افت ولتاژ، افزایش ولتاژ، قطع برق، چشمک‌زدن چراغ‌ها، ریست شدن تجهیزات یا نیاز به برق پشتیبان هنگام قطعی؟',
    en: 'What is the main power problem: low voltage, high voltage, outages, flickering lights, equipment resets, or the need for backup during outages?',
    ar: 'ما المشكلة الرئيسية في الكهرباء: انخفاض الجهد، ارتفاعه، انقطاع التيار، وميض المصابيح، إعادة تشغيل الأجهزة، أم الحاجة إلى طاقة احتياطية؟',
  },
  category: {
    fa: 'برای چه راهکاری درخواست دارید: استابلایزر، UPS، محافظ برق، موتور برق، سیستم خورشیدی، واریابل یا پروژه دیزل ژنراتور؟',
    en: 'Which solution are you considering: voltage stabilizer, UPS, surge protector, generator, solar system, Variac or diesel-generator project?',
    ar: 'ما الحل الذي تبحث عنه: مثبت جهد، UPS، واقٍ كهربائي، مولد، نظام شمسي، محول متغير أم مشروع مولد ديزل؟',
  },
  application: {
    fa: 'این تجهیزات قرار است از چه وسایلی یا چه نوع فعالیتی پشتیبانی کنند؟',
    en: 'Which equipment or application will this system support?',
    ar: 'ما الأجهزة أو طبيعة الاستخدام التي سيخدمها هذا النظام؟',
  },
  upsTopology: {
    fa: 'تجهیزات شما به برق کاملاً پیوسته و خروجی بسیار پایدار نیاز دارند (مانند سرور، آزمایشگاه یا تجهیزات حساس) یا کاربرد عمومی اداری/خانگی دارند؟ اگر مطمئن نیستید، نوع تجهیزات را مشخص کنید تا کارشناس توپولوژی Online یا Line-Interactive را بررسی کند.',
    en: 'Do your devices need continuous, highly conditioned power (such as servers, laboratory or sensitive equipment), or are they general office/home loads? If unsure, provide the equipment details for an engineer to assess online vs line-interactive topology.',
    ar: 'هل تحتاج أجهزتك إلى طاقة مستمرة ومستقرة جداً مثل الخوادم أو المختبرات أو المعدات الحساسة، أم أنها أحمال منزلية/مكتبية عامة؟ إذا لم تكن متأكداً، اذكر الأجهزة ليقيّم المهندس تقنية Online أو Line-Interactive.',
  },
  phase: {
    fa: 'برق ورودی محل تک‌فاز است یا سه‌فاز؟',
    en: 'Is the site supply single-phase or three-phase?',
    ar: 'هل التغذية الكهربائية في الموقع أحادية الطور أم ثلاثية الطور؟',
  },
  loads: {
    fa: 'چه تجهیزاتی باید هم‌زمان کار کنند؟ لطفاً تعداد هر دستگاه و توان درج‌شده روی پلاک آن (W یا VA) را بفرمایید. وجود پمپ، کمپرسور، آسانسور یا بار موتوری را هم مشخص کنید.',
    en: 'Which devices must operate at the same time? Please provide each quantity and the nameplate rating (W or VA). Also mention pumps, compressors, elevators or other motor loads.',
    ar: 'ما الأجهزة التي يجب أن تعمل في الوقت نفسه؟ اذكر عدد كل جهاز والقدرة المكتوبة على لوحة البيانات (W أو VA)، مع توضيح وجود مضخات أو ضواغط أو مصاعد أو أحمال محركية.',
  },
  powerFactor: {
    fa: 'آیا ضریب توان (Power Factor) یا مقدار VA روی پلاک تجهیزات مشخص است؟ اگر فقط W دارید، لطفاً تصویر پلاک یا مشخصات دقیق را ارسال کنید.',
    en: 'Does the equipment nameplate show VA or power factor? If you only have watts, please share the nameplate details so we do not assume a power factor.',
    ar: 'هل تظهر لوحة الجهاز قيمة VA أو معامل القدرة؟ إذا كانت لديك قيمة W فقط، أرسل بيانات لوحة الجهاز حتى لا نفترض معامل قدرة غير مؤكد.',
  },
  stabilizerTechnology: {
    fa: 'آیا تکنولوژی خاصی مدنظر دارید: رله‌ای، سروموتور، استاتیک یا هیبرید؟ اگر مطمئن نیستید، بفرمایید انتخاب تکنولوژی را به بررسی مهندس TBM بسپاریم.',
    en: 'Do you prefer a specific technology: relay, servo-motor, static or hybrid? If unsure, we can leave technology selection to a TBM engineer.',
    ar: 'هل تفضل تقنية معينة: ريليه أو سيرفو موتور أو استاتيك أو هايبرد؟ إذا لم تكن متأكداً، يمكن إحالة اختيار التقنية إلى مهندس TBM.',
  },
  minVoltage: {
    fa: 'کمترین ولتاژی که در محل اندازه‌گیری کرده‌اید چند ولت بوده است؟',
    en: 'What is the lowest input voltage you have measured at the site?',
    ar: 'ما أقل جهد دخل قمت بقياسه في الموقع؟',
  },
  maxVoltage: {
    fa: 'بیشترین ولتاژی که در محل اندازه‌گیری کرده‌اید چند ولت بوده است؟',
    en: 'What is the highest input voltage you have measured at the site?',
    ar: 'ما أعلى جهد دخل قمت بقياسه في الموقع؟',
  },
  breaker: {
    fa: 'آمپر فیوز اصلی یا کنتور چند آمپر است؟ این مقدار را فقط برای کنترل اولیه ثبت می‌کنم و آن را جایگزین جریان واقعی بار نمی‌کنم.',
    en: 'What is the rating of the main breaker or meter in amps? I will use it as a cross-check, not as a substitute for measured load current.',
    ar: 'ما قيمة تيار القاطع الرئيسي أو العداد بالأمبير؟ سأستخدمها للتحقق الأولي فقط، وليس بديلاً عن تيار الحمل الفعلي.',
  },
  protectorCurrent: {
    fa: 'جریان واقعی مصرف‌کننده یا جریان درج‌شده روی پلاک چند آمپر است؟ آمپر فیوز به‌تنهایی معیار ظرفیت محافظ نیست.',
    en: 'What is the measured load current or the current shown on the equipment nameplate? The breaker rating alone is not the load current.',
    ar: 'ما تيار الحمل المقاس أو التيار المكتوب على لوحة الجهاز؟ قيمة القاطع وحدها لا تمثل تيار الحمل الفعلي.',
  },
  simultaneous: {
    fa: 'آیا همه تجهیزات هم‌زمان استفاده می‌شوند یا بعضی از آن‌ها نوبتی روشن هستند؟',
    en: 'Will all listed equipment operate simultaneously, or are some loads used at different times?',
    ar: 'هل تعمل جميع الأجهزة في الوقت نفسه أم يتم تشغيل بعضها بالتناوب؟',
  },
  threePhase: {
    fa: 'آیا شبکه سه‌فاز متعادل است و ولتاژ اعلام‌شده، ولتاژ خط به خط است؟',
    en: 'Is the three-phase supply balanced, and is the stated voltage line-to-line?',
    ar: 'هل التغذية ثلاثية الطور متوازنة، وهل الجهد المذكور هو جهد خط إلى خط؟',
  },
  batteryTechnical: {
    fa: 'مدل دقیق UPS یا دیتاشیت آن را دارید؟ بازده و عمق دشارژ قابل استفاده باید از مشخصات تأییدشده همان UPS و باتری گرفته شود.',
    en: 'Do you have the exact UPS model or datasheet? Efficiency and usable depth of discharge must come from verified specifications for that UPS and battery.',
    ar: 'هل لديك طراز UPS الدقيق أو ورقة البيانات؟ يجب أخذ الكفاءة وعمق التفريغ القابل للاستخدام من مواصفات موثقة للجهاز والبطارية.',
  },
  runtime: {
    fa: 'هنگام قطع برق، تجهیزات باید چند دقیقه یا چند ساعت روشن بمانند؟',
    en: 'How many minutes or hours should the equipment continue operating during a power outage?',
    ar: 'كم دقيقة أو ساعة يجب أن تستمر الأجهزة في العمل أثناء انقطاع الكهرباء؟',
  },
  solarAutonomy: {
    fa: 'در سیستم مستقل خورشیدی، چند روز ذخیره انرژی بدون تابش یا شارژ مجدد نیاز دارید؟',
    en: 'For the off-grid system, how many days of energy autonomy are required without solar charging?',
    ar: 'في النظام الشمسي المستقل، كم يوماً من استقلالية الطاقة تحتاج دون شحن شمسي؟',
  },
  solarBattery: {
    fa: 'آیا نوع باتری، ولتاژ بانک باتری و ظرفیت Ah یا دیتاشیت باتری را مشخص کرده‌اید؟',
    en: 'Do you have the battery chemistry/type, bank voltage and Ah capacity or battery datasheet?',
    ar: 'هل حددت نوع البطارية وجهد بنك البطاريات وسعة Ah أو ورقة بيانات البطارية؟',
  },
  motorPresence: {
    fa: 'آیا در بار مصرفی، پمپ، کمپرسور، آسانسور یا موتور الکتریکی وجود دارد؟',
    en: 'Does the load include a pump, compressor, elevator or other electric motor?',
    ar: 'هل يتضمن الحمل مضخة أو ضاغطاً أو مصعداً أو محركاً كهربائياً آخر؟',
  },
  motorDetails: {
    fa: 'توان بزرگ‌ترین موتور و روش راه‌اندازی آن (مستقیم، ستاره-مثلث، سافت‌استارتر یا اینورتر) چیست؟',
    en: 'What is the largest motor rating and its starting method (DOL, star-delta, soft starter or VFD)?',
    ar: 'ما قدرة أكبر محرك وطريقة تشغيله (مباشر، نجمة-مثلث، بادئ ناعم أو مغير تردد)؟',
  },
  battery: {
    fa: 'برای محاسبه اولیه زمان پشتیبانی، تعداد باتری‌ها، تعداد باتری سری و رشته موازی، ولتاژ و ظرفیت Ah هر باتری و ولتاژ DC Bus دستگاه را می‌دانید؟ اگر ندارید، مدل UPS یا تصویر آرایش باتری را بفرستید تا کارشناس بررسی کند.',
    en: 'For a preliminary runtime calculation, do you know the total battery count, batteries in series, parallel strings, each battery voltage and Ah rating, and the UPS DC-bus voltage? If not, share the UPS model for engineer review.',
    ar: 'للحساب الأولي لزمن التشغيل، هل تعرف عدد البطاريات الكلي وعدد البطاريات على التوالي وسلاسل التوازي وجهد وسعة Ah لكل بطارية وجهد ناقل DC؟ إذا لم تتوفر، اذكر طراز UPS أو أرسل صورة ترتيب البطاريات لمراجعة المهندس.',
  },
  budget: {
    fa: 'برای این راهکار بازه بودجه‌ای مشخص کرده‌اید؟ (اختیاری)',
    en: 'Do you have a budget range for this solution? (optional)',
    ar: 'هل حددت ميزانية تقريبية لهذا الحل؟ (اختياري)',
  },
  timeframe: {
    fa: 'برای چه زمانی قصد تهیه دارید: امروز، این هفته، این ماه، یک تا سه ماه آینده یا فعلاً در مرحله بررسی هستید؟',
    en: 'When do you expect to purchase: today, this week, this month, in one to three months, or are you still researching?',
    ar: 'متى تتوقع الشراء: اليوم، هذا الأسبوع، هذا الشهر، خلال شهر إلى ثلاثة أشهر، أم أنك ما زلت في مرحلة البحث؟',
  },
  urgency: {
    fa: 'درخواست شما از نظر فوریت در چه سطحی است: عادی، مهم، فوری یا وضعیت بحرانی (SOS)؟',
    en: 'How urgent is the request: normal, important, urgent or critical (SOS)?',
    ar: 'ما مستوى استعجال الطلب: عادي، مهم، عاجل أم حالة حرجة (SOS)؟',
  },
  solarObjective: {
    fa: 'هدف اصلی سیستم خورشیدی چیست: کاهش هزینه برق، تأمین برق ویلا/باغ، برق مستقل، برق اضطراری یا نیروگاه سرمایه‌گذاری؟',
    en: 'What is the main solar objective: reduce the electricity bill, power a villa/garden, off-grid supply, backup power or an investment plant?',
    ar: 'ما الهدف الرئيسي من النظام الشمسي: خفض فاتورة الكهرباء، تغذية منزل أو مزرعة، نظام مستقل، طاقة احتياطية أم محطة استثمارية؟',
  },
  solarConsumption: {
    fa: 'مصرف برق ماهانه (برای On-Grid) یا استهلاك الطاقة اليومي (برای Off-Grid) را به kWh می‌دانید؟',
    en: 'Do you know the monthly consumption for on-grid, or daily energy use for off-grid, in kWh?',
    ar: 'هل تعرف الاستهلاك الشهري لنظام On-Grid أو الاستهلاك اليومي لنظام Off-Grid بوحدة kWh؟',
  },
  solarSite: {
    fa: 'شهر، مساحت مفید نصب، نوع سقف و میزان سایه‌اندازی محل را می‌فرمایید؟',
    en: 'What is the city, usable installation area, roof type and shading condition?',
    ar: 'ما المدينة والمساحة المتاحة للتركيب ونوع السطح وظروف الظل؟',
  },
  dieselProject: {
    fa: 'نوع پروژه چیست (بیمارستان، کارخانه، ساختمان، دیتاسنتر، بانک یا مورد دیگر) و توان دائم/اضطراری موردنیاز چقدر است؟',
    en: 'What type of project is this (hospital, factory, building, data centre, bank or other), and what are the required prime/standby loads?',
    ar: 'ما نوع المشروع (مستشفى، مصنع، مبنى، مركز بيانات، بنك أو غير ذلك)، وما قدرة التشغيل المستمر/الاحتياطي المطلوبة؟',
  },
  largestMotor: {
    fa: 'بزرگ‌ترین موتور یا بار با جریان راه‌اندازی بالا چند kW است و روش راه‌اندازی آن چیست؟',
    en: 'What is the rating of the largest motor or high-inrush load in kW, and how is it started?',
    ar: 'ما قدرة أكبر محرك أو حمل ذي تيار إقلاع مرتفع بالكيلوواط، وما طريقة تشغيله؟',
  },
  projectConditions: {
    fa: 'ارتفاع محل از سطح دریا، دمای محیط و محدودیت صدای مجاز چقدر است؟',
    en: 'What are the site altitude, ambient temperature and permitted noise limit?',
    ar: 'ما ارتفاع الموقع ودرجة الحرارة المحيطة وحد الضوضاء المسموح؟',
  },
  dieselOptions: {
    fa: 'ساعات کار روزانه و ظرفیت مخزن سوخت موردنیاز چقدر است؟ آیا کانوپی، ATS، سنکرون یا طراحی خاص اگزوز و تهویه لازم دارید؟',
    en: 'What are the expected daily operating hours and required fuel-tank capacity? Is a canopy, ATS, synchronization, or custom exhaust and ventilation design required?',
    ar: 'ما ساعات التشغيل اليومية المتوقعة وسعة خزان الوقود المطلوبة؟ وهل تحتاج إلى كابينة أو ATS أو تزامن أو تصميم خاص للعادم والتهوية؟',
  },
  generatorFeatures: {
    fa: 'برای انتخاب موتور برق، حداکثر صدای قابل قبول چند دسی‌بل است؟ دستگاه باید ثابت باشد یا قابل‌حمل، و استارت آن دستی باشد یا الکتریکی؟',
    en: 'For the generator, what is the maximum acceptable noise level in dB? Should it be stationary or portable, and should it use manual or electric start?',
    ar: 'ما الحد الأقصى المقبول لمستوى الضوضاء بالديسيبل؟ هل يجب أن يكون المولد ثابتاً أم محمولاً، وهل يكون التشغيل يدوياً أم كهربائياً؟',
  },
  variacDuty: {
    fa: 'واریابل به‌صورت دائم کار می‌کند یا مقطعی؟ دقت تنظیم موردنیاز چند درصد است؟',
    en: 'Will the Variac operate continuously or intermittently, and what regulation accuracy is required?',
    ar: 'هل يعمل المحول المتغير بشكل مستمر أم متقطع، وما دقة التنظيم المطلوبة؟',
  },
  solarCapacity: {
    fa: 'ظرفیت تقریبی موردنظر چند کیلووات است و پروژه برای مصرف شخصی است یا نیروگاه؟',
    en: 'What approximate capacity in kW are you targeting, and is this for self-consumption or a power plant?',
    ar: 'ما السعة التقريبية بالكيلوواط وهل المشروع للاستهلاك الذاتي أم لمحطة توليد؟',
  },
  variac: {
    fa: 'ولتاژ ورودی و محدوده ولتاژ خروجی موردنیاز، جریان بار و دقت تنظیم مورد انتظار چقدر است؟',
    en: 'What are the input voltage, required output range, load current and required regulation accuracy?',
    ar: 'ما جهد الدخل ونطاق جهد الخرج المطلوب وتيار الحمل ودقة التنظيم المطلوبة؟',
  },
  protector: {
    fa: 'محافظ را برای یک دستگاه می‌خواهید یا کل مدار؟ هدف فقط قطع برق هنگام ولتاژ نامناسب است یا نوسان پیوسته هم دارید؟',
    en: 'Do you need protection for one device or an entire circuit? Is disconnection during abnormal voltage enough, or do you also have continuous voltage fluctuation?',
    ar: 'هل تحتاج إلى الحماية لجهاز واحد أم لدائرة كاملة؟ هل يكفي فصل التيار عند الجهد غير الطبيعي أم توجد أيضاً تقلبات مستمرة؟',
  },
  summary: {
    fa: 'اطلاعاتی که تا اینجا ثبت کرده‌ام را خلاصه می‌کنم. لطفاً تأیید کنید یا هر مورد نادرست را اصلاح کنید تا تحلیل فنی را ادامه دهیم.',
    en: 'I will summarize the requirements captured so far. Please confirm or correct any item before we proceed with the technical assessment.',
    ar: 'سألخص المتطلبات التي سجلتها حتى الآن. يرجى تأكيدها أو تصحيح أي معلومة قبل متابعة التقييم الفني.',
  },
  expert: {
    fa: 'این درخواست به بررسی کارشناس فنی نیاز دارد. برای ثبت درخواست تماس، می‌توانید فرم اطلاعات تماس را تکمیل کنید.',
    en: 'This request requires review by a technical specialist. You can register your contact details using the request form.',
    ar: 'يتطلب هذا الطلب مراجعة مختص فني. يمكنك تسجيل بيانات الاتصال عبر نموذج الطلب.',
  },
}

export function getNextAdvisorQuestion(
  profile: AdvisorProfile | null,
  locale: AdvisorLocale,
): string | null {
  if (!profile) return null

  if (profile.intent === 'human_expert') return text(locale, questions.expert)

  if (profile.intent === 'power_problem' && !profile.problemSymptom) {
    return text(locale, questions.symptom)
  }

  if (!profile.productCategory) return text(locale, questions.category)

  if (profile.urgency === 'sos') return text(locale, questions.expert)

  if (profile.productCategory === 'ups') {
    if (!profile.application) return text(locale, questions.application)
    if (!profile.technologyPreference) return text(locale, questions.upsTopology)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (profile.phase === 'three' && !profile.threePhaseBalancedConfirmed) return text(locale, questions.threePhase)
    if (!profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.loads)
    if (profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.powerFactor)
    if (profile.totalLoadW && !profile.totalLoadVA) return text(locale, questions.powerFactor)
    if (profile.hasMotorLoads === undefined) return text(locale, questions.motorPresence)
    if (profile.hasMotorLoads && (!profile.projectData?.largestMotorKW || !profile.projectData.startingMethod)) return text(locale, questions.motorDetails)
    if (profile.simultaneousUse !== true && profile.simultaneousUse !== false) return text(locale, questions.simultaneous)
    if (!profile.requiredRuntimeMinutes) return text(locale, questions.runtime)
    if (!profile.batteryCount || !profile.batterySeriesCount || !profile.batteryParallelStrings || !profile.batteryVoltage || !profile.batteryAh || !profile.dcBusVoltage) {
      return text(locale, questions.battery)
    }
    if (!profile.inverterEfficiency || !profile.usableDepthOfDischarge) {
      return text(locale, (profile.modelNumbers?.length ?? 0) > 0 ? questions.expert : questions.batteryTechnical)
    }
  }

  if (profile.productCategory === 'stabilizer') {
    if (!profile.application) return text(locale, questions.application)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (profile.phase === 'three' && !profile.threePhaseBalancedConfirmed) return text(locale, questions.threePhase)
    if (!profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.loads)
    if (profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.powerFactor)
    if (profile.totalLoadW && !profile.totalLoadVA) return text(locale, questions.powerFactor)
    if (!profile.minInputVoltage) return text(locale, questions.minVoltage)
    if (!profile.maxInputVoltage) return text(locale, questions.maxVoltage)
    if (!profile.breakerAmps) return text(locale, questions.breaker)
    if (!profile.technologyPreference) return text(locale, questions.stabilizerTechnology)
    if (profile.hasMotorLoads === undefined) return text(locale, questions.motorPresence)
    if (profile.hasMotorLoads && !profile.projectData?.startingMethod) return text(locale, questions.motorDetails)
    if (profile.simultaneousUse !== true && profile.simultaneousUse !== false) return text(locale, questions.simultaneous)
  }

  if (profile.productCategory === 'generator') {
    if (!profile.application) return text(locale, questions.application)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (!profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.loads)
    if (!profile.projectData?.runtimeHoursPerDay) return text(locale, questions.runtime)
    if (profile.hasMotorLoads === undefined) return text(locale, questions.motorPresence)
    if (profile.hasMotorLoads && (!profile.projectData?.largestMotorKW || !profile.projectData.startingMethod)) return text(locale, questions.motorDetails)
    if (
      profile.projectData?.noiseLimitDB === null ||
      profile.projectData?.noiseLimitDB === undefined ||
      profile.projectData?.portable === null ||
      profile.projectData?.portable === undefined ||
      profile.projectData?.electricStart === null ||
      profile.projectData?.electricStart === undefined
    ) return text(locale, questions.generatorFeatures)
  }

  if (profile.productCategory === 'solar') {
    if (!profile.projectData?.objective) return text(locale, questions.solarObjective)
    if (!profile.city) return text(locale, questions.solarSite)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (!profile.projectData?.monthlyConsumptionKWh && !profile.projectData?.dailyConsumptionKWh) return text(locale, questions.solarConsumption)
    if (!profile.projectData?.siteAreaSqm || !profile.projectData.roofType || !profile.projectData.shading) return text(locale, questions.solarSite)
    const solarObjective = (profile.projectData.objective || '').toLowerCase()
    const offGrid = solarObjective.includes('off-grid') || solarObjective.includes('off grid') || solarObjective.includes('مستقل')
    if (!profile.projectData.projectCapacityKW) return text(locale, questions.solarCapacity)
    if (offGrid && !profile.projectData.backupAutonomyDays) return text(locale, questions.solarAutonomy)
    if (offGrid && (!profile.batteryCount || !profile.batteryVoltage || !profile.batteryAh)) return text(locale, questions.solarBattery)
  }

  if (profile.productCategory === 'diesel_project') {
    if (!profile.projectData?.projectType || (!profile.totalLoadVA && !profile.totalLoadW && !profile.loads.length)) return text(locale, questions.dieselProject)
    if (profile.loads.length && !profile.totalLoadVA && !profile.totalLoadW) return text(locale, questions.powerFactor)
    if (profile.totalLoadW && !profile.totalLoadVA) return text(locale, questions.powerFactor)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (profile.hasMotorLoads === undefined) return text(locale, questions.motorPresence)
    if (profile.hasMotorLoads && (!profile.projectData.largestMotorKW || !profile.projectData.startingMethod)) return text(locale, questions.largestMotor)
    if (profile.projectData.altitudeMeters === null || profile.projectData.altitudeMeters === undefined || profile.projectData.ambientTemperatureC === null || profile.projectData.ambientTemperatureC === undefined || profile.projectData.noiseLimitDB === null || profile.projectData.noiseLimitDB === undefined) return text(locale, questions.projectConditions)
    if (
      !profile.projectData.runtimeHoursPerDay ||
      profile.projectData.fuelTankCapacityLiters === null ||
      profile.projectData.fuelTankCapacityLiters === undefined ||
      !profile.projectData.exhaustNotes ||
      !profile.projectData.ventilationNotes ||
      profile.projectData.canopy === null ||
      profile.projectData.atsRequired === null ||
      profile.projectData.synchronizationRequired === null
    ) return text(locale, questions.dieselOptions)
  }

  if (profile.productCategory === 'variac') {
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (profile.phase === 'three' && !profile.threePhaseBalancedConfirmed) return text(locale, questions.threePhase)
    if (
      !profile.projectData?.inputVoltage ||
      !profile.projectData.outputVoltageMin ||
      !profile.projectData.outputVoltageMax ||
      !profile.projectData.currentAmps
    ) return text(locale, questions.variac)
    if (!profile.projectData.duty || !profile.projectData.accuracyPercent) return text(locale, questions.variacDuty)
  }

  if (profile.productCategory === 'protector') {
    if (!profile.problemSymptom) return text(locale, questions.protector)
    if (profile.phase === 'unknown') return text(locale, questions.phase)
    if (!profile.measuredLoadCurrentAmps) return text(locale, questions.protectorCurrent)
    if (!profile.breakerAmps) return text(locale, questions.breaker)
  }

  if (profile.engineerReviewReasons.length) return text(locale, questions.expert)

  if (profile.phase === 'unknown') return text(locale, questions.phase)
  if (!profile.confirmedByCustomer) return text(locale, questions.summary)
  if (profile.intent === 'price_quote' && !profile.budget) return text(locale, questions.budget)
  if (profile.purchaseTimeframe === 'unknown') return text(locale, questions.timeframe)
  if (profile.urgency === 'unknown') return text(locale, questions.urgency)

  return null
}
