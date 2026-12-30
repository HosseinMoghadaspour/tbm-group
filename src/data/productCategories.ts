import type { Locale } from '@/i18n/routing'

export type ProductCapacities = { value: string }[]

export type ProductSeries = {
  title: string
  capacities?: ProductCapacities
}

export type ProductTable = {
  columns?: { label: string }[]
  rows?: { cells?: { value: string }[] }[]
}

export type ProductCategory = {
  title: string
  description?: string
  capacities?: ProductCapacities
  series?: ProductSeries[]
  table?: ProductTable
}

export type ProductGroup = {
  title: string
  description?: string
  icon?: 'stabilizer' | 'ups' | 'generator' | 'project' | 'solar' | 'panel' | 'none'
  image?: string
  categories?: ProductCategory[]
}

const va = (values: string[]): ProductCapacities => values.map((value) => ({ value }))

const singlePhaseStabilizer = ['2000VA', '3000VA', '3500VA', '5000VA', '6000VA', '8000VA', '10000VA', '12000VA', '15000VA', '18000VA', '20000VA', '25000VA', '30000VA']
const threePhaseStabilizer = ['20KVA', '30KVA', '45KVA', '60KVA', '90KVA', '100KVA', '120KVA', '150KVA', '160KVA', '200KVA', '250KVA', '300KVA', '330KVA', '350KVA', '400KVA', '450KVA', '500KVA', '600KVA', '700KVA', '800KVA', '900KVA', '1000KVA']
const singlePhaseUps = ['1200VA', '2000VA', '3000VA', '6000VA', '8000VA', '10000VA']
const threePhaseUps = ['10KVA', '20KVA', '30KVA', '40KVA', '60KVA', '80KVA', '100KVA', '120KVA', '160KVA', '200KVA', '250KVA', '300KVA']
const generatorVa = ['1000VA', '2000VA', '3000VA', '6000VA', '8000VA', '10000VA', '12000VA']
const generatorKw = ['120kW', '160kW', '200kW', '250kW', '300kW', '400kW', '500kW', '600kW', '750kW', '800kW', '1000kW']

const cumminsRows = [
  ['120kW', '6BTAS.9-G6', 'Stamford UC1274C'],
  ['160kW', '6CTAAB.3-G2', 'Stamford UC1274D'],
  ['200kW', '6LTAAB.9-G3', 'Stamford UC1274E'],
  ['250kW', 'NTA855-GA', 'Stamford HC1444C'],
  ['300kW', 'NTA855-G2A', 'Stamford HC1444D'],
  ['400kW', 'KTA19-G3A', 'Stamford HC1544C'],
  ['550kW', 'KTA19-G6', 'Stamford HC1544E'],
  ['600kW', 'KTA38-G2', 'Stamford HC1544F'],
  ['800kW', 'KTA38-G5', 'Stamford HC1544H'],
  ['1000kW', 'KTA38-G9', 'Stamford P734F1'],
  ['1500kW', 'KTA50-G3', 'Stamford P734E'],
  ['2000kW', 'QSK60-G4', 'Stamford P1734F'],
  ['2500kW', 'QSK78-G18', 'Stamford UC880L1D'],
]

const volvoRows = [
  ['120kW', 'TADS31GE', 'Stamford UC1274C'],
  ['160kW', 'TADS32GE', 'Stamford UC1274D'],
  ['200kW', 'TAD733GE', 'Stamford UC1274E'],
  ['250kW', 'TAD734GE', 'Stamford HC1444C'],
  ['300kW', 'TAD941GE', 'Stamford HC1444D'],
  ['400kW', 'TAD1341GE', 'Stamford HC1544C'],
  ['550kW', 'TAD1344GE', 'Stamford HC1544D'],
  ['600kW', 'TAD1641GE', 'Stamford HC1544E'],
  ['800kW', 'TWD1643GE', 'Stamford HC1544F'],
  ['1000kW', 'TWD1644GE', 'Stamford HC1544E'],
  ['1500kW', 'custom', 'Stamford P734E'],
  ['2000kW', 'combined', 'Stamford custom'],
  ['2500kW', 'combined', 'Stamford custom'],
]

type TaxonomyLabels = {
  stabilizer: string
  stabilizerDescription: string
  singlePhase: string
  threePhase: string
  relay: string
  servo: string
  static: string
  hybrid: string
  ups: string
  upsDescription: string
  upsOnline: string
  upsLineInteractive: string
  generator: string
  generatorDescription: string
  cumminsDescription: string
  volvoDescription: string
  project: string
  projectDescription: string
  dieselGenerator: string
  dieselGeneratorDescription: string
  solarSystem: string
  solarPump: string
  solarPanel: string
  power: string
  engine: string
  alternator: string
  custom: string
  combined: string
  stamfordCustom: string
}

const labelsByLocale: Record<Locale, TaxonomyLabels> = {
  fa: {
    stabilizer: 'استابلایزر',
    stabilizerDescription: 'تثبیت ولتاژ برای مصارف تک‌فاز و سه‌فاز صنعتی و تجاری.',
    singlePhase: 'تک‌فاز',
    threePhase: 'سه‌فاز',
    relay: 'رله',
    servo: 'سرووموتور',
    static: 'استاتیک',
    hybrid: 'هایبرید',
    ups: 'UPS',
    upsDescription: 'تأمین برق پشتیبان بدون وقفه برای بارهای حساس.',
    upsOnline: 'UPS ONLINE',
    upsLineInteractive: 'UPS LINE INTERACTIVE',
    generator: 'موتور برق',
    generatorDescription: 'ژنراتورهای قابل حمل و صنعتی برای تأمین برق مستقل.',
    cumminsDescription: 'ژنراتورهای صنعتی کامینز با آلترناتور استمفورد.',
    volvoDescription: 'ژنراتورهای صنعتی ولوو با آلترناتور استمفورد.',
    project: 'محصولات پروژه‌محور',
    projectDescription: 'راهکارهای تأمین برق برای پروژه‌های صنعتی و خورشیدی.',
    dieselGenerator: 'دیزل ژنراتور',
    dieselGeneratorDescription: 'انتخاب ژنراتور بر اساس توان، نوع بار و شرایط پروژه.',
    solarSystem: 'سیستم خورشیدی',
    solarPump: 'پمپ خورشیدی',
    solarPanel: 'پنل خورشیدی',
    power: 'توان',
    engine: 'مدل موتور',
    alternator: 'مدل آلترناتور',
    custom: 'سفارشی',
    combined: 'قرارداد ترکیبی',
    stamfordCustom: 'Stamford سفارشی',
  },
  en: {
    stabilizer: 'Voltage stabilizers',
    stabilizerDescription: 'Voltage stabilization for single-phase and three-phase industrial and commercial applications.',
    singlePhase: 'Single phase',
    threePhase: 'Three phase',
    relay: 'Relay',
    servo: 'Servo motor',
    static: 'Static',
    hybrid: 'Hybrid',
    ups: 'UPS',
    upsDescription: 'Uninterruptible backup power for sensitive loads.',
    upsOnline: 'UPS ONLINE',
    upsLineInteractive: 'UPS LINE INTERACTIVE',
    generator: 'Generator sets',
    generatorDescription: 'Portable and industrial generators for independent power supply.',
    cumminsDescription: 'Industrial Cummins generators with Stamford alternators.',
    volvoDescription: 'Industrial Volvo generators with Stamford alternators.',
    project: 'Project-based products',
    projectDescription: 'Power supply solutions for industrial and solar projects.',
    dieselGenerator: 'Diesel generator',
    dieselGeneratorDescription: 'Generator selection based on capacity, load type and project conditions.',
    solarSystem: 'Solar system',
    solarPump: 'Solar pump',
    solarPanel: 'Solar panels',
    power: 'Power',
    engine: 'Engine model',
    alternator: 'Alternator model',
    custom: 'Custom',
    combined: 'Combined contract',
    stamfordCustom: 'Stamford custom',
  },
  ar: {
    stabilizer: 'مثبتات الجهد',
    stabilizerDescription: 'تثبيت الجهد للتطبيقات الصناعية والتجارية أحادية وثلاثية الطور.',
    singlePhase: 'أحادي الطور',
    threePhase: 'ثلاثي الطور',
    relay: 'ريليه',
    servo: 'سيرفو موتور',
    static: 'استاتيكي',
    hybrid: 'هجين',
    ups: 'UPS',
    upsDescription: 'طاقة احتياطية غير منقطعة للأحمال الحساسة.',
    upsOnline: 'UPS ONLINE',
    upsLineInteractive: 'UPS LINE INTERACTIVE',
    generator: 'مولدات الكهرباء',
    generatorDescription: 'مولدات محمولة وصناعية لتوفير طاقة مستقلة.',
    cumminsDescription: 'مولدات كامينز الصناعية مع مولدات ستامفورد.',
    volvoDescription: 'مولدات فولفو الصناعية مع مولدات ستامفورد.',
    project: 'منتجات المشاريع',
    projectDescription: 'حلول توفير الطاقة للمشاريع الصناعية والشمسية.',
    dieselGenerator: 'مولد الديزل',
    dieselGeneratorDescription: 'اختيار المولد وفق القدرة ونوع الحمل وظروف المشروع.',
    solarSystem: 'النظام الشمسي',
    solarPump: 'مضخة شمسية',
    solarPanel: 'اللوح الشمسي',
    power: 'القدرة',
    engine: 'طراز المحرك',
    alternator: 'طراز المولد',
    custom: 'مخصص',
    combined: 'عقد مشترك',
    stamfordCustom: 'Stamford مخصص',
  },
}

const generatorTable = (rows: string[][], labels: TaxonomyLabels): ProductTable => {
  const mapCell = (value: string): string => {
    if (value === 'custom') return labels.custom
    if (value === 'combined') return labels.combined
    if (value === 'Stamford custom') return labels.stamfordCustom
    return value
  }
  return {
    columns: [{ label: labels.power }, { label: labels.engine }, { label: labels.alternator }],
    rows: rows.map((row) => ({ cells: row.map((value) => ({ value: mapCell(value) })) })),
  }
}

const buildGroups = (labels: TaxonomyLabels): ProductGroup[] => [
  {
    title: labels.stabilizer,
    icon: 'stabilizer',
    image: '/images/tbm/stabilizer-hybrid.webp',
    description: labels.stabilizerDescription,
    categories: [
      {
        title: labels.singlePhase,
        series: [
          { title: labels.relay, capacities: va(singlePhaseStabilizer) },
          { title: labels.servo, capacities: va(singlePhaseStabilizer) },
          { title: labels.static, capacities: va(singlePhaseStabilizer) },
          { title: labels.hybrid, capacities: va(singlePhaseStabilizer) },
        ],
      },
      {
        title: labels.threePhase,
        series: [
          { title: labels.static, capacities: va(threePhaseStabilizer) },
          { title: labels.servo, capacities: va(threePhaseStabilizer) },
        ],
      },
    ],
  },
  {
    title: labels.ups,
    icon: 'ups',
    image: '/images/tbm/ups-online.webp',
    description: labels.upsDescription,
    categories: [
      {
        title: labels.upsOnline,
        series: [
          { title: labels.singlePhase, capacities: va(singlePhaseUps) },
          { title: labels.threePhase, capacities: va(threePhaseUps) },
        ],
      },
      {
        title: labels.upsLineInteractive,
        capacities: va(singlePhaseUps),
      },
    ],
  },
  {
    title: labels.generator,
    icon: 'generator',
    image: '/images/tbm/generator-diesel.webp',
    description: labels.generatorDescription,
    categories: [
      {
        title: 'HONDA',
        capacities: va(generatorVa),
      },
      {
        title: 'SENCI',
        capacities: va(generatorVa),
      },
      {
        title: 'Stamford + Cummins',
        description: labels.cumminsDescription,
        table: generatorTable(cumminsRows, labels),
      },
      {
        title: 'Stamford + Volvo',
        description: labels.volvoDescription,
        table: generatorTable(volvoRows, labels),
      },
    ],
  },
  {
    title: labels.project,
    icon: 'project',
    image: '/images/tbm/solar-farm.webp',
    description: labels.projectDescription,
    categories: [
      {
        title: labels.dieselGenerator,
        description: labels.dieselGeneratorDescription,
        capacities: va(generatorKw),
      },
      {
        title: labels.solarSystem,
        series: [
          { title: 'On Grid', capacities: va(['20kW', '500kW']) },
          { title: 'Off Grid', capacities: va(['20kW', '500kW']) },
          { title: labels.solarPump, capacities: va(['20kW', '500kW']) },
        ],
      },
      {
        title: labels.solarPanel,
        series: [
          { title: 'LONGi', capacities: va(['Hi-MO 7', 'Hi-MO X6']) },
          { title: 'Trina Solar', capacities: va(['Vertex N', 'Vertex S+']) },
        ],
      },
    ],
  },
]

/**
 * Default product taxonomy transcribed from the approved TBM category chart.
 * Exact generator engine/alternator model codes are intentionally omitted; they
 * can be entered in Admin → Product categories without inventing specifications.
 */
export const defaultProductCategoriesByLocale: Record<Locale, { groups: ProductGroup[] }> = {
  fa: { groups: buildGroups(labelsByLocale.fa) },
  en: { groups: buildGroups(labelsByLocale.en) },
  ar: { groups: buildGroups(labelsByLocale.ar) },
}

export const defaultProductCategories: { groups: ProductGroup[] } = defaultProductCategoriesByLocale.fa

/** Persian-specific letters that should never appear in English/Arabic CMS copy. */
const PERSIAN_MARKERS = /[\u06A9\u06CC\u067E\u0686\u0698\u06AF]/
const ARABIC_SCRIPT = /[\u0600-\u06FF]/

const cleanLocalizedText = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text ? text : null
}

export const isLocalizedTaxonomyText = (value: unknown, locale: Locale): boolean => {
  const text = cleanLocalizedText(value)
  if (!text) return false
  if (locale === 'fa') return true
  if (PERSIAN_MARKERS.test(text)) return false
  if (locale === 'en') return !ARABIC_SCRIPT.test(text)
  // Arabic page titles/intros are expected to contain Arabic script; model
  // names alone are not a translated heading.
  return ARABIC_SCRIPT.test(text)
}

const collectGroupTexts = (group: ProductGroup): string[] => {
  const texts: string[] = []
  const push = (value: unknown) => {
    const text = cleanLocalizedText(value)
    if (text) texts.push(text)
  }
  push(group.title)
  push(group.description)
  for (const category of group.categories ?? []) {
    push(category.title)
    push(category.description)
    for (const series of category.series ?? []) push(series.title)
    for (const column of category.table?.columns ?? []) push(column.label)
  }
  return texts
}

const validateGroupText = (group: ProductGroup, locale: Locale): { valid: boolean; texts: string[] } => {
  if (!cleanLocalizedText(group.title)) return { valid: false, texts: [] }
  if (!Array.isArray(group.categories) || !group.categories.length) {
    return { valid: false, texts: [] }
  }
  for (const category of group.categories) {
    if (!cleanLocalizedText(category.title)) return { valid: false, texts: [] }
  }
  const texts = collectGroupTexts(group)
  if (locale !== 'fa') {
    if (texts.some((text) => PERSIAN_MARKERS.test(text))) return { valid: false, texts }
    if (locale === 'en' && texts.some((text) => ARABIC_SCRIPT.test(text))) {
      return { valid: false, texts }
    }
  }
  return { valid: true, texts }
}

/**
 * Checks whether a CMS taxonomy has real copy for the requested locale instead
 * of falling back to the Persian default. Pages use this to decide whether to
 * render the managed taxonomy or the localized bundled default.
 */
export const hasLocalizedProductTaxonomy = (
  groups: ProductGroup[] | null | undefined,
  locale: Locale,
): groups is ProductGroup[] => {
  if (!Array.isArray(groups) || !groups.length) return false
  const allTexts: string[] = []
  for (const group of groups) {
    const result = validateGroupText(group, locale)
    if (!result.valid) return false
    allTexts.push(...result.texts)
  }
  if (locale === 'ar') {
    const arabicTexts = allTexts.filter((text) => ARABIC_SCRIPT.test(text) && !PERSIAN_MARKERS.test(text))
    if (!arabicTexts.length) return false
  }
  return true
}
