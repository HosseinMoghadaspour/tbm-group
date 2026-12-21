'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowUpLeft, Building2, Factory, HeartPulse, Wrench } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import styles from './finder.module.css'

type ScenarioKey = 'home' | 'workshop' | 'factory' | 'critical'

type FinderProduct = {
  title: string
  note: string
  href: string
}

type FinderScenario = {
  label: string
  need: string
  summary: string
  products: FinderProduct[]
}

type FinderCopy = {
  eyebrow: string
  title: string
  intro: string
  needLabel: string
  productsLabel: string
  cta: string
  all: string
  scenarios: Record<ScenarioKey, FinderScenario>
}

const copy: Record<Locale, FinderCopy> = {
  fa: {
    eyebrow: 'انتخاب سریع راهکار',
    title: 'کدام راهکار برای شما مناسب است؟',
    intro: 'محیط خود را انتخاب کنید تا پیشنهاد مناسب و محصولات مرتبط را ببینید.',
    needLabel: 'نیاز اصلی',
    productsLabel: 'محصولات پیشنهادی',
    cta: 'مشاوره با کارشناس',
    all: 'همه محصولات',
    scenarios: {
      home: {
        label: 'خانه و دفتر',
        need: 'نوسان برق شهری و محافظت از تجهیزات حساس',
        summary:
          'برای مصرف خانگی و اداری، تثبیت ولتاژ از یخچال و کولر تا سیستم اداری محافظت می‌کند و برای تجهیزات حساس مثل کامپیوتر و سرور، UPS برق پشتیبان فراهم می‌کند.',
        products: [
          {
            title: 'استابلایزر رله‌ای',
            note: 'تثبیت ولتاژ اقتصادی برای مصرف خانگی و اداری',
            href: '/products/relay-stabilizer',
          },
          {
            title: 'یو پی اس (UPS)',
            note: 'برق پشتیبان برای کامپیوتر و تجهیزات حساس',
            href: '/products/ups',
          },
        ],
      },
      workshop: {
        label: 'کارگاه و تعمیرگاه',
        need: 'نوسان شدید و خطر آسیب به دستگاه‌ها',
        summary:
          'در کارگاه‌هایی با موتور، جوش و دستگاه‌های حساس، استابلایزر سروو ولتاژ را دقیق تثبیت می‌کند و تابلو برق توزیع ایمن را فراهم می‌کند.',
        products: [
          {
            title: 'استابلایزر سروو',
            note: 'تثبیت دقیق برای بارهای حساس کارگاهی',
            href: '/products/servo-stabilizer',
          },
          {
            title: 'تابلو برق صنعتی',
            note: 'توزیع و کنترل ایمن مصرف',
            href: '/products/industrial-panels',
          },
        ],
      },
      factory: {
        label: 'کارخانه و خط تولید',
        need: 'پایداری ولتاژ و برق پشتیبان خط تولید',
        summary:
          'برای خطوط تولید و بارهای سنگین، ترکیب استابلایزر استاتیک یا هایبرید با دیزل ژنراتور از توقف تولید جلوگیری می‌کند.',
        products: [
          {
            title: 'استابلایزر استاتیک',
            note: 'مناسب بارهای صنعتی و تغییرات سریع ولتاژ',
            href: '/products/static-stabilizer',
          },
          {
            title: 'دیزل ژنراتور و AVR',
            note: 'برق اضطراری و تنظیم ولتاژ ژنراتور',
            href: '/products/generator-avr',
          },
        ],
      },
      critical: {
        label: 'مرکز داده و درمانی',
        need: 'برق بدون وقفه و بدون قطعی برای تجهیزات حیاتی',
        summary:
          'در مراکز داده، بیمارستان‌ها و تجهیزات حیاتی، UPS آنلاین با باتری و خدمات پس از فروش، تداوم برق را تضمین می‌کند.',
        products: [
          {
            title: 'یو پی اس آنلاین',
            note: 'برق بدون وقفه با کیفیت بالا',
            href: '/products/ups',
          },
          {
            title: 'یو پی اس ویژه',
            note: 'راهکار سفارشی برای بارهای خاص',
            href: '/products/special-ups',
          },
        ],
      },
    },
  },
  en: {
    eyebrow: 'QUICK SOLUTION FINDER',
    title: 'Which solution fits your site?',
    intro: 'Pick your environment to see a recommended setup and related products.',
    needLabel: 'Primary need',
    productsLabel: 'Recommended products',
    cta: 'Talk to a specialist',
    all: 'All products',
    scenarios: {
      home: {
        label: 'Home & office',
        need: 'Mains voltage fluctuation and protecting sensitive equipment',
        summary:
          'For home and office loads, voltage stabilization protects appliances and office systems, while a UPS keeps computers and network equipment running during outages.',
        products: [
          {
            title: 'Relay stabilizer',
            note: 'Cost-effective voltage stabilization for home and office',
            href: '/products/relay-stabilizer',
          },
          {
            title: 'UPS systems',
            note: 'Backup power for computers and sensitive equipment',
            href: '/products/ups',
          },
        ],
      },
      workshop: {
        label: 'Workshop & repair shop',
        need: 'Severe fluctuation and risk of equipment damage',
        summary:
          'In workshops with motors, welders and sensitive machines, a servo stabilizer delivers precise regulation and an industrial panel provides safe distribution.',
        products: [
          {
            title: 'Servo stabilizer',
            note: 'Precise regulation for sensitive workshop loads',
            href: '/products/servo-stabilizer',
          },
          {
            title: 'Industrial panels',
            note: 'Safe distribution and load control',
            href: '/products/industrial-panels',
          },
        ],
      },
      factory: {
        label: 'Factory & production line',
        need: 'Stable voltage and backup power for production',
        summary:
          'For production lines and heavy loads, pairing a static or hybrid stabilizer with a diesel generator prevents costly production stops.',
        products: [
          {
            title: 'Static stabilizer',
            note: 'Built for industrial loads and fast voltage changes',
            href: '/products/static-stabilizer',
          },
          {
            title: 'Diesel generator & AVR',
            note: 'Standby power and generator voltage regulation',
            href: '/products/generator-avr',
          },
        ],
      },
      critical: {
        label: 'Data center & healthcare',
        need: 'Uninterrupted power for mission-critical equipment',
        summary:
          'In data centers, hospitals and critical facilities, an online UPS with batteries and after-sales support keeps power continuous.',
        products: [
          {
            title: 'Online UPS',
            note: 'High-quality uninterruptible power',
            href: '/products/ups',
          },
          {
            title: 'Special UPS',
            note: 'Custom solution for specialized loads',
            href: '/products/special-ups',
          },
        ],
      },
    },
  },
  ar: {
    eyebrow: 'اختيار الحل بسرعة',
    title: 'أي حل يناسب موقعك؟',
    intro: 'اختر بيئة العمل لترى التوصية والمنتجات المرتبطة بها.',
    needLabel: 'الاحتياج الرئيسي',
    productsLabel: 'المنتجات المقترحة',
    cta: 'استشارة متخصص',
    all: 'جميع المنتجات',
    scenarios: {
      home: {
        label: 'المنزل والمكتب',
        need: 'تذبذب جهد الشبكة وحماية المعدات الحساسة',
        summary:
          'لمستهلكي المنزل والمكتب، يحمي تثبيت الجهد الأجهزة والأنظمة المكتبية، بينما يوفر UPS الطاقة الاحتياطية للحواسيب والشبكات عند انقطاع الكهرباء.',
        products: [
          {
            title: 'مثبت الجهد الريليه',
            note: 'تثبيت جهد اقتصادي للمنزل والمكتب',
            href: '/products/relay-stabilizer',
          },
          {
            title: 'أنظمة UPS',
            note: 'طاقة احتياطية للحواسيب والمعدات الحساسة',
            href: '/products/ups',
          },
        ],
      },
      workshop: {
        label: 'الورشة والصيانة',
        need: 'تذبذب شديد وخطر تلف المعدات',
        summary:
          'في الورش التي تعمل فيها المحركات واللحام والأجهزة الحساسة، يوفر مثبت الجهد السيرفو تنظيماً دقيقاً ولوحة كهربائية صناعية للتوزيع الآمن.',
        products: [
          {
            title: 'مثبت الجهد السيرفو',
            note: 'تنظيم دقيق للأحمال الحساسة في الورشة',
            href: '/products/servo-stabilizer',
          },
          {
            title: 'لوحات كهربائية صناعية',
            note: 'توزيع وتحكم آمن في الأحمال',
            href: '/products/industrial-panels',
          },
        ],
      },
      factory: {
        label: 'المصنع وخط الإنتاج',
        need: 'استقرار الجهد وطاقة احتياطية لخط الإنتاج',
        summary:
          'لخطوط الإنتاج والأحمال الثقيلة، يجمع مثبت الجهد الستاتيكي أو الهجين مع مولد الديزل بين استقرار الجهد وتجنب توقف الإنتاج.',
        products: [
          {
            title: 'مثبت الجهد الستاتيكي',
            note: 'مناسب للأحمال الصناعية والتغيرات السريعة',
            href: '/products/static-stabilizer',
          },
          {
            title: 'مولد الديزل و AVR',
            note: 'طاقة احتياطية وتنظيم جهد المولد',
            href: '/products/generator-avr',
          },
        ],
      },
      critical: {
        label: 'مركز البيانات والرعاية الصحية',
        need: 'طاقة غير منقطعة للمعدات الحيوية',
        summary:
          'في مراكز البيانات والمستشفيات والمنشآت الحيوية، يضمن UPS المتصل بالشبكة مع البطاريات وخدمات ما بعد البيع استمرارية الطاقة.',
        products: [
          {
            title: 'UPS متصل بالشبكة',
            note: 'طاقة غير منقطعة بجودة عالية',
            href: '/products/ups',
          },
          {
            title: 'UPS خاص',
            note: 'حل مخصص للأحمال الخاصة',
            href: '/products/special-ups',
          },
        ],
      },
    },
  },
}

const scenarios: { key: ScenarioKey; icon: typeof Building2 }[] = [
  { key: 'home', icon: Building2 },
  { key: 'workshop', icon: Wrench },
  { key: 'factory', icon: Factory },
  { key: 'critical', icon: HeartPulse },
]

export function SolutionFinder({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const [active, setActive] = useState<ScenarioKey>('home')
  const scenario = t.scenarios[active]

  return (
    <section className={styles.finder} aria-labelledby="solution-finder-title" data-motion="reveal">
      <div className={styles.finderGlow} aria-hidden="true" />
      <div className={styles.heading}>
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h2 id="solution-finder-title">{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className={styles.tabs} role="tablist" aria-label={t.title}>
        {scenarios.map(({ key, icon: Icon }) => {
          const selected = active === key
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={'finder-tab-' + key}
              aria-selected={selected}
              aria-controls="solution-finder-panel"
              className={selected ? styles.tabActive : styles.tab}
              onClick={() => setActive(key)}
            >
              <span className={styles.tabIcon}>
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>{t.scenarios[key].label}</span>
            </button>
          )
        })}
      </div>

      <div
        id="solution-finder-panel"
        role="tabpanel"
        aria-labelledby={'finder-tab-' + active}
        className={styles.panel}
        key={active}
      >
        <div className={styles.panelIntro}>
          <span className={styles.panelLabel}>{t.needLabel}</span>
          <h3>{scenario.need}</h3>
          <p>{scenario.summary}</p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/contact">
              {t.cta}
              <ArrowUpLeft size={15} aria-hidden="true" />
            </Link>
            <Link className={styles.secondaryAction} href="/products">
              {t.all}
              <ArrowLeft size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.products}>
          <span className={styles.panelLabel}>{t.productsLabel}</span>
          <div className={styles.productCards}>
            {scenario.products.map((product, index) => (
              <Link className={styles.productCard} href={product.href} key={product.title}>
                <span className={styles.productIndex} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.productCopy}>
                  <strong>{product.title}</strong>
                  <small>{product.note}</small>
                </span>
                <ArrowLeft className={styles.productArrow} size={15} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
