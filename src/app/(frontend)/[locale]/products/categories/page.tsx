import type { Metadata } from 'next'
import Image from 'next/image'
import type { ComponentType } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BatteryCharging,
  Building2,
  Clock3,
  Headphones,
  Layers,
  PlugZap,
  Sun,
  Zap,
} from 'lucide-react'

import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { supportHours } from '@/data/support'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  defaultProductCategoriesByLocale,
  hasLocalizedProductTaxonomy,
  type ProductGroup,
} from '@/data/productCategories'
import { buildProductDialogData } from '@/data/productKnowledge'
import { ProductDialogTrigger } from '@/components/ProductDialog/ProductDialogTrigger'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'

import styles from './categories.module.css'

type Props = { params: Promise<{ locale: Locale }> }

const copy = {
  fa: {
    title: 'دسته‌بندی محصولات',
    metaTitle: 'دسته‌بندی محصولات TBM | استابلایزر، UPS، ژنراتور و تابلو برق',
    intro: 'فهرست کامل محصولات TBM و مدل‌های هر دسته.',
    metaDescription: 'فهرست کامل دسته‌بندی محصولات TBM شامل استابلایزر، UPS، دیزل ژنراتور، تابلو برق صنعتی و تجهیزات خورشیدی با ظرفیت‌ها و مدل‌ها.',
    products: 'همهٔ محصولات',
    contact: 'درخواست مشاوره',
    capacities: 'ظرفیت‌ها و مدل‌ها',
    series: 'سری‌ها',
    empty: 'دسته‌بندی محصولات در حال تکمیل است.',
    breadcrumb: 'محصولات',
  },
  en: {
    title: 'Product categories',
    metaTitle: 'TBM Product Categories | Stabilizers, UPS, Generators and Panels',
    intro: 'A complete visual map of TBM product families and their sub-categories.',
    metaDescription: 'Explore TBM product categories for voltage stabilizers, UPS systems, diesel generators, AVR parts, industrial panels and solar equipment.',
    products: 'All products',
    contact: 'Request a consultation',
    capacities: 'Capacities and models',
    series: 'Series',
    empty: 'The product taxonomy is being completed.',
    breadcrumb: 'Products',
  },
  ar: {
    title: 'فئات المنتجات',
    metaTitle: 'فئات منتجات TBM | مثبتات الجهد وأنظمة UPS والمولدات واللوحات',
    intro: 'خريطة مرئية شاملة لعائلات منتجات TBM وفئاتها الفرعية.',
    metaDescription: 'استكشف فئات منتجات TBM التي تشمل مثبتات الجهد وأنظمة UPS ومولدات الديزل وقطع AVR واللوحات الصناعية ومعدات الطاقة الشمسية.',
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
      fallbackLocale: false,
      overrideAccess: false,
    })
    const groups = (global as unknown as { groups?: ProductGroup[] }).groups
    if (hasLocalizedProductTaxonomy(groups, locale)) return groups
  } catch {
    // Fall back to the localized approved defaults until the global is saved.
  }
  return defaultProductCategoriesByLocale[locale]?.groups ?? defaultProductCategoriesByLocale.fa.groups
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const canonical = localizedUrl(locale, '/products/categories')

  return {
    title: { absolute: withBrand(t.metaTitle) },
    description: t.metaDescription,
    alternates: buildAlternates({ locale, path: '/products/categories' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      title: t.metaTitle,
      description: t.metaDescription,
      url: canonical,
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
    }),
    twitter: {
      card: 'summary_large_image',
      title: t.metaTitle,
      description: t.metaDescription,
      images: ['/og/tbm-og.png'],
    },
    robots: INDEX_ROBOTS,
  }
}

export default async function ProductCategoriesPage({ params }: Props) {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const groups = await getTree(locale)
  const catalog = groups.flatMap((group) => group.categories ?? [])
  const base = getServerSideURL()
  const canonical = base + '/' + locale + '/products/categories'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: t.title,
        description: t.metaDescription,
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: catalog.length,
          itemListElement: catalog.map((category, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: String(category.title || ''),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumb, item: base + '/' + locale + '/products' },
          { '@type': 'ListItem', position: 2, name: t.title, item: canonical },
        ],
      },
    ],
  }

  return (
    <main className={styles.page} dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <DepthDecor variant="both" side="end" bounded />

      <nav className={styles.breadcrumb}>
        <Link href="/products">{t.breadcrumb}</Link>
        <span>/</span>
        <span>{t.title}</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.brand}>
          <span className={styles.brandHalo} aria-hidden="true" />
          <BrandLogo
            className={styles.brandLogo}
            width={142}
            height={52}
            priority
            alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
          />
        </div>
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
                  {(group.categories ?? []).map((category, categoryIndex) => {
                    const dialogData = buildProductDialogData({
                      id: `${group.title}-${category.title}-${categoryIndex}`,
                      locale,
                      title: category.title,
                      groupTitle: group.title,
                      groupIcon: group.icon,
                      groupImage: group.image,
                      description: category.description,
                      capacities: category.capacities?.map((item) => item.value),
                      series: category.series?.map((series) => ({
                        title: series.title,
                        items: (series.capacities ?? []).map((item) => item.value),
                      })),
                      table:
                        category.table?.columns?.length && category.table?.rows?.length
                          ? {
                              headers: category.table.columns.map((column) => column.label),
                              rows: category.table.rows.map((row) =>
                                (row.cells ?? []).map((cell) => cell.value),
                              ),
                            }
                          : undefined,
                    })

                    return (
                      <ProductDialogTrigger
                        className={styles.category}
                        data={dialogData}
                        locale={locale}
                        key={String(category.title) + categoryIndex}
                      >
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
                      </ProductDialogTrigger>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t.empty}</p>
      )}

      <section className={styles.supportBox} aria-label={locale === 'en' ? 'TBM support lines' : locale === 'ar' ? 'خطوط دعم TBM' : 'خطوط پشتیبانی TBM'}>
        <div className={styles.supportHead}>
          <span className={styles.supportIcon} aria-hidden="true"><Headphones size={20} /></span>
          <div>
            <strong>
              {locale === 'en'
                ? 'Talk directly to a TBM specialist'
                : locale === 'ar'
                  ? 'تواصل مباشرة مع متخصص TBM'
                  : 'تماس مستقیم با کارشناس TBM'}
            </strong>
            <small>
              <Clock3 size={13} aria-hidden="true" />
              {supportHours[locale] ?? supportHours.fa}
            </small>
          </div>
        </div>
        <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
      </section>

      <div className={styles.actions}>
        <Link href="/products">{t.products} ↗</Link>
        <Link href="/contact" className={styles.contact}>{t.contact}</Link>
      </div>
    </main>
  )
}
