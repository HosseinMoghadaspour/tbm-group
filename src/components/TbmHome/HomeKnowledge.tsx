import Image from 'next/image'
import { ArrowLeft, ArrowUpLeft, BookOpen, PlayCircle, Sparkles } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getPostsArchiveData, getArchiveVideos } from '@/utilities/archiveContent'
import styles from './knowledge.module.css'

const copy = {
  fa: {
    eyebrow: 'مرکز دانش و رسانه TBM',
    title: 'مقالات و ویدیوهای آموزشی تجهیزات برق',
    intro:
      'راهنماهای کاربردی برای انتخاب، نصب و نگهداری استابلایزر، یو پی اس، ژنراتور و تابلوهای برق صنعتی؛ همراه با ویدیوهای کوتاه معرفی و آموزش.',
    allArticles: 'همه مقالات',
    allVideos: 'همه ویدیوها',
    articleTag: 'راهنمای فنی',
    read: 'مطالعه مقاله',
    videosTitle: 'ویدیوهای آموزشی TBM',
    videosHint: 'معرفی تجهیزات و نکات کاربردی در کمتر از یک دقیقه',
    watch: 'تماشای ویدیو',
  },
  en: {
    eyebrow: 'TBM KNOWLEDGE & MEDIA',
    title: 'Technical articles and training videos on power equipment',
    intro:
      'Practical guides for selecting, installing and maintaining stabilizers, UPS systems, generators and industrial panels, plus short introduction and training videos.',
    allArticles: 'All articles',
    allVideos: 'All videos',
    articleTag: 'Technical guide',
    read: 'Read article',
    videosTitle: 'TBM training videos',
    videosHint: 'Equipment overviews and practical tips in under a minute',
    watch: 'Watch video',
  },
  ar: {
    eyebrow: 'مركز المعرفة والإعلام في TBM',
    title: 'مقالات وفيديوهات تعليمية حول معدات الطاقة',
    intro:
      'أدلة عملية لاختيار وتركيب وصيانة مثبتات الجهد وأنظمة UPS والمولدات واللوحات الصناعية، مع فيديوهات قصيرة للتعريف والتدريب.',
    allArticles: 'جميع المقالات',
    allVideos: 'جميع الفيديوهات',
    articleTag: 'دليل فني',
    read: 'قراءة المقال',
    videosTitle: 'فيديوهات TBM التعليمية',
    videosHint: 'تعريف بالمعدات ونصائح عملية في أقل من دقيقة',
    watch: 'مشاهدة الفيديو',
  },
} as const

const formatDuration = (seconds: number | null | undefined): string => {
  const total = Math.max(0, Math.round(Number(seconds || 0)))
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0')
}

export async function HomeKnowledge({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  let posts: Awaited<ReturnType<typeof getPostsArchiveData>>['posts'] = []
  let videos: Awaited<ReturnType<typeof getArchiveVideos>> = []

  try {
    const [archive, archiveVideos] = await Promise.all([
      getPostsArchiveData({ locale, query: '', categorySlug: '', page: 1, perPage: 3 }),
      getArchiveVideos(locale),
    ])
    posts = archive.posts.slice(0, 3)
    videos = archiveVideos.slice(0, 3)
  } catch {
    posts = []
    videos = []
  }

  if (!posts.length && !videos.length) return null

  return (
    <section className={styles.section} dir={locale === 'en' ? 'ltr' : 'rtl'} aria-labelledby="home-knowledge-title">
      <div className={styles.header}>
        <div className={styles.headingCopy}>
          <p className={styles.eyebrow}>
            <Sparkles size={14} aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h2 id="home-knowledge-title">{t.title}</h2>
          <p className={styles.intro}>{t.intro}</p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/posts" className={styles.linkButton}>
            <BookOpen size={15} aria-hidden="true" />
            {t.allArticles}
          </Link>
          <Link href="/videos" className={styles.linkButtonAlt}>
            <PlayCircle size={15} aria-hidden="true" />
            {t.allVideos}
          </Link>
        </div>
      </div>

      {posts.length ? (
        <div className={styles.articleGrid}>
          {posts.map((post) => {
            const image =
              post.meta?.image && typeof post.meta.image === 'object'
                ? post.meta.image
                : post.heroImage && typeof post.heroImage === 'object'
                  ? post.heroImage
                  : null
            const category = (post.categories || []).find(
              (item) => item && typeof item === 'object' && item.title,
            )
            const href = '/posts/' + post.slug
            return (
              <article className={styles.articleCard} key={post.id}>
                <Link href={href} className={styles.articleImage} aria-label={post.title}>
                  {image?.url ? (
                    <Image
                      src={image.url}
                      alt={image.alt || post.title}
                      fill
                      sizes="(max-width: 900px) 100vw, 33vw"
                    />
                  ) : (
                    <span className={styles.imageFallback}>TBM</span>
                  )}
                  <span className={styles.articleTag}>
                    {category && typeof category === 'object' ? category.title : t.articleTag}
                  </span>
                </Link>
                <div className={styles.articleBody}>
                  <h3>
                    <Link href={href}>{post.title}</Link>
                  </h3>
                  {post.meta?.description ? <p>{post.meta.description}</p> : null}
                  <Link href={href} className={styles.readMore}>
                    {t.read}
                    <ArrowUpLeft size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}

      {videos.length ? (
        <div className={styles.videoPanel}>
          <div className={styles.videoHeading}>
            <span className={styles.videoHeadingIcon}>
              <PlayCircle size={19} aria-hidden="true" />
            </span>
            <div>
              <strong>{t.videosTitle}</strong>
              <small>{t.videosHint}</small>
            </div>
            <Link href="/videos" className={styles.videoAll}>
              {t.allVideos}
              <ArrowLeft size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.videoGrid}>
            {videos.map((video) => {
              const poster =
                video.poster && typeof video.poster === 'object'
                  ? video.poster.sizes?.medium?.url || video.poster.url
                  : null
              const href = '/videos/' + video.slug
              return (
                <Link className={styles.videoCard} href={href} key={video.id}>
                  <div className={styles.videoThumb}>
                    {poster ? (
                      <Image
                        src={poster}
                        alt={video.title || ''}
                        fill
                        sizes="(max-width: 900px) 100vw, 33vw"
                      />
                    ) : null}
                    <span className={styles.playBadge}>
                      <PlayCircle size={26} aria-hidden="true" />
                    </span>
                    <span className={styles.duration}>{formatDuration(video.duration)}</span>
                  </div>
                  <div className={styles.videoMeta}>
                    <strong>{video.title}</strong>
                    <small>
                      {t.watch}
                      <ArrowLeft size={13} aria-hidden="true" />
                    </small>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      ) : null}
    </section>
  )
}
