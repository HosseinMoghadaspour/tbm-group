import Image from 'next/image'
import type { ComponentType } from 'react'
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpLeft,
  BatteryCharging,
  CheckCircle2,
  CircuitBoard,
  ClipboardCheck,
  Clock3,
  Factory,
  Gauge,
  Headphones,
  Layers,
  PackageCheck,
  PhoneCall,
  Power,
  ShieldCheck,
  Sun,
  Truck,
  UserRound,
  Wrench,
  Zap,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { supportHours } from '@/data/support'
import { marketingPages, type MarketingPageData } from '@/data/marketing'
import type { ProductGroup } from '@/data/productCategories'
import { buildProductDialogData } from '@/data/productKnowledge'
import { ProductDialogTrigger } from '@/components/ProductDialog/ProductDialogTrigger'
import { getServerSideURL } from '@/utilities/getURL'
import { ServiceRequestForm } from './ServiceRequestForm'
import styles from './ReferencePages.module.css'

type CatalogNode = {
  title: string
  items?: string[]
  children?: CatalogNode[]
  rows?: string[][]
  headers?: string[]
  note?: string
}

type CatalogTable = {
  title: string
  headers: string[]
  rows: string[][]
}

type CatalogFamily = {
  id: string
  title: string
  icon: ComponentType<{ size?: number; strokeWidth?: number }>
  groupIcon?: string
  image: string
  branches: CatalogNode[]
  tables?: CatalogTable[]
}

const catalogText = {
  fa: {
    eyebrow: 'گروه صنعتی TBM',
    title: 'دسته‌بندی محصولات',
    intro: 'نمایش گرافیکی ساختار جامع و زیرشاخه‌های محصولات',
    hint: 'محصولات هر گروه به‌صورت دسته‌بندی‌شده نمایش داده شده است',
    benefits: [
      ['تحویل سریع', 'ارسال به سراسر ایران'],
      ['پشتیبانی تخصصی', 'پاسخ‌گویی سریع و همراهی فنی'],
      ['گارانتی معتبر', 'ضمانت اصالت و کیفیت'],
      ['مشاوره تخصصی', 'انتخاب هوشمندانه متناسب با نیاز'],
    ],
    project: 'محصولات سفارشی پروژه‌ها',
    motor: 'موتور برق (ژنراتور)',
    ups: 'UPS',
    stabilizer: 'استابلایزر',
    subProjects: 'دیزل ژنراتور صنعتی سفارشی',
    gensetProjects: 'پروژه‌های دیزل ژنراتور',
    solarProjects: 'پمپ‌های خورشیدی',
    singlePhase: 'تک‌فاز',
    threePhase: 'سه‌فاز',
    online: 'UPS آنلاین (برق پایدار و بدون وقفه)',
    lineInteractive: 'UPS لاین اینتراکتیو (برق پشتیبان اقتصادی)',
    capacities: 'ظرفیت‌های قابل ارائه',
    brands: 'برندهای محصولات',
    power: 'توان',
    engine: 'مدل موتور',
    alternator: 'مدل آلترناتور',
    tablesTitle: 'جدول مدل‌های ژنراتور',
    relay: 'رله‌ای',
    servoMotor: 'سرووموتوری',
    static: 'استاتیک',
    hybrid: 'هایبرید',
    onGrid: 'متصل به شبکه (On Grid)',
    offGrid: 'مستقل از شبکه (Off Grid)',
    generalConverters: 'مبدل‌های عمومی',
    solarInverter: 'اینورتر خورشیدی',
    solarBrands: 'برندهای محصولات خورشیدی',
    faqTitle: 'پرسش‌های متداول درباره محصولات TBM',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP',
    title: 'Product categories',
    intro: 'A visual map of TBM products, families and sub-categories',
    hint: 'Explore the product families and their available sub-categories',
    benefits: [
      ['Fast delivery', 'Shipping across Iran'],
      ['Expert support', 'Technical assistance when you need it'],
      ['Reliable warranty', 'Product authenticity and quality'],
      ['Technical advice', 'Selection based on actual requirements'],
    ],
    project: 'Project-based products',
    motor: 'Generator sets',
    ups: 'UPS systems',
    stabilizer: 'Voltage stabilizers',
    subProjects: 'Custom industrial diesel',
    gensetProjects: 'Diesel generator projects',
    solarProjects: 'Solar pumps',
    singlePhase: 'Single phase',
    threePhase: 'Three phase',
    online: 'UPS ONLINE',
    lineInteractive: 'UPS LINE INTERACTIVE',
    capacities: 'Available capacities',
    brands: 'Product brands',
    power: 'Power',
    engine: 'Engine model',
    alternator: 'Alternator model',
    tablesTitle: 'Generator model tables',
    relay: 'Relay',
    servoMotor: 'Servo motor',
    static: 'Static',
    hybrid: 'Hybrid',
    onGrid: 'On Grid',
    offGrid: 'Off Grid',
    generalConverters: 'General converters',
    solarInverter: 'Solar inverter',
    solarBrands: 'Solar product brands',
    faqTitle: 'Frequently asked questions about TBM products',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية',
    title: 'تصنيفات المنتجات',
    intro: 'عرض مرئي للمنتجات والفئات والفئات الفرعية',
    hint: 'استكشف مجموعات المنتجات والفئات الفرعية المتاحة',
    benefits: [
      ['تسليم سريع', 'الشحن إلى جميع أنحاء إيران'],
      ['دعم متخصص', 'مساعدة فنية سريعة'],
      ['ضمان موثوق', 'ضمان الأصالة والجودة'],
      ['استشارة فنية', 'اختيار مناسب للاحتياج الفعلي'],
    ],
    project: 'منتجات المشاريع',
    motor: 'مولدات كهربائية',
    ups: 'أنظمة UPS',
    stabilizer: 'مثبتات الجهد',
    subProjects: 'مولدات صناعية حسب الطلب',
    gensetProjects: 'مشاريع مولدات الديزل',
    solarProjects: 'مضخات الطاقة الشمسية',
    singlePhase: 'أحادي الطور',
    threePhase: 'ثلاثي الطور',
    online: 'UPS ONLINE',
    lineInteractive: 'UPS LINE INTERACTIVE',
    capacities: 'السعات المتاحة',
    brands: 'علامات المنتجات',
    power: 'القدرة',
    engine: 'طراز المحرك',
    alternator: 'طراز المولد',
    tablesTitle: 'جداول موديلات المولدات',
    relay: 'ريليه',
    servoMotor: 'سيرفو موتور',
    static: 'استاتيكي',
    hybrid: 'هجين',
    onGrid: 'متصل بالشبكة (On Grid)',
    offGrid: 'مستقل عن الشبكة (Off Grid)',
    generalConverters: 'المحولات العامة',
    solarInverter: 'العاكس الشمسي',
    solarBrands: 'علامات المنتجات الشمسية',
    faqTitle: 'الأسئلة الشائعة حول منتجات TBM',
  },
} satisfies Record<Locale, Record<string, string | string[][]>>

const catalogSupportCopy = {
  fa: {
    title: 'برای انتخاب مدل و ظرفیت مناسب مشاوره بگیرید',
    text: 'کارشناسان TBM برای مشاوره فنی، استعلام قیمت و تأیید ظرفیت در کنار شما هستند.',
    cta: 'ثبت درخواست مشاوره',
  },
  en: {
    title: 'Get advice on the right model and capacity',
    text: 'TBM specialists help with technical consultation, quotations and capacity checks.',
    cta: 'Submit a consultation request',
  },
  ar: {
    title: 'احصلوا على استشارة لاختيار الطراز والسعة المناسبين',
    text: 'متخصصو TBM جاهزون للاستشارة الفنية وعروض الأسعار وتأكيد السعة.',
    cta: 'تسجيل طلب استشارة',
  },
} satisfies Record<Locale, { title: string; text: string; cta: string }>

const capacitiesVA = ['1000VA', '2000VA', '3000VA', '6000VA', '8000VA', '10000VA', '12000VA']
const capacitiesKVA = ['10kVA', '15kVA', '20kVA', '30kVA', '40kVA', '50kVA', '60kVA']

const projectRows = [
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
  ['1500kW', 'سفارشی', 'Stamford P734E'],
  ['2000kW', 'قرارداد ترکیبی', 'Stamford سفارشی'],
  ['2500kW', 'قرارداد ترکیبی', 'Stamford سفارشی'],
]

function Capacities({ items }: { items: string[] }) {
  return (
    <ul className={styles.capacityList}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function CatalogNodeView({
  node,
  depth = 0,
  locale,
  family,
}: {
  node: CatalogNode
  depth?: number
  locale?: Locale
  family?: CatalogFamily
}) {
  const content = (
    <>
      <h3>{node.title}</h3>
      {node.note && <p className={styles.nodeNote}>{node.note}</p>}
      {node.headers && node.rows && (
        <div className={styles.tableWrap}>
          <table className={styles.catalogTable}>
            <thead><tr>{node.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
            <tbody>
              {node.rows.map((row, index) => (
                <tr key={node.title + index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {node.items && <Capacities items={node.items} />}
      {node.children && (
        <div className={styles.nestedGrid}>
          {node.children.map((child) => (
            <CatalogNodeView key={child.title} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </>
  )

  if (depth === 0 && locale && family) {
    const dialogData = buildProductDialogData({
      id: `${family.id}-${node.title}`,
      locale,
      title: node.title,
      groupTitle: family.title,
      groupIcon: family.groupIcon,
      groupImage: family.image,
      description: node.note,
      capacities: node.items,
      series: node.children
        ?.filter((child) => child.items?.length)
        .map((child) => ({ title: child.title, items: child.items ?? [] })),
      table:
        node.headers && node.rows ? { headers: node.headers, rows: node.rows } : undefined,
    })

    return (
      <ProductDialogTrigger className={styles.branchNode} data={dialogData} locale={locale}>
        {content}
      </ProductDialogTrigger>
    )
  }

  return <div className={depth === 0 ? styles.branchNode : styles.nestedNode}>{content}</div>
}

const generatorRowLabels = {
  fa: { custom: 'سفارشی', combined: 'قرارداد ترکیبی', stamfordCustom: 'Stamford سفارشی' },
  en: { custom: 'Custom', combined: 'Combined contract', stamfordCustom: 'Stamford custom' },
  ar: { custom: 'مخصص', combined: 'عقد مشترك', stamfordCustom: 'Stamford مخصص' },
} satisfies Record<Locale, { custom: string; combined: string; stamfordCustom: string }>

const localizeGeneratorRows = (locale: Locale, rows: string[][]): string[][] => {
  const labels = generatorRowLabels[locale] ?? generatorRowLabels.fa
  return rows.map((row) =>
    row.map((cell) => {
      if (cell === 'سفارشی') return labels.custom
      if (cell === 'قرارداد ترکیبی') return labels.combined
      if (cell === 'Stamford سفارشی') return labels.stamfordCustom
      return cell
    }),
  )
}

function buildCatalog(locale: Locale, data: MarketingPageData, copy: typeof catalogText.fa): CatalogFamily[] {
  const motorBrands = [
    { title: 'HONDA', items: capacitiesVA },
    { title: 'SENCI', items: capacitiesVA },
  ]
  const upsChildren: CatalogNode[] = [
    {
      title: copy.online,
      children: [
        { title: copy.singlePhase, items: ['1200VA', '2000VA', '3000VA', '6000VA', '8000VA', '10000VA', '12000VA', '16000VA'] },
        { title: copy.threePhase, items: ['10kVA', '20kVA', '30kVA', '40kVA', '60kVA', '80kVA', '100kVA', '120kVA', '160kVA', '200kVA', '250kVA', '300kVA'] },
      ],
    },
    {
      title: copy.lineInteractive,
      children: [
        { title: copy.singlePhase, items: ['1200VA', '2000VA', '3000VA', '6000VA', '8000VA', '10000VA'] },
        { title: copy.threePhase, items: ['10kVA', '20kVA', '30kVA', '40kVA', '60kVA'] },
      ],
    },
  ]
  const stabilizerThreePhase = ['2000VA', '3000VA', '3500VA', '6000VA', '8000VA', '10000VA', '12000VA', '15000VA', '18000VA', '20000VA', '25000VA', '30000VA']
  const stabilizerSinglePhase = ['20kVA', '30kVA', '45kVA', '60kVA', '90kVA', '100kVA', '120kVA', '150kVA', '160kVA', '200kVA', '250kVA', '300kVA', '330kVA', '400kVA', '450kVA', '500kVA', '600kVA', '700kVA', '800kVA', '900kVA', '1000kVA']
  const stabilizerChildren: CatalogNode[] = [
    {
      title: copy.threePhase,
      children: [
        { title: copy.relay, items: stabilizerThreePhase },
        { title: copy.servoMotor, items: stabilizerThreePhase },
        { title: copy.static, items: stabilizerThreePhase },
        { title: copy.hybrid, items: stabilizerThreePhase },
      ],
    },
    {
      title: copy.singlePhase,
      children: [
        { title: copy.static, items: stabilizerSinglePhase },
        { title: copy.servoMotor, items: stabilizerSinglePhase },
      ],
    },
  ]

  return [
    {
      id: 'project',
      title: copy.project,
      icon: Factory,
      groupIcon: 'project',
      image: marketingPages[locale].projects.image,
      branches: [
        { title: copy.subProjects, items: capacitiesKVA },
        {
          title: copy.gensetProjects,
          children: [
            {
              title: 'Stamford + Cummins',
              headers: [copy.power, copy.engine, copy.alternator],
              rows: localizeGeneratorRows(locale, projectRows),
            },
            {
              title: 'Stamford + Volvo',
              headers: [copy.power, copy.engine, copy.alternator],
              rows: localizeGeneratorRows(locale, volvoRows),
            },
          ],
        },
        {
          title: copy.solarProjects,
          children: [
            {
              title: copy.onGrid,
              children: [
                { title: copy.generalConverters, note: '20kW' },
                { title: copy.solarInverter, note: '500kW' },
              ],
            },
            {
              title: copy.offGrid,
              children: [
                { title: copy.generalConverters, note: '20kW' },
                { title: copy.solarInverter, note: '500kW' },
              ],
            },
          ],
        },
        {
          title: copy.solarBrands,
          note: 'LONGi Solar · Hi-MO 7 / Hi-MO X6 · Trina Solar · Vertex N / Vertex S+',
        },
      ],
    },
    {
      id: 'motor',
      title: copy.motor,
      icon: Power,
      groupIcon: 'generator',
      image: marketingPages[locale].products.cards[6]?.image || data.image,
      branches: motorBrands.map((brand) => ({ title: brand.title, items: brand.items })),
    },
    {
      id: 'ups',
      title: copy.ups,
      icon: BatteryCharging,
      groupIcon: 'ups',
      image: data.cards[4]?.image || data.image,
      branches: upsChildren,
    },
    {
      id: 'stabilizer',
      title: copy.stabilizer,
      icon: Gauge,
      groupIcon: 'stabilizer',
      image: data.cards[0]?.image || data.image,
      branches: stabilizerChildren,
    },
  ]
}

function buildTaxonomyFamilies(
  locale: Locale,
  data: MarketingPageData,
  groups: ProductGroup[],
): CatalogFamily[] {
  const icons: Record<string, CatalogFamily['icon']> = {
    stabilizer: Gauge,
    ups: BatteryCharging,
    generator: Power,
    project: Factory,
    solar: Sun,
    panel: Layers,
    none: Layers,
  }
  const images: Record<string, string> = {
    project: '/images/tbm/solar-farm.webp',
    generator: '/images/tbm/generator-diesel.webp',
    ups: '/images/tbm/ups-online.webp',
    stabilizer: '/images/tbm/stabilizer-hybrid.webp',
    solar: '/images/tbm/solar-farm.webp',
    panel: '/images/tbm/panel-room.webp',
    none: '/images/tbm/panel-room.webp',
  }
  const order = ['project', 'generator', 'ups', 'stabilizer', 'solar', 'panel', 'none']
  const ordered = [...groups].sort(
    (a, b) => order.indexOf(a.icon || 'none') - order.indexOf(b.icon || 'none'),
  )

  return ordered.map((group, index) => {
    const iconKey = group.icon || 'none'
    const branches: CatalogNode[] = []
    const tables: CatalogTable[] = []

    for (const category of group.categories ?? []) {
      const title = String(category.title || '')
      const hasTable =
        Boolean(category.table?.columns?.length) && Boolean(category.table?.rows?.length)

      if (hasTable && category.table?.columns && category.table.rows) {
        tables.push({
          title,
          headers: category.table.columns.map((column) => String(column.label || '')),
          rows: category.table.rows.map((row) =>
            (row.cells ?? []).map((cell) => String(cell.value || '')),
          ),
        })
        continue
      }

      const node: CatalogNode = { title }
      if (category.description) node.note = String(category.description)

      if (category.series?.length) {
        node.children = category.series.map((series) => ({
          title: String(series.title || ''),
          items: (series.capacities ?? []).map((item) => String(item.value)),
        }))
      } else if (category.capacities?.length) {
        node.items = category.capacities.map((item) => String(item.value))
      }

      branches.push(node)
    }

    return {
      id: 'managed-' + index,
      title: String(group.title || ''),
      icon: icons[iconKey] || Layers,
      groupIcon: iconKey,
      image: group.image || images[iconKey] || data.image,
      branches,
      ...(tables.length ? { tables } : {}),
    }
  })
}

function buildPageSchema(
  locale: Locale,
  title: string,
  description: string,
  path: string,
  options?: {
    pageType?: 'WebPage' | 'CollectionPage'
    mainEntity?: Record<string, unknown>
    faqs?: { question: string; answer: string }[]
  },
) {
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + path
  const faqs = (options?.faqs ?? []).filter((faq) => Boolean(faq?.question && faq?.answer))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': options?.pageType || 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: title,
        description,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
        ...(options?.mainEntity ? { mainEntity: options.mainEntity } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: title, item: pageUrl },
        ],
      },
      ...(faqs.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': pageUrl + '#faq',
              inLanguage: locale === 'fa' ? 'fa-IR' : locale,
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  }
}

export function ProductCatalogPage({
  locale,
  data,
  taxonomy,
}: {
  locale: Locale
  data: MarketingPageData
  taxonomy?: { title?: string | null; intro?: string | null; groups?: ProductGroup[] | null }
}) {
  const copy = catalogText[locale] ?? catalogText.fa
  const rtl = locale !== 'en'
  const title = taxonomy?.title?.trim() || copy.title
  const intro = taxonomy?.intro?.trim() || copy.intro
  const families =
    taxonomy?.groups?.length ? buildTaxonomyFamilies(locale, data, taxonomy.groups) : buildCatalog(locale, data, copy)
  const referenceTables = families.flatMap((family) =>
    (family.tables ?? []).map((table) => ({ ...table, familyTitle: family.title })),
  )
  const schema = buildPageSchema(locale, title, intro, '/products', {
    pageType: 'CollectionPage',
    mainEntity: {
      '@type': 'ItemList',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: families.length,
      itemListElement: families.map((family, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Thing',
          name: family.title,
          description: family.branches.map((branch) => branch.title).join(', '),
        },
      })),
    },
    faqs: data.faqs,
  })
  const faqs = (data.faqs ?? []).filter((faq) => Boolean(faq?.question && faq?.answer))
  const faqTitle = data.faqTitle || copy.faqTitle
  const icons = [Truck, Headphones, ShieldCheck, UserRound]

  return (
    <main className={styles.catalogPage} dir={rtl ? 'rtl' : 'ltr'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <section className={styles.catalogIntro} data-motion="reveal">
        <DepthDecor variant="both" side="both" className={styles.catalogDecor} />
        <div className={styles.catalogBrand}>
          <span className={styles.catalogBrandHalo} aria-hidden="true" />
          <BrandLogo
            className={styles.catalogBrandLogo}
            width={164}
            height={60}
            priority
            alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
          />
        </div>
        <p className={styles.catalogEyebrow}>{copy.eyebrow}</p>
        <div className={styles.titleRule}><span /><h1>{title}</h1><span /></div>
        <p className={styles.catalogLead}>{intro}</p>
        <div className={styles.catalogHint}><ArrowDownLeft size={15} />{copy.hint}</div>
      </section>

      <section className={styles.catalogTree} aria-label={title} data-motion="depth-stagger" data-motion-tilt="true">
        {families.map((family) => {
          const Icon = family.icon
          return (
            <article className={styles.family} key={family.id}>
              <div className={styles.familyCard}>
                <span className={styles.cardShine} data-shine aria-hidden="true" />
                <span className={styles.familyIcon}><Icon size={28} strokeWidth={1.6} /></span>
                <h2>{family.title}</h2>
                <div className={styles.familyImage}>
                  <Image src={family.image} alt={family.title} fill sizes="(max-width: 700px) 90vw, 25vw" />
                </div>
              </div>
              <div className={styles.familyStem} />
              <div className={styles.branchGrid}>
                {family.branches.map((node) => (
                  <CatalogNodeView key={node.title} node={node} locale={locale} family={family} />
                ))}
              </div>
            </article>
          )
        })}
      </section>

      {referenceTables.length ? (
        <section className={styles.referenceTables} aria-label={copy.tablesTitle}>
          <h2>{copy.tablesTitle}</h2>
          <div className={styles.referenceTablesGrid}>
            {referenceTables.map((table) => (
              <article className={styles.referenceTableBlock} key={table.familyTitle + table.title}>
                <h3>{table.familyTitle} — {table.title}</h3>
                <div className={styles.tableWrap}>
                  <table className={styles.catalogTable}>
                    <thead>
                      <tr>{table.headers.map((header) => <th key={header}>{header}</th>)}</tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className={styles.catalogBenefits}>
        {copy.benefits.map((benefit, index) => {
          const Icon = icons[index]
          return (
            <div className={styles.benefit} key={benefit[0]}>
              <Icon size={38} strokeWidth={1.45} />
              <div><h3>{benefit[0]}</h3><p>{benefit[1]}</p></div>
            </div>
          )
        })}
      </section>

      {faqs.length ? (
        <section className={styles.faqSection} aria-labelledby="products-faq-title">
          <div className={styles.faqHeading}>
            <span className={styles.catalogSupportIcon} aria-hidden="true"><Headphones size={22} /></span>
            <h2 id="products-faq-title">{faqTitle}</h2>
          </div>
          <div className={styles.faqGrid}>
            {faqs.map((faq) => (
              <details className={styles.faqItem} key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className={styles.catalogSupport} data-motion="reveal">
        <div className={styles.catalogSupportHead}>
          <span className={styles.catalogSupportIcon} aria-hidden="true"><Headphones size={22} /></span>
          <div>
            <h2>{catalogSupportCopy[locale].title}</h2>
            <p>{catalogSupportCopy[locale].text}</p>
          </div>
        </div>
        <div className={styles.catalogSupportActions}>
          <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          <Link href="/contact#contact-form" className={styles.catalogSupportLink}>
            {catalogSupportCopy[locale].cta}
            <ArrowUpLeft size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

    </main>
  )
}

const serviceCopy = {
  fa: {
    eyebrow: 'خدمات تخصصی گروه صنعتی تی‌بی‌ام',
    title: 'خدمات گروه صنعتی تی‌بی‌ام',
    intro: 'ارائه خدمات تخصصی، سریع و مطمئن برای کلیه محصولات و پروژه‌ها در تمام مراحل قبل، حین و پس از خرید',
    trust: [
      ['تخصص و تجربه', 'تیم مهندسی مجرب'],
      ['اصالت و کیفیت', 'قطعات اصلی و استاندارد'],
      ['سرعت و دقت', 'پاسخ‌گویی سریع'],
      ['پشتیبانی کامل', 'از مشاوره تا خدمات پس از فروش'],
    ],
    servicesTitle: 'دسته‌بندی خدمات',
    serviceItems: [
      { title: 'UPS', description: 'نصب و راه‌اندازی، سرویس و نگهداری، تعمیرات تخصصی، تأمین قطعات و افزایش زمان پشتیبانی باتری' },
      { title: 'استابلایزر ولتاژ', description: 'نصب و پشتیبانی سریع، سرویس و نگهداری، تعمیرات تخصصی، تأمین قطعات و کالیبراسیون' },
      { title: 'محافظ برق', description: 'نصب و راه‌اندازی، سرویس و بررسی، تعمیرات تخصصی، تأمین قطعات و مشاوره انتخاب محصول' },
      { title: 'موتور برق', description: 'نصب و راه‌اندازی، سرویس دوره‌ای، تعمیرات تخصصی، تأمین قطعات و بازدید و عیب‌یابی' },
      { title: 'سیستم خورشیدی', description: 'طراحی و مشاوره، نصب و راه‌اندازی، سرویس و نگهداری، پایش و مانیتورینگ و توسعه سیستم' },
      { title: 'واریابل صنعتی سفاز', description: 'طراحی و مشاوره، نصب و راه‌اندازی، سرویس و نگهداری، کالیبراسیون و تست و تأمین قطعات' },
    ],
    projectTitle: 'پروژه‌های دیزل ژنراتور',
    projectPoints: ['طراحی و مهندسی', 'تأمین قطعات و لوازم مصرفی', 'تأمین و نصب', 'تعمیرات و اورهال', 'راه‌اندازی و تست', 'قراردادهای نگهداری', 'سرویس و نگهداری', 'مشاوره و بهینه‌سازی مصرف'],
    supportTitle: 'خدمات ویژه و پشتیبانی',
    supportItems: [
      ['مشاوره تخصصی', 'مشاوره قبل از خرید و انتخاب بهترین راهکار'],
      ['بازدید و عیب‌یابی', 'بازدید تخصصی و عیب‌یابی دقیق و حرفه‌ای'],
      ['آموزش و راهنمایی', 'آموزش بهره‌برداری و نکات ایمنی'],
      ['تأمین قطعات اصلی', 'قطعات اورجینال با ضمانت اصالت'],
      ['قراردادهای نگهداری', 'قراردادهای دوره‌ای برای انواع تجهیزات'],
      ['ارتقا و بهینه‌سازی', 'ارتقای سیستم‌های موجود و بهینه‌سازی عملکرد'],
      ['پشتیبانی فنی', 'پاسخ‌گویی شنبه تا پنجشنبه، ۸ تا ۱۷'],
      ['خدمات در محل', 'اعزام کارشناس در محل پروژه'],
    ],
    processTitle: 'فرآیند ارائه خدمات',
    process: [
      ['ثبت درخواست', 'تکمیل فرم یا تماس با ما'],
      ['بررسی و تأیید', 'بررسی توسط کارشناسان'],
      ['برنامه‌ریزی', 'تعیین زمان و نوع خدمات'],
      ['اجرای خدمات', 'انجام توسط تیم متخصص'],
      ['پیگیری و پشتیبانی', 'اطمینان از رضایت مشتری'],
    ],
    requestTitle: 'درخواست خدمات',
    requestIntro: 'برای ثبت درخواست خدمات، لطفاً فرم زیر را تکمیل نمایید.',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP',
    title: 'TBM Industrial Group services',
    intro: 'Specialized, responsive and reliable services for products and projects before, during and after purchase',
    trust: [
      ['Expertise and experience', 'Experienced engineering team'],
      ['Authenticity and quality', 'Original parts and standards'],
      ['Speed and accuracy', 'Responsive service'],
      ['Complete support', 'From advice to after-sales care'],
    ],
    servicesTitle: 'Service categories',
    serviceItems: [
      { title: 'UPS systems', description: 'Installation, commissioning, maintenance, specialist repairs and parts supply' },
      { title: 'Voltage stabilizers', description: 'Installation, maintenance, specialist repairs, calibration and parts supply' },
      { title: 'Power protectors', description: 'Installation, inspection, repairs, spare parts and product selection advice' },
      { title: 'Generator sets', description: 'Installation, routine service, repairs, spare parts and diagnostics' },
      { title: 'Solar systems', description: 'Design advice, installation, maintenance, monitoring and system upgrades' },
      { title: 'Industrial variac', description: 'Design advice, installation, maintenance, calibration and testing' },
    ],
    projectTitle: 'Diesel generator projects',
    projectPoints: ['Design and engineering', 'Parts and consumables', 'Supply and installation', 'Repair and overhaul', 'Commissioning and testing', 'Maintenance contracts', 'Routine service', 'Consulting and efficiency'],
    supportTitle: 'Specialized support services',
    supportItems: [
      ['Technical consultation', 'Advice before purchase and solution selection'],
      ['Inspection and diagnostics', 'Professional on-site inspection and diagnostics'],
      ['Training and guidance', 'Operation training and safety guidance'],
      ['Original spare parts', 'Genuine parts with authenticity assurance'],
      ['Maintenance contracts', 'Scheduled maintenance for equipment'],
      ['Upgrade and optimization', 'Improve existing systems and performance'],
      ['Technical support', 'Saturday–Thursday, 08:00–17:00'],
      ['On-site services', 'Technician dispatch to the project site'],
    ],
    processTitle: 'Our service process',
    process: [
      ['Submit a request', 'Complete the form or call us'],
      ['Review and approval', 'Assessment by our specialists'],
      ['Planning', 'Schedule and service scope'],
      ['Service delivery', 'Work by our technical team'],
      ['Follow-up', 'Customer satisfaction follow-up'],
    ],
    requestTitle: 'Request a service',
    requestIntro: 'Complete the form below to submit your service request.',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية',
    title: 'خدمات مجموعة TBM الصناعية',
    intro: 'خدمات متخصصة وسريعة وموثوقة لجميع المنتجات والمشاريع قبل الشراء وأثناءه وبعده',
    trust: [
      ['الخبرة والتخصص', 'فريق هندسي ذو خبرة'],
      ['الأصالة والجودة', 'قطع أصلية ومعايير معتمدة'],
      ['السرعة والدقة', 'استجابة سريعة'],
      ['دعم متكامل', 'من الاستشارة إلى خدمات ما بعد البيع'],
    ],
    servicesTitle: 'تصنيفات الخدمات',
    serviceItems: [
      { title: 'أنظمة UPS', description: 'التركيب والتشغيل والصيانة والإصلاحات المتخصصة وتوفير القطع' },
      { title: 'مثبتات الجهد', description: 'التركيب والصيانة والإصلاح والمعايرة وتوفير القطع' },
      { title: 'واقيات الكهرباء', description: 'التركيب والفحص والإصلاح والاستشارة لاختيار المنتج' },
      { title: 'المولدات الكهربائية', description: 'التركيب والصيانة الدورية والإصلاح والتشخيص' },
      { title: 'أنظمة الطاقة الشمسية', description: 'التصميم والتركيب والصيانة والمراقبة وتطوير النظام' },
      { title: 'المحول المتغير الصناعي', description: 'الاستشارة والتركيب والصيانة والمعايرة والاختبار' },
    ],
    projectTitle: 'مشاريع مولدات الديزل',
    projectPoints: ['التصميم والهندسة', 'توفير القطع والمواد الاستهلاكية', 'التوريد والتركيب', 'الإصلاح والصيانة الشاملة', 'التشغيل والاختبار', 'عقود الصيانة', 'الخدمة الدورية', 'الاستشارة وتحسين الاستهلاك'],
    supportTitle: 'خدمات الدعم المتخصصة',
    supportItems: [
      ['استشارة فنية', 'المساعدة قبل الشراء واختيار الحل'],
      ['الفحص والتشخيص', 'فحص فني وتشخيص دقيق'],
      ['التدريب والإرشاد', 'التدريب على التشغيل وإرشادات السلامة'],
      ['قطع أصلية', 'قطع أصلية مع ضمان الجودة'],
      ['عقود الصيانة', 'صيانة دورية للمعدات'],
      ['التطوير والتحسين', 'تطوير الأنظمة وتحسين الأداء'],
      ['الدعم الفني', 'السبت–الخميس، 8:00–17:00'],
      ['خدمة في الموقع', 'إرسال الفني إلى موقع المشروع'],
    ],
    processTitle: 'مراحل تقديم الخدمة',
    process: [
      ['تقديم الطلب', 'تعبئة النموذج أو الاتصال بنا'],
      ['المراجعة والتأكيد', 'مراجعة الطلب من قبل المختصين'],
      ['التخطيط', 'تحديد الموعد ونوع الخدمة'],
      ['تنفيذ الخدمة', 'التنفيذ بواسطة الفريق المتخصص'],
      ['المتابعة والدعم', 'التأكد من رضا العميل'],
    ],
    requestTitle: 'طلب خدمة',
    requestIntro: 'يرجى تعبئة النموذج التالي لتسجيل طلب الخدمة.',
  },
} satisfies Record<Locale, {
  eyebrow: string
  title: string
  intro: string
  trust: string[][]
  servicesTitle: string
  serviceItems: { title: string; description: string }[]
  projectTitle: string
  projectPoints: string[]
  supportTitle: string
  supportItems: string[][]
  processTitle: string
  process: string[][]
  requestTitle: string
  requestIntro: string
}>

const supportIcons = [Headphones, Gauge, ClipboardCheck, PackageCheck, CircuitBoard, Zap, PhoneCall, Truck]
const processIcons = [PhoneCall, UserRound, ClipboardCheck, Wrench, CheckCircle2]
const serviceIcons = [BatteryCharging, Gauge, ShieldCheck, Power, Sun, CircuitBoard]

export function ServicesLandingPage({ locale, data }: { locale: Locale; data: MarketingPageData }) {
  const copy = serviceCopy[locale] ?? serviceCopy.fa
  const rtl = locale !== 'en'
  const displayTitle = locale === 'fa' ? copy.title : data.title || copy.title
  const displayIntro = locale === 'fa' ? copy.intro : data.intro || copy.intro
  const schema = buildPageSchema(locale, displayTitle, displayIntro, '/services', {
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: copy.serviceItems.length,
      itemListElement: copy.serviceItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          '@id': getServerSideURL() + '/' + locale + '/services#service-' + (index + 1),
          name: item.title,
          description: item.description,
          serviceType: item.title,
          provider: { '@id': getServerSideURL() + '/#business' },
          areaServed: { '@type': 'Country', name: 'Iran' },
          availableLanguage: ['Persian', 'English', 'Arabic'],
          url: getServerSideURL() + '/' + locale + '/services',
        },
      })),
    },
  })
  const images = [
    marketingPages[locale].products.cards[4]?.image || data.cards[0]?.image || data.image,
    marketingPages[locale].products.cards[0]?.image || data.cards[1]?.image || data.image,
    marketingPages[locale].products.cards[3]?.image || data.cards[2]?.image || data.image,
    marketingPages[locale].products.cards[6]?.image || data.cards[3]?.image || data.image,
    data.cards[1]?.image || data.image,
    marketingPages[locale].products.cards[7]?.image || data.image,
  ]
  const trustIcons = [Headphones, ShieldCheck, Gauge, ClipboardCheck]

  return (
    <main className={styles.servicesPage} dir={rtl ? 'rtl' : 'ltr'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <section className={styles.servicesHero}>
        <Image src={marketingPages[locale].about.image} alt={copy.title} fill priority sizes="100vw" className={styles.servicesHeroImage} />
        <div className={styles.servicesHeroShade} />
        <DepthDecor variant="orbit" className={styles.servicesHeroDecor} />
        <div className={styles.servicesHeroInner}>
          <div className={styles.servicesBrand}>
            <span className={styles.servicesBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.servicesBrandLogo}
              width={160}
              height={59}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <p className={styles.servicesEyebrow}>{copy.eyebrow}</p>
          <h1>{displayTitle}</h1>
          <p>{displayIntro}</p>
          <div className={styles.trustGrid}>
            {copy.trust.map((item, index) => {
              const Icon = trustIcons[index]
              return (
                <div className={styles.trustItem} key={item[0]}>
                  <Icon size={28} strokeWidth={1.5} />
                  <div><strong>{item[0]}</strong><span>{item[1]}</span></div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className={styles.servicesLayout}>
        <aside className={styles.requestAside} id="service-request">
          <div className={styles.requestHeading}>
            <Wrench size={24} />
            <h2>{copy.requestTitle}</h2>
          </div>
          <p>{copy.requestIntro}</p>
          <ServiceRequestForm locale={locale} />
          <div className={styles.asideSupport}>
            <strong>
              <PhoneCall size={15} aria-hidden="true" />
              {locale === 'en' ? 'Call TBM specialists' : locale === 'ar' ? 'اتصل بمتخصصي TBM' : 'تماس مستقیم با کارشناسان TBM'}
            </strong>
            <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
            <span className={styles.asideHours}>
              <Clock3 size={13} aria-hidden="true" />
              {supportHours[locale] ?? supportHours.fa}
            </span>
          </div>
          <Link href="/warranty" className={styles.warrantyLink}>
            {locale === 'en' ? 'Warranty and after-sales' : locale === 'ar' ? 'الضمان وخدمات ما بعد البيع' : 'قوانین گارانتی و خدمات پس از فروش'}
            <ArrowLeft size={14} />
          </Link>
        </aside>

        <div className={styles.servicesContent}>
          <section className={styles.serviceSection}>
            <div className={styles.sectionTitle}>
              <span />
              <h2>{copy.servicesTitle}</h2>
              <span />
            </div>
            <div className={styles.serviceCards} data-motion="depth-stagger" data-motion-tilt="true">
              {copy.serviceItems.map((item, index) => {
                const Icon = serviceIcons[index]
                const image = images[index] || data.image
                return (
                  <article className={styles.serviceCard} key={item.title}>
                    <span className={styles.cardShine} data-shine aria-hidden="true" />
                    <div className={styles.serviceCardTop}>
                      <Icon size={34} strokeWidth={1.55} />
                      <h3>{item.title}</h3>
                    </div>
                    <div className={styles.serviceCardVisual}>
                      <Image src={image} alt={item.title} fill sizes="(max-width: 720px) 45vw, 18vw" />
                    </div>
                    <p>{item.description}</p>
                    <Link href="/contact#contact-form" className={styles.outlineButton}>
                      {locale === 'en' ? 'Request this service' : locale === 'ar' ? 'طلب هذه الخدمة' : 'درخواست این خدمات'}
                      <ArrowLeft size={15} />
                    </Link>
                  </article>
                )
              })}
            </div>
          </section>

          <section className={styles.projectService} data-motion="reveal">
            <div className={styles.projectVisual}>
              <Image src={marketingPages[locale].products.cards[6].image} alt={copy.projectTitle} fill sizes="(max-width: 720px) 100vw, 30vw" />
            </div>
            <div className={styles.projectCopy}>
              <h2>{copy.projectTitle}</h2>
              <ul>
                {copy.projectPoints.map((point) => <li key={point}><CheckCircle2 size={14} />{point}</li>)}
              </ul>
              <Link href="/contact#contact-form" className={styles.outlineButton}>
                {locale === 'en' ? 'Request generator services' : locale === 'ar' ? 'طلب خدمات المولدات' : 'درخواست خدمات ژنراتور'}<ArrowLeft size={15} />
              </Link>
            </div>
          </section>

          <section className={styles.supportSection}>
            <div className={styles.sectionTitle}>
              <span />
              <h2>{copy.supportTitle}</h2>
              <span />
            </div>
            <div className={styles.supportGrid} data-motion="depth-stagger" data-motion-tilt="true">
              {copy.supportItems.map((item, index) => {
                const Icon = supportIcons[index]
                return (
                  <article className={styles.supportCard} key={item[0]}>
                    <span className={styles.cardShine} data-shine aria-hidden="true" />
                    <Icon size={31} strokeWidth={1.5} />
                    <h3>{item[0]}</h3>
                    <p>{item[1]}</p>
                  </article>
                )
              })}
            </div>
          </section>

          <section className={styles.processSection}>
            <div className={styles.sectionTitle}>
              <span />
              <h2>{copy.processTitle}</h2>
              <span />
            </div>
            <div className={styles.processSteps}>
              {copy.process.map((item, index) => {
                const Icon = processIcons[index]
                return (
                  <div className={styles.processStep} key={item[0]}>
                    <span className={styles.processIcon}><Icon size={22} /></span>
                    <span className={styles.processNumber}>{String(index + 1).padStart(2, '0')}</span>
                    <h3>{item[0]}</h3>
                    <p>{item[1]}</p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      <section className={styles.servicesBottomCta} data-motion="reveal">
        <div><h2>{data.closingTitle}</h2><p>{data.closingText}</p></div>
        <div className={styles.servicesBottomActions}>
          <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          <Link href="/contact#contact-form">{data.primaryCta}<ArrowUpLeft size={17} /></Link>
        </div>
      </section>
    </main>
  )
}
