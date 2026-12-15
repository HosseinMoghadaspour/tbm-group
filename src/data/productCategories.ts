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

const generatorTable = (rows: string[][]) => ({
  columns: [{ label: 'توان' }, { label: 'مدل موتور' }, { label: 'مدل آلترناتور' }],
  rows: rows.map((row) => ({ cells: row.map((value) => ({ value })) })),
})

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
  ['1500kW', 'سفارشی', 'Stamford P734E'],
  ['2000kW', 'قرارداد ترکیبی', 'Stamford سفارشی'],
  ['2500kW', 'قرارداد ترکیبی', 'Stamford سفارشی'],
]

/**
 * Default product taxonomy transcribed from the approved TBM category chart.
 * Exact generator engine/alternator model codes are intentionally omitted; they
 * can be entered in Admin → Product categories without inventing specifications.
 */
export const defaultProductCategories: { groups: ProductGroup[] } = {
  groups: [
    {
      title: 'استابلایزر',
      icon: 'stabilizer',
      image: '/images/tbm/stabilizer-hybrid.webp',
      description: 'تثبیت ولتاژ برای مصارف تک‌فاز و سه‌فاز صنعتی و تجاری.',
      categories: [
        {
          title: 'تک‌فاز',
          series: [
            { title: 'رله', capacities: va(singlePhaseStabilizer) },
            { title: 'سرووموتور', capacities: va(singlePhaseStabilizer) },
            { title: 'استاتیک', capacities: va(singlePhaseStabilizer) },
            { title: 'هایبرید', capacities: va(singlePhaseStabilizer) },
          ],
        },
        {
          title: 'سه‌فاز',
          series: [
            { title: 'استاتیک', capacities: va(threePhaseStabilizer) },
            { title: 'سرووموتور', capacities: va(threePhaseStabilizer) },
          ],
        },
      ],
    },
    {
      title: 'UPS',
      icon: 'ups',
      image: '/images/tbm/ups-online.webp',
      description: 'تأمین برق پشتیبان بدون وقفه برای بارهای حساس.',
      categories: [
        {
          title: 'UPS ONLINE',
          series: [
            { title: 'تک‌فاز', capacities: va(singlePhaseUps) },
            { title: 'سه‌فاز', capacities: va(threePhaseUps) },
          ],
        },
        {
          title: 'UPS LINE INTERACTIVE',
          capacities: va(singlePhaseUps),
        },
      ],
    },
    {
      title: 'موتور برق',
      icon: 'generator',
      image: '/images/tbm/generator-diesel.webp',
      description: 'ژنراتورهای قابل حمل و صنعتی برای تأمین برق مستقل.',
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
          description: 'ژنراتورهای صنعتی کامینز با آلترناتور استمفورد.',
          table: generatorTable(cumminsRows),
        },
        {
          title: 'Stamford + Volvo',
          description: 'ژنراتورهای صنعتی ولوو با آلترناتور استمفورد.',
          table: generatorTable(volvoRows),
        },
      ],
    },
    {
      title: 'محصولات پروژه‌محور',
      icon: 'project',
      image: '/images/tbm/solar-farm.webp',
      description: 'راهکارهای تأمین برق برای پروژه‌های صنعتی و خورشیدی.',
      categories: [
        {
          title: 'دیزل ژنراتور',
          description: 'انتخاب ژنراتور بر اساس توان، نوع بار و شرایط پروژه.',
          capacities: va(generatorKw),
        },
        {
          title: 'سیستم خورشیدی',
          series: [
            { title: 'On Grid', capacities: va(['20kW', '500kW']) },
            { title: 'Off Grid', capacities: va(['20kW', '500kW']) },
            { title: 'پمپ خورشیدی', capacities: va(['20kW', '500kW']) },
          ],
        },
        {
          title: 'پنل خورشیدی',
          series: [
            { title: 'LONGi', capacities: va(['Hi-MO 7', 'Hi-MO X6']) },
            { title: 'Trina Solar', capacities: va(['Vertex N', 'Vertex S+']) },
          ],
        },
      ],
    },
  ],
}
