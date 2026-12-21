'use client'

import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import type { Category, Media, Post } from '@/payload-types'
import type { Locale } from '@/i18n/routing'
import {
  ArrowLeft, ArrowUpLeft, BookOpen, CalendarDays, FileText, Folder, FolderOpen,
  GraduationCap, Headphones, Mail, PlayCircle, Search, ShieldCheck,
  Sparkles, Video, Wrench, Zap,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import styles from './posts.module.css'

type ArchivePost = Pick<Post, 'id' | 'title' | 'slug' | 'categories' | 'meta' | 'heroImage' | 'publishedAt'>
type ArchiveCategory = Pick<Category, 'id' | 'title' | 'slug'>
type ArchiveVideo = Pick<Media, 'id' | 'alt' | 'url' | 'mimeType' | 'filename' | 'thumbnailURL'>

type Props = {
  categories: ArchiveCategory[]
  posts: ArchivePost[]
  directoryPosts: ArchivePost[]
  videos: ArchiveVideo[]
  locale: Locale
  query: string
  categorySlug: string
  page: number
  totalPages: number
  totalDocs: number
}

const copy = {
  fa: {
    eyebrow: 'مرکز دانش فنی، راهنماهای کاربردی و آموزش تخصصی تجهیزات برق',
    title: 'مقالات و آموزش‌ها',
    description: 'راهنماهای فنی، آموزش‌های کاربردی و نکات نگهداری تجهیزات برق و الکترونیک قدرت؛ برای انتخاب آگاهانه‌تر و بهره‌برداری مطمئن‌تر.',
    search: 'جستجو در مقالات، آموزش‌ها و ویدئوها...',
    searchButton: 'جستجو',
    categories: 'موضوعات آموزشی',
    categoriesHint: 'برای دسترسی سریع، موضوع موردنظر خود را انتخاب کنید',
    directory: 'راهنمای موضوعی مقالات',
    read: 'مطالعه مقاله',
    noArticles: 'هنوز مقاله‌ای در این موضوع منتشر نشده است.',
    latest: 'مطالب منتخب و پرکاربرد',
    latestHint: 'راهنماهای فنی منتخب گروه صنعتی TBM',
    readMore: 'مطالعه مقاله',
    videos: 'فیلم‌های آموزشی',
    videosHint: 'ویدئوهای آموزشی و معرفی تجهیزات منتشرشده توسط TBM',
    noVideos: 'ویدئوی آموزشی در حال حاضر منتشر نشده است.',
    videoAdmin: 'ویدئوهای جدید پس از انتشار از پنل مدیریت در این بخش نمایش داده می‌شوند.',
    guide: 'راهنمای استفاده از بخش آموزش',
    steps: [
      'موضوع یا دسته موردنظر خود را از فهرست بالا انتخاب کنید.',
      'عنوان مقاله متناسب با نیاز خود را باز کنید.',
      'مراحل و نکات فنی را با دقت مطالعه کنید.',
      'برای آشنایی بیشتر، محصولات و خدمات مرتبط را بررسی کنید.',
      'برای انتخاب نهایی یا بررسی شرایط پروژه با کارشناس مشورت کنید.',
    ],
    help: 'نیاز به راهنمایی بیشتر دارید؟',
    helpText: 'تیم متخصصان TBM آماده پاسخ‌گویی به پرسش‌های فنی و راهنمایی شماست.',
    contact: 'ارتباط با کارشناسان',
    email: 'info@tbmgroup.ir',
    benefits: [
      ['محتوای تخصصی', 'مقالات فنی و کاربردی'],
      ['دسترسی سریع', 'جستجو و دسته‌بندی موضوعی'],
      ['راهنمای نگهداری', 'افزایش عمر و کارایی تجهیزات'],
      ['ویدئوهای آموزشی', 'آموزش تصویری کاربردی'],
      ['پشتیبانی فنی', 'پاسخ‌گویی توسط متخصصان'],
    ],
    all: 'همه موضوعات',
    result: 'مقاله',
    results: 'مقاله',
    page: 'صفحه',
    previous: 'قبلی',
    next: 'بعدی',
    empty: 'مقاله‌ای با این مشخصات پیدا نشد.',
    emptyHint: 'عبارت جستجو یا دسته‌بندی را تغییر دهید و دوباره تلاش کنید.',
    clear: 'نمایش همه مقالات',
    featuredLabel: 'راهنمای فنی',
  },
  en: {
    eyebrow: 'Technical knowledge center, practical guides and equipment training',
    title: 'Articles & Training',
    description: 'Technical guides, practical tutorials and maintenance tips for electrical and power-electronics equipment—helping you make informed choices and operate with confidence.',
    search: 'Search articles, guides and videos...',
    searchButton: 'Search',
    categories: 'Learning topics',
    categoriesHint: 'Choose a topic for quick access',
    directory: 'Browse by topic',
    read: 'Read article',
    noArticles: 'No article has been published in this topic yet.',
    latest: 'Featured and useful articles',
    latestHint: 'Selected technical guides from TBM Industrial Group',
    readMore: 'Read article',
    videos: 'Training videos',
    videosHint: 'Equipment guides and training videos published by TBM',
    noVideos: 'No training video has been published yet.',
    videoAdmin: 'New videos will appear here after they are published from the admin panel.',
    guide: 'How to use the learning center',
    steps: [
      'Choose a topic or category from the list above.',
      'Open the article that best matches your needs.',
      'Review the technical steps and recommendations carefully.',
      'Explore related products and services for more information.',
      'Contact a specialist before making a final selection or project decision.',
    ],
    help: 'Need additional guidance?',
    helpText: 'TBM specialists are ready to answer technical questions and guide you.',
    contact: 'Contact our specialists',
    email: 'info@tbmgroup.ir',
    benefits: [
      ['Expert content', 'Technical and practical articles'],
      ['Quick access', 'Search and topic categories'],
      ['Maintenance guides', 'Improve equipment life and performance'],
      ['Training videos', 'Practical visual learning'],
      ['Technical support', 'Answers from specialists'],
    ],
    all: 'All topics',
    result: 'article',
    results: 'articles',
    page: 'Page',
    previous: 'Previous',
    next: 'Next',
    empty: 'No articles matched your search.',
    emptyHint: 'Try changing your search phrase or selected category.',
    clear: 'Show all articles',
    featuredLabel: 'Technical guide',
  },
  ar: {
    eyebrow: 'مركز المعرفة الفنية والأدلة العملية والتدريب على المعدات',
    title: 'المقالات والتدريب',
    description: 'أدلة فنية ودروس عملية ونصائح لصيانة معدات الكهرباء وإلكترونيات القدرة، لمساعدتك على الاختيار الواعي والتشغيل الموثوق.',
    search: 'ابحث في المقالات والأدلة والفيديوهات...',
    searchButton: 'بحث',
    categories: 'الموضوعات التعليمية',
    categoriesHint: 'اختر موضوعاً للوصول السريع',
    directory: 'تصفح حسب الموضوع',
    read: 'اقرأ المقال',
    noArticles: 'لم يتم نشر مقال في هذا الموضوع بعد.',
    latest: 'مقالات مختارة ومفيدة',
    latestHint: 'أدلة فنية مختارة من مجموعة TBM الصناعية',
    readMore: 'اقرأ المقال',
    videos: 'الفيديوهات التعليمية',
    videosHint: 'أدلة المعدات والفيديوهات المنشورة من TBM',
    noVideos: 'لم يتم نشر فيديو تعليمي حالياً.',
    videoAdmin: 'ستظهر الفيديوهات الجديدة هنا بعد نشرها من لوحة الإدارة.',
    guide: 'كيفية استخدام مركز التعلم',
    steps: [
      'اختر الموضوع أو الفئة المطلوبة من القائمة أعلاه.',
      'افتح المقال الذي يناسب احتياجك.',
      'راجع الخطوات والتوصيات الفنية بعناية.',
      'استكشف المنتجات والخدمات ذات الصلة لمزيد من المعلومات.',
      'تواصل مع مختص قبل الاختيار النهائي أو اتخاذ قرار المشروع.',
    ],
    help: 'هل تحتاج إلى مزيد من الإرشاد؟',
    helpText: 'فريق TBM المتخصص مستعد للإجابة عن أسئلتك الفنية وإرشادك.',
    contact: 'تواصل مع المختصين',
    email: 'info@tbmgroup.ir',
    benefits: [
      ['محتوى متخصص', 'مقالات فنية وعملية'],
      ['وصول سريع', 'بحث وتصنيف حسب الموضوع'],
      ['أدلة الصيانة', 'زيادة عمر المعدات وكفاءتها'],
      ['فيديوهات تعليمية', 'تعلم بصري عملي'],
      ['دعم فني', 'إجابات من المختصين'],
    ],
    all: 'كل الموضوعات',
    result: 'مقال',
    results: 'مقالات',
    page: 'صفحة',
    previous: 'السابق',
    next: 'التالي',
    empty: 'لم يتم العثور على مقالات مطابقة.',
    emptyHint: 'جرّب تغيير عبارة البحث أو الفئة المحددة.',
    clear: 'عرض جميع المقالات',
    featuredLabel: 'دليل فني',
  },
} as const

const categoryNames: Record<string, Record<Locale, string>> = {
  'voltage-stabilizers': { fa: 'استابلایزر و تثبیت ولتاژ', en: 'Voltage stabilizers', ar: 'مثبتات الجهد' },
  'ups-backup-power': { fa: 'برق پشتیبان و UPS', en: 'UPS & backup power', ar: 'الطاقة الاحتياطية وUPS' },
  'power-generation': { fa: 'تولید برق و ژنراتور', en: 'Power generation', ar: 'توليد الطاقة والمولدات' },
  'power-quality-guides': { fa: 'کیفیت برق و راهنمای خرید', en: 'Power quality & buying guides', ar: 'جودة الطاقة وأدلة الشراء' },
  'industrial-control': { fa: 'تجهیزات کنترل صنعتی', en: 'Industrial control', ar: 'معدات التحكم الصناعي' },
}

const fallbackImages: Record<string, string> = {
  'voltage-stabilizers': '/images/tbm/stabilizer-hybrid.webp',
  'ups-backup-power': '/images/tbm/ups-online.webp',
  'power-generation': '/images/tbm/generator-diesel.webp',
  'power-quality-guides': '/images/tbm/avr-module.webp',
  'industrial-control': '/images/tbm/panel-room.webp',
}

const iconForCategory = (index: number) => {
  const icons = [Zap, ShieldCheck, Wrench, BookOpen, FolderOpen]
  return icons[index % icons.length]
}

const getRelation = <T,>(value: number | T | null | undefined): T | null =>
  value && typeof value === 'object' ? value : null

const getPostCategorySlugs = (post: ArchivePost) =>
  (post.categories || [])
    .map((item) => getRelation<Category>(item))
    .filter((item): item is Category => Boolean(item))
    .map((item) => item.slug)

const getCategoryTitle = (category: ArchiveCategory, locale: Locale) =>
  categoryNames[category.slug]?.[locale] || category.title

const getPostImage = (post: ArchivePost) =>
  getRelation<Media>(post.meta?.image) || getRelation<Media>(post.heroImage)

const getFallbackImage = (post: ArchivePost) => {
  const slug = getPostCategorySlugs(post)[0]
  return (slug && fallbackImages[slug]) || '/images/tbm/stabilizer-hybrid.webp'
}

const getPostDate = (post: ArchivePost, locale: Locale) => {
  if (!post.publishedAt) return null
  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Tehran',
  }).format(new Date(post.publishedAt))
}

const archiveHref = (category: string, query: string, page?: number) => {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (query) params.set('q', query)
  const suffix = params.toString()
  const path = page && page > 1 ? '/posts/page/' + page : '/posts'
  return suffix ? path + '?' + suffix : path
}

export function PostsArchiveExplorer({
  categories, posts, directoryPosts, videos, locale, query, categorySlug, page, totalPages, totalDocs,
}: Props) {
  const t = copy[locale] ?? copy.fa
  const isRtl = locale !== 'en'
  const categoryCounts = new Map<string, number>()
  directoryPosts.forEach((post) => {
    getPostCategorySlugs(post).forEach((slug) => categoryCounts.set(slug, (categoryCounts.get(slug) || 0) + 1))
  })
  const selectedCategory = categories.find((category) => category.slug === categorySlug)
  const featuredPosts = posts
  const isFiltered = Boolean(query || categorySlug)

  return (
    <main className={styles.archivePage} dir={isRtl ? 'rtl' : 'ltr'}>
      <section className={styles.archiveHero}>
        <Image
          className={styles.heroPhoto}
          src="/images/tbm/panel-room.webp"
          alt={locale === 'en' ? 'Industrial power equipment at TBM' : locale === 'ar' ? 'معدات الطاقة الصناعية لدى TBM' : 'تجهیزات برق صنعتی گروه TBM'}
          fill priority sizes="100vw"
        />
        <div className={styles.heroShade} />
        <DepthDecor variant="both" side="end" className={styles.heroDecor} />
        <div className={styles.archiveHeroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={148}
              height={54}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <span className={styles.heroEyebrow}><Sparkles size={14} />{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
          <form className={styles.searchForm} action={'/' + locale + '/posts'} method="get" role="search">
            {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
            <input type="search" name="q" defaultValue={query} placeholder={t.search} aria-label={t.search} maxLength={100} />
            <button type="submit" aria-label={t.searchButton}><Search size={19} /><span>{t.searchButton}</span></button>
          </form>
          <div className={styles.heroMeta}>
            <span><BookOpen size={15} />{new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(totalDocs)} {t.results}</span>
            <span><Folder size={15} />{categories.length} {t.categories}</span>
          </div>
        </div>
      </section>

      <section className={styles.topicSection} aria-label={t.categories}>
        <div className={styles.sectionHeadingCompact}>
          <div><span>{t.categories}</span><small>{t.categoriesHint}</small></div>
          <Link href={archiveHref('', '') as never}>{t.all}<ArrowLeft size={15} /></Link>
        </div>
        <div className={styles.topicRibbon}>
          {categories.map((category, index) => {
            const Icon = iconForCategory(index)
            const active = category.slug === categorySlug
            return (
              <Link className={active ? styles.topicButtonActive : styles.topicButton}
                href={archiveHref(category.slug, query) as never} key={category.id}>
                <span><Icon size={22} /></span>
                <strong>{getCategoryTitle(category, locale)}</strong>
                <small>{categoryCounts.get(category.slug) || 0} {t.results}</small>
              </Link>
            )
          })}
        </div>
      </section>

      <div className={styles.contentLayout}>
        <section className={styles.mainColumn} aria-label={t.directory}>
          <div className={styles.blockHeading}>
            <div><span>{t.directory}</span><small>{selectedCategory ? getCategoryTitle(selectedCategory, locale) : t.categoriesHint}</small></div>
            {isFiltered ? <Link href={archiveHref('', '') as never}>{t.clear}<ArrowLeft size={14} /></Link> : null}
          </div>

          <div className={styles.categoryGrid} data-motion-tilt="true">
            {categories.map((category, index) => {
              const Icon = iconForCategory(index)
              const items = directoryPosts.filter((post) => getPostCategorySlugs(post).includes(category.slug)).slice(0, 4)
              const active = category.slug === categorySlug
              return (
                <article className={active ? styles.categoryPanelActive : styles.categoryPanel} key={category.id}>
                  <span className={styles.cardShine} data-shine aria-hidden="true" />
                  <div className={styles.categoryPanelHead}>
                    <h2>{getCategoryTitle(category, locale)}</h2><span><Icon size={19} /></span>
                  </div>
                  {items.length ? (
                    <ul>
                      {items.map((post) => (
                        <li key={post.id}>
                          <Link href={('/posts/' + post.slug) as never} title={post.title}>
                            <FileText size={13} /><span>{post.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : <p className={styles.noTopicArticles}>{t.noArticles}</p>}
                  <Link className={styles.categoryExplore} href={archiveHref(category.slug, query) as never}>
                    {t.read}<ArrowLeft size={13} />
                  </Link>
                </article>
              )
            })}
          </div>

          <section className={styles.featuredSection}>
            <div className={styles.blockHeading}>
              <div><span>{t.latest}</span><small>{t.latestHint}</small></div>
              <span className={styles.articleTotal}>{new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(totalDocs)} {t.results}</span>
            </div>
            {featuredPosts.length ? (
              <div className={styles.featuredGrid}>
                {featuredPosts.map((post) => {
                  const image = getPostImage(post)
                  const firstCategory = categories.find((category) => getPostCategorySlugs(post).includes(category.slug))
                  const date = getPostDate(post, locale)
                  return (
                    <article className={styles.featuredCard} key={post.id} data-motion="depth">
                      <span className={styles.cardShine} data-shine aria-hidden="true" />
                      <Link className={styles.featuredImage} href={('/posts/' + post.slug) as never}>
                        {image?.url ? (
                          <Image src={image.url} alt={image.alt || post.title} fill sizes="(max-width: 760px) 100vw, 33vw" />
                        ) : (
                          <Image src={getFallbackImage(post)} alt={post.title} fill sizes="(max-width: 760px) 100vw, 33vw" />
                        )}
                        <span className={styles.featuredTag}>{firstCategory ? getCategoryTitle(firstCategory, locale) : t.featuredLabel}</span>
                      </Link>
                      <div className={styles.featuredBody}>
                        <div className={styles.featuredMeta}>
                          {date ? <span><CalendarDays size={12} />{date}</span> : <span><BookOpen size={12} />{t.featuredLabel}</span>}
                        </div>
                        <h3><Link href={('/posts/' + post.slug) as never}>{post.title}</Link></h3>
                        {post.meta?.description ? <p>{post.meta.description}</p> : null}
                        <Link className={styles.readButton} href={('/posts/' + post.slug) as never}>{t.readMore}<ArrowUpLeft size={15} /></Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <BookOpen size={32} /><h2>{t.empty}</h2><p>{t.emptyHint}</p>
                <Link href={archiveHref('', '') as never}>{t.clear}</Link>
              </div>
            )}
            {totalPages > 1 ? (
              <nav className={styles.pagination} aria-label={locale === 'en' ? 'Article pagination' : locale === 'ar' ? 'ترقيم صفحات المقالات' : 'صفحه‌بندی مقالات'}>
                <Link aria-disabled={page <= 1} className={page <= 1 ? styles.pageDisabled : styles.pageLink}
                  href={archiveHref(categorySlug, query, Math.max(1, page - 1)) as never}>{t.previous}</Link>
                <span>{t.page} {new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(page)} / {new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(totalPages)}</span>
                <Link aria-disabled={page >= totalPages} className={page >= totalPages ? styles.pageDisabled : styles.pageLink}
                  href={archiveHref(categorySlug, query, Math.min(totalPages, page + 1)) as never}>{t.next}</Link>
              </nav>
            ) : null}
          </section>

          <section className={styles.videoSection}>
            <div className={styles.blockHeading}>
              <div><span>{t.videos}</span><small>{t.videosHint}</small></div><Video size={20} />
            </div>
            {videos.length ? (
              <div className={styles.videoGrid} data-motion-tilt="true">
                {videos.slice(0, 4).map((item) => (
                  <article className={styles.videoCard} key={item.id}>
                    <span className={styles.cardShine} data-shine aria-hidden="true" />
                    <div className={styles.videoFrame}>
                      <video controls preload="metadata" playsInline poster={item.thumbnailURL || undefined}>
                        <source src={item.url || undefined} type={item.mimeType || 'video/mp4'} />
                      </video>
                    </div>
                    <div className={styles.videoCaption}><PlayCircle size={15} /><span>{item.alt || item.filename || t.videos}</span></div>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.videoEmpty}>
                <span><PlayCircle size={28} /></span>
                <div><strong>{t.noVideos}</strong><p>{t.videoAdmin}</p></div>
              </div>
            )}
          </section>
        </section>

        <aside className={styles.sidebar}>
          <section className={styles.guideCard} data-motion="reveal">
            <div className={styles.sidebarTitle}><h2>{t.guide}</h2><BookOpen size={21} /></div>
            <ol>
              {(t.steps as readonly string[]).map((step, index) => (
                <li key={step}><span>{index + 1}</span><p>{step}</p></li>
              ))}
            </ol>
          </section>
          <section className={styles.contactCard} data-motion="reveal">
            <div className={styles.contactBrand}>
              <BrandLogo width={124} height={45} alt="TBM Group" />
            </div>
            <div className={styles.contactIcon}><Headphones size={24} /></div>
            <h2>{t.help}</h2><p>{t.helpText}</p>
            <SupportPhoneList
              locale={locale}
              ids={['tehran', 'salesPrimary', 'afterSales']}
              className={styles.contactPhones}
            />
            <a href={'mailto:' + t.email}><Mail size={16} />{t.email}</a>
            <Link href="/contact" className={styles.contactButton}>{t.contact}<ArrowLeft size={16} /></Link>
          </section>
        </aside>
      </div>

      <section className={styles.benefitsBar} aria-label={t.categories}>
        {(t.benefits as readonly (readonly [string, string])[]).map(([title, description], index) => {
          const icons = [GraduationCap, Zap, Wrench, PlayCircle, Headphones]
          const Icon = icons[index]
          return <div className={styles.benefitItem} key={title}><Icon size={25} /><span><strong>{title}</strong><small>{description}</small></span></div>
        })}
      </section>
    </main>
  )
}
