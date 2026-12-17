import type { Metadata } from 'next'
import Image from 'next/image'
import type { ComponentType } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BatteryCharging,
  Building2,
  Layers,
  PlugZap,
  Sun,
  Zap,
} from 'lucide-react'

import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { defaultProductCategories, type ProductGroup } from '@/data/productCategories'

import styles from './categories.module.css'

type Props = { params: Promise<{ locale: Locale }> }

const copy = {
  fa: {
    title: 'دسته‌بندی محصولات',
    intro: 'فهرست کامل محصولات TBM و مدل‌های هر دسته.',
    products: 'همهٔ محصولات',
    contact: 'درخواست مشاوره',
    capacities: 'ظرفیت‌ها و مدل‌ها',
    series: 'سری‌ها',
    empty: 'دسته‌بندی محصولات در حال تکمیل است.',
    breadcrumb: 'محصولات',
  },
  en: {
    title: 'Product categories',
    intro: 'A complete visual map of TBM product families and their sub-categories.',
    products: 'All products',
    contact: 'Request a consultation',
    capacities: 'Capacities and models',
    series: 'Series',
    empty: 'The product taxonomy is being completed.',
    breadcrumb: 'Products',
  },
  ar: {
    title: 'فئات المنتجات',
    intro: 'خريطة مرئية شاملة لعائلات منتجات TBM وفئاتها الفرعية.',
    products: 'كل المنتجات',
    contact: 'طلب استشارة',
    capacities: 'السعات والموديلات',
    series: 'السلاسل',
    empty: 'يجري استكمال تصنيف المنتجات.',
    breadcrumb: 'المنتجات',
  },
} as const

const icons: Record<string, ComponentType<{ size?: number }>> = {
  stabilizer: Zap,
  ups: BatteryCharging,
  generator: PlugZap,
  project: Building2,
  solar: Sun,
  panel: Layers,
  none: Layers,
}

const getTree = async (locale: Locale): Promise<ProductGroup[]> => {
  try {
    const payload = await getPayload({ config })
    const global = await payload.findGlobal({
      slug: 'product-categories',
      locale,
      depth: 0,
      overrideAccess: false,
    })
    const groups = (global as unknown as { groups?: ProductGroup[] }).groups
    if (Array.isArray(groups) && groups.length) return groups
  } catch {
    // Fall back to the approved defaults until the global is saved.
  }
  return defaultProductCategories.groups
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const canonical = '/' + locale + '/products/categories'

  return {
    title: { absolute: withBrand(t.title) },
    description: t.intro,
    alternates: {
      canonical,
      languages: {
        'fa-IR': '/fa/products/categories',
        en: '/en/products/categories',
        ar: '/ar/products/categories',
        'x-default': '/fa/products/categories',
      },
    },
    openGraph: mergeOpenGraph({ type: 'website', title: t.title, description: t.intro, url: canonical }),
    robots: { index: true, follow: true },
  }
}

export default async function ProductCategoriesPage({ params }: Props) {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const groups = await getTree(locale)
  const catalog = groups.flatMap((group) => group.categories ?? [])
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t.title,
    numberOfItems: catalog.length,
    itemListElement: catalog.map((category, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: String(category.title || ''),
    })),
  }

  return (
    <main className={styles.page} dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />

      <nav className={styles.breadcrumb}>
        <Link href="/products">{t.breadcrumb}</Link>
        <span>/</span>
        <span>{t.title}</span>
      </nav>

      <header className={styles.hero}>
        <p className={styles.eyebrow}>
          {locale === 'en'
            ? 'TBM GROUP / PRODUCT CATEGORIES'
            : locale === 'ar'
              ? 'مجموعة TBM / فئات المنتجات'
              : 'گروه صنعتی TBM / دسته‌بندی محصولات'}
        </p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
      </header>

      {groups.length ? (
        <div className={styles.groups}>
          {groups.map((group, groupIndex) => {
            const Icon = icons[group.icon || 'none'] || Layers
            return (
              <section className={styles.group} key={String(group.title) + groupIndex}>
                <header className={styles.groupHead}>
                  {group.image ? (
                    <span className={styles.groupImage}>
                      <Image src={group.image} alt={String(group.title || '')} fill sizes="84px" />
                    </span>
                  ) : null}
                  <span className={styles.groupIcon}><Icon size={22} /></span>
                  <div>
                    <h2>{group.title}</h2>
                    {group.description ? <p>{group.description}</p> : null}
                  </div>
                </header>

                <div className={styles.categories}>
                  {(group.categories ?? []).map((category, categoryIndex) => (
                    <article className={styles.category} key={String(category.title) + categoryIndex}>
                      <h3>{category.title}</h3>
                      {category.description ? <p className={styles.categoryText}>{category.description}</p> : null}

                      {category.series?.length ? (
                        <div className={styles.seriesGrid}>
                          {category.series.map((series, seriesIndex) => (
                            <div className={styles.series} key={String(series.title) + seriesIndex}>
                              <h4>{series.title}</h4>
                              {series.capacities?.length ? (
                                <ul className={styles.capacities}>
                                  {series.capacities.map((item, itemIndex) => (
                                    <li key={String(item.value) + itemIndex}>{item.value}</li>
                                  ))}
                                </ul>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {!category.series?.length && category.capacities?.length ? (
                        <>
                          <p className={styles.sectionLabel}>{t.capacities}</p>
                          <ul className={styles.capacities}>
                            {category.capacities.map((item, itemIndex) => (
                              <li key={String(item.value) + itemIndex}>{item.value}</li>
                            ))}
                          </ul>
                        </>
                      ) : null}

                      {category.table?.columns?.length && category.table?.rows?.length ? (
                        <div className={styles.tableWrap}>
                          <table>
                            <thead>
                              <tr>
                                {category.table.columns.map((column, columnIndex) => (
                                  <th key={String(column.label) + columnIndex}>{column.label}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {category.table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                  {(row.cells ?? []).map((cell, cellIndex) => (
                                    <td key={cellIndex}>{cell.value}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t.empty}</p>
      )}

      <div className={styles.actions}>
        <Link href="/products">{t.products} ↗</Link>
        <Link href="/contact" className={styles.contact}>{t.contact}</Link>
      </div>
    </main>
  )
}
