'use client'

import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  FolderOpen,
  Headphones,
  HeartHandshake,
  Images,
  MapPin,
  MapPinned,
  Play,
  Search,
  ShieldCheck,
  Users,
  Video,
  Wrench,
} from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { supportHours } from '@/data/support'
import { portfolioContent } from '@/data/portfolio'
import type { Locale } from '@/i18n/routing'

import styles from './portfolio.module.css'

const featureIcons = [HeartHandshake, Wrench, Headphones, ShieldCheck, Users]

const buildingPalettes = [
  { skyA: '#0b2b46', skyB: '#1d5879', wallA: '#d9e3e6', wallB: '#8fa7b2', window: '#f2cd82' },
  { skyA: '#102a43', skyB: '#2d6b86', wallA: '#c8d9de', wallB: '#7395a4', window: '#9fe3e7' },
  { skyA: '#081f35', skyB: '#23556f', wallA: '#e3d7c4', wallB: '#a68d6c', window: '#f5d48b' },
  { skyA: '#0d2438', skyB: '#28627a', wallA: '#b9d4df', wallB: '#5e8497', window: '#f2c57c' },
  { skyA: '#0a2236', skyB: '#1c4e68', wallA: '#dce8e9', wallB: '#89a7b0', window: '#a9e4e6' },
  { skyA: '#0f2940', skyB: '#2c6a82', wallA: '#d4c6b2', wallB: '#8d7559', window: '#f4d28c' },
]

function BuildingThumb({ variant }: { variant: number }) {
  const palette = buildingPalettes[variant % buildingPalettes.length]
  const id = 'portfolioSky' + variant

  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.skyA} />
          <stop offset="1" stopColor={palette.skyB} />
        </linearGradient>
        <linearGradient id={id + 'wall'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.wallA} />
          <stop offset="1" stopColor={palette.wallB} />
        </linearGradient>
      </defs>
      <rect width="240" height="150" fill={'url(#' + id + ')'} />
      <circle cx="204" cy="32" r="22" fill="#f1c47d" opacity=".18" />
      <rect y="126" width="240" height="24" fill="#05131f" opacity=".7" />
      <g>
        <rect x="18" y="52" width="54" height="78" fill={'url(#' + id + 'wall)'} opacity=".95" />
        <rect x="82" y="28" width="66" height="102" fill={'url(#' + id + 'wall)'} />
        <rect x="158" y="64" width="58" height="66" fill={'url(#' + id + 'wall)'} opacity=".9" />
        <rect x="28" y="60" width="34" height="62" fill="#0a2236" opacity=".45" />
        <rect x="92" y="36" width="46" height="86" fill="#0a2236" opacity=".35" />
        <rect x="168" y="72" width="38" height="50" fill="#0a2236" opacity=".4" />
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 3 }).map((_, column) => (
            <rect
              key={`a-${row}-${column}`}
              x={25 + column * 11}
              y={60 + row * 12}
              width="6"
              height="6"
              fill={palette.window}
              opacity={0.35 + ((row + column) % 3) * 0.2}
            />
          )),
        )}
        {Array.from({ length: 7 }).map((_, row) =>
          Array.from({ length: 4 }).map((_, column) => (
            <rect
              key={`b-${row}-${column}`}
              x={90 + column * 10}
              y={36 + row * 12}
              width="6"
              height="6"
              fill={palette.window}
              opacity={0.3 + ((row * 2 + column) % 4) * 0.16}
            />
          )),
        )}
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 3 }).map((_, column) => (
            <rect
              key={`c-${row}-${column}`}
              x={166 + column * 11}
              y={72 + row * 11}
              width="6"
              height="6"
              fill={palette.window}
              opacity={0.3 + ((row + column) % 3) * 0.18}
            />
          )),
        )}
        <path d="M18 52 H72" stroke="#fff3d2" strokeWidth="1.4" opacity=".7" />
        <path d="M82 28 H148" stroke="#fff3d2" strokeWidth="1.4" opacity=".7" />
        <path d="M158 64 H216" stroke="#fff3d2" strokeWidth="1.2" opacity=".55" />
      </g>
    </svg>
  )
}

function BoothThumb({ variant }: { variant: number }) {
  const hue = ['#0e3d5d', '#123a55', '#0b3352', '#153e58'][variant % 4]
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={'booth' + variant} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hue} />
          <stop offset="1" stopColor="#061523" />
        </linearGradient>
      </defs>
      <rect width="240" height="150" fill={'url(#booth' + variant + ')'} />
      <rect x="36" y="26" width="168" height="88" rx="6" fill="#0a263c" stroke="#c99d55" strokeWidth="1.4" opacity=".9" />
      <rect x="52" y="40" width="136" height="52" rx="4" fill="#071b2c" stroke="#3d6f86" />
      <rect x="64" y="52" width="42" height="5" rx="2.5" fill="#efd39d" />
      <rect x="64" y="64" width="66" height="4" rx="2" fill="#6fa6bd" opacity=".7" />
      <rect x="64" y="74" width="52" height="4" rx="2" fill="#6fa6bd" opacity=".5" />
      <circle cx="174" cy="54" r="5" fill="#46d1ad" opacity=".9" />
      <rect x="28" y="112" width="184" height="6" rx="3" fill="#c99d55" opacity=".7" />
      <g fill="#f2c57c" opacity=".65">
        <circle cx="50" cy="34" r="2" />
        <circle cx="190" cy="34" r="2" />
        <circle cx="50" cy="106" r="2" />
        <circle cx="190" cy="106" r="2" />
      </g>
    </svg>
  )
}

function VideoThumb({ variant }: { variant: number }) {
  const palettes = [
    'linear-gradient(135deg,#0c3552,#1b6684)',
    'linear-gradient(135deg,#123a56,#2b7186)',
    'linear-gradient(135deg,#0b2c46,#235a72)',
    'linear-gradient(135deg,#12374f,#1d5f78)',
  ]
  return (
    <div className={styles.videoThumb} style={{ background: palettes[variant % palettes.length] }}>
      <span className={styles.videoPattern} aria-hidden="true" />
      <span className={styles.playCircle}><Play size={18} fill="currentColor" /></span>
    </div>
  )
}

export function PortfolioPage({ locale }: { locale: Locale }) {
  const c = portfolioContent[locale] ?? portfolioContent.fa
  const formatNumber = new Intl.NumberFormat(
    locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-EG' : 'en-US',
    { minimumIntegerDigits: 2 },
  )
  const [activeGroup, setActiveGroup] = useState('all')
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()

  const filteredGroups = useMemo(
    () =>
      c.groups
        .filter((group) => activeGroup === 'all' || group.key === activeGroup)
        .map((group) => ({
          ...group,
          projects: group.projects.filter((project) =>
            normalizedQuery
              ? (project.name + ' ' + project.city).toLowerCase().includes(normalizedQuery)
              : true,
          ),
        }))
        .filter((group) => group.projects.length > 0),
    [activeGroup, normalizedQuery, c.groups],
  )

  return (
    <main className={styles.page} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <section className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <DepthDecor variant="orbit" className={styles.heroDecor} />
        <div className={styles.heroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={154}
              height={56}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <p className={styles.eyebrow}>{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p>{c.subtitle}</p>
        </div>
        <div className={styles.stats}>
          {c.stats.map((stat, index) => {
            const Icon = [Building2, Users, BadgeCheck, MapPinned][index]
            return (
              <div key={stat.label}>
                <Icon size={24} />
                <strong>{stat.value}</strong>
                <small>{stat.label}</small>
              </div>
            )
          })}
        </div>
      </section>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <h2><FolderOpen size={18} />{c.categoriesTitle}</h2>
          <button
            type="button"
            className={activeGroup === 'all' ? styles.sidebarActive : styles.sidebarItem}
            onClick={() => setActiveGroup('all')}
          >
            <FolderOpen size={16} />
            <span>{c.allProjects}</span>
            <b>{c.allProjectsCount}</b>
          </button>
          {c.groups.map((group) => (
            <button
              type="button"
              key={group.key}
              className={activeGroup === group.key ? styles.sidebarActive : styles.sidebarItem}
              onClick={() => setActiveGroup(group.key)}
            >
              <FolderOpen size={16} />
              <span>{group.title}</span>
              <b>{formatNumber.format(group.count)}</b>
            </button>
          ))}

          <div className={styles.sidebarSummary}>
            <span><CheckCircle2 size={14} />{c.inProgress} <b>{c.inProgressCount}</b></span>
            <span><CheckCircle2 size={14} />{c.completed} <b>{c.completedCount}</b></span>
          </div>

          <label className={styles.searchBox}>
            <span>{c.searchLabel}</span>
            <div>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={c.searchPlaceholder}
              />
              <Search size={15} />
            </div>
          </label>

          <Link href="/products" className={styles.downloadButton}>
            {c.catalogButton}
            <Download size={16} />
          </Link>
          <p className={styles.downloadNote}>{c.catalogNote}</p>
        </aside>

        <div className={styles.content}>
          {filteredGroups.map((group, groupIndex) => (
            <section className={styles.group} key={group.key}>
              <div className={styles.groupHead}>
                <h2><span />{group.title}</h2>
                <button type="button" onClick={() => setActiveGroup('all')}>
                  {c.viewAll}
                  <ArrowLeft size={13} />
                </button>
              </div>
              <div className={styles.projectRow} data-motion="depth-stagger" data-motion-tilt="true">
                {group.projects.map((project, index) => (
                  <article className={styles.projectCard} key={group.key + project.name + index}>
                    <span className={styles.cardShine} data-shine aria-hidden="true" />
                    <div className={styles.projectImage}>
                      <BuildingThumb variant={(groupIndex * 3 + index) % 6} />
                      <span className={styles.projectTag}>{group.tag}</span>
                    </div>
                    <div className={styles.projectBody}>
                      <h3>{project.name}</h3>
                      <p><MapPin size={12} />{project.city}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

          {filteredGroups.length === 0 && (
            <p className={styles.empty}>{c.empty}</p>
          )}

          <section className={styles.group}>
            <div className={styles.groupHead}>
              <h2><span />{c.exhibitionsTitle}</h2>
              <span className={styles.groupMeta}><Images size={14} />{c.exhibitions.length}</span>
            </div>
            <div className={styles.exhibitionGrid} data-motion="stagger" data-motion-tilt="true">
              {c.exhibitions.map((exhibition, index) => (
                <article className={styles.exhibitionCard} key={exhibition.title}>
                  <span className={styles.cardShine} data-shine aria-hidden="true" />
                  <div className={styles.exhibitionImage}>
                    <BoothThumb variant={index} />
                  </div>
                  <h3>{exhibition.title}</h3>
                  <p><MapPin size={12} />{exhibition.city} — {exhibition.year}</p>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.group}>
            <div className={styles.groupHead}>
              <h2><span />{c.videosTitle}</h2>
              <span className={styles.groupMeta}><Video size={14} />{c.videos.length}</span>
            </div>
            <div className={styles.videoGrid} data-motion="stagger" data-motion-tilt="true">
              {c.videos.map((video, index) => (
                <article className={styles.videoCard} key={video.title}>
                  <span className={styles.cardShine} data-shine aria-hidden="true" />
                  <VideoThumb variant={index} />
                  <span className={styles.duration}>{video.duration}</span>
                  <h3>{video.title}</h3>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className={styles.supportCta} data-motion="reveal">
        <div className={styles.supportCopy}>
          <span className={styles.supportIcon} aria-hidden="true"><Headphones size={23} /></span>
          <div>
            <h2>
              {locale === 'en'
                ? 'Discuss your project with TBM specialists'
                : locale === 'ar'
                  ? 'ناقش مشروعك مع متخصصي TBM'
                  : 'پروژه خود را با کارشناسان TBM بررسی کنید'}
            </h2>
            <p>
              {locale === 'en'
                ? 'For technical review, equipment selection or a site visit, call the support line that fits your request.'
                : locale === 'ar'
                  ? 'للمراجعة الفنية أو اختيار المعدات أو زيارة الموقع، اتصل بخط الدعم المناسب لطلبك.'
                  : 'برای بررسی فنی، انتخاب تجهیزات یا هماهنگی بازدید از محل، با خط پشتیبانی متناسب با درخواست خود تماس بگیرید.'}
            </p>
            <span className={styles.supportHours}>
              <Clock3 size={13} aria-hidden="true" />
              {supportHours[locale] ?? supportHours.fa}
            </span>
          </div>
        </div>
        <div className={styles.supportActions}>
          <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          <Link href="/contact#contact-form" className={styles.supportLink}>
            {locale === 'en' ? 'Submit a request' : locale === 'ar' ? 'تسجيل طلب' : 'ثبت درخواست'}
            <ArrowUpLeft size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className={styles.bottomBar}>
        {c.features.map((feature, index) => {
          const Icon = featureIcons[index]
          return (
            <div key={feature.title}>
              <Icon size={24} />
              <div>
                <strong>{feature.title}</strong>
                <small>{feature.text}</small>
              </div>
            </div>
          )
        })}
      </section>
    </main>
  )
}
