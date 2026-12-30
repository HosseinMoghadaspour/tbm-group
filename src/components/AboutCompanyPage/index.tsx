import Image from 'next/image'
import {
  ArrowLeft,
  ArrowUpLeft,
  Award,
  BatteryCharging,
  Building2,
  CircuitBoard,
  Clock3,
  Factory,
  Globe2,
  Handshake,
  Headphones,
  Lightbulb,
  ShieldCheck,
  Sun,
  Zap,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { supportHours } from '@/data/support'
import { Link } from '@/i18n/navigation'
import { getServerSideURL } from '@/utilities/getURL'
import { aboutContentFa as content } from '@/data/about-content-fa'
import styles from './about-company.module.css'

const factIcons = [Award, CircuitBoard, BatteryCharging, Globe2, Sun]
const milestoneIcons = [Lightbulb, CircuitBoard, Handshake, Sun]
const industryIcons = [Factory, Headphones, Building2, ShieldCheck, Zap]

export function AboutCompanyPage() {
  const base = getServerSideURL()
  const pageUrl = base + '/fa/about'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': pageUrl + '#about',
        url: pageUrl,
        name: content.title,
        description: content.metaDescription,
        inLanguage: 'fa-IR',
        about: { '@id': base + '/#business' },
        isPartOf: { '@id': base + '/#website' },
        mainEntity: { '@id': base + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'صفحه اصلی', item: base + '/fa' },
          { '@type': 'ListItem', position: 2, name: content.title, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <main className={styles.page} dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />

      <section className={styles.hero}>
        <Image
          src={content.heroImage}
          alt="زیرساخت‌های صنعتی و انرژی"
          fill
          priority
          sizes="100vw"
          quality={86}
          className={styles.heroBackground}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
              <Link href="/">صفحه اصلی</Link>
              <ArrowLeft size={13} />
              <span>درباره ما</span>
            </nav>
            <p className={styles.eyebrow}>{content.eyebrow === 'TBM Industrial Group' ? 'گروه صنعتی TBM' : content.eyebrow}</p>
            <h1>{content.title}</h1>
            <p className={styles.heroIntro}>{content.tagline}</p>
            <div className={styles.heroActions}>
              <Link href="/products" className={styles.primaryButton}>
                {content.primaryCta}
                <ArrowUpLeft size={17} />
              </Link>
              <Link href="/contact#contact-form" className={styles.secondaryButton}>
                {content.secondaryCta}
                <ArrowUpLeft size={17} />
              </Link>
            </div>
          </div>

          <div className={styles.heroVisual} aria-label="تجهیزات و راهکارهای برق و انرژی">
            <div className={styles.heroVisualFrame}>
              <Image src={content.productImage} alt="تجهیزات تخصصی برق و الکترونیک قدرت" fill sizes="(max-width: 760px) 90vw, 46vw" />
            </div>
            <div className={styles.orbit} />
            <div className={styles.heroFloating}>
              <span><Zap size={17} /></span>
              <div><strong>۱۸+ سال</strong><small>تجربه تخصصی در صنعت برق و انرژی</small></div>
            </div>
            <div className={styles.heroVisualTag}>
              <span className={styles.heroVisualTagLogo}>
                <BrandLogo width={92} height={34} alt="گروه صنعتی TBM" priority />
              </span>
              <span>توان مهندسی | فناوری پیشرفته</span>
            </div>
          </div>
        </div>
        <div className={styles.heroBottomGlow} />
      </section>

      <section className={styles.factsWrap} aria-label="توانمندی‌های گروه صنعتی TBM">
        <div className={styles.facts} data-motion-tilt="true">
          {content.facts.map((fact, index) => {
            const Icon = factIcons[index] ?? Award
            return (
              <article className={styles.fact} key={fact.label}>
                <span className={styles.cardShine} data-shine aria-hidden="true" />
                <span className={styles.factIcon}><Icon size={21} /></span>
                <div><strong>{fact.value}</strong><small>{fact.label}</small></div>
              </article>
            )
          })}
        </div>
      </section>

      <section className={styles.story} data-motion="reveal">
        <div className={styles.storyCopy}>
          <p className={styles.sectionEyebrow}>درباره گروه صنعتی TBM</p>
          <h2>{content.storyTitle}</h2>
          {content.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className={styles.storyVisual}>
          <Image
            src={content.storyImage}
            alt="فعالیت مهندسی و زیرساخت‌های صنعتی"
            fill
            sizes="(max-width: 900px) 100vw, 42vw"
          />
          <div className={styles.storyImageCaption}>
            <span><CircuitBoard size={20} /></span>
            <div><strong>مهندسی، تولید و اجرا</strong><small>راهکارهای تخصصی برق و انرژی</small></div>
          </div>
        </div>
      </section>

      <section className={styles.milestonesSection}>
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>از آغاز تا امروز</p>
          <h2>{content.milestonesTitle}</h2>
          <p>{content.milestonesIntro}</p>
        </div>
        <div className={styles.milestones} data-motion="stagger" data-motion-tilt="true">
          {content.milestones.map((item, index) => {
            const Icon = milestoneIcons[index] ?? Lightbulb
            return (
              <article className={styles.milestone} key={item.title}>
                <span className={styles.cardShine} data-shine aria-hidden="true" />
                <div className={styles.milestoneIcon}><Icon size={22} /></div>
                <span className={styles.milestonePeriod}>{item.period}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className={styles.missionVision} data-motion="stagger" data-motion-tilt="true">
        <article className={styles.promiseCard}>
          <span className={styles.cardShine} data-shine aria-hidden="true" />
          <span className={styles.promiseIcon}><Lightbulb size={24} /></span>
          <p className={styles.sectionEyebrow}>هدف و رویکرد</p>
          <h2>{content.missionTitle}</h2>
          <p>{content.mission}</p>
        </article>
        <article className={styles.promiseCard + ' ' + styles.visionCard}>
          <span className={styles.cardShine} data-shine aria-hidden="true" />
          <span className={styles.promiseIcon}><Globe2 size={24} /></span>
          <p className={styles.sectionEyebrow}>نگاه به آینده</p>
          <h2>{content.visionTitle}</h2>
          <p>{content.vision}</p>
        </article>
      </section>

      <section className={styles.industriesSection}>
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>حوزه‌های فعالیت</p>
          <h2>{content.industriesTitle}</h2>
          <p>{content.industriesIntro}</p>
        </div>
        <div className={styles.industries} data-motion="stagger" data-motion-tilt="true">
          {content.industries.map((item, index) => {
            const Icon = industryIcons[index] ?? Factory
            return (
              <article className={styles.industry} key={item.title}>
                <span className={styles.cardShine} data-shine aria-hidden="true" />
                <span><Icon size={23} /></span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className={styles.qualitySection} data-motion="reveal">
        <div className={styles.qualityIcon}><ShieldCheck size={32} /></div>
        <div className={styles.qualityCopy}>
          <p className={styles.sectionEyebrow}>کیفیت و اعتماد</p>
          <h2>{content.qualityTitle}</h2>
          {content.qualityBody.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className={styles.qualitySeal}><Award size={44} /><span>تعهد پایدار<br />به کیفیت</span></div>
      </section>

      <section className={styles.achievementsSection}>
        <div className={styles.sectionHeading}>
          <p className={styles.sectionEyebrow}>کارنامه حرفه‌ای</p>
          <h2>{content.achievementsTitle}</h2>
          <p>{content.achievementsIntro}</p>
        </div>
        <div className={styles.achievements}>
          {content.achievements.map((item) => (
            <div className={styles.achievement} key={item}>
              <span><Award size={17} /></span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.closing} data-motion="reveal">
        <div className={styles.closingIcon}><Headphones size={28} /></div>
        <div className={styles.closingCopy}>
          <p className={styles.sectionEyebrow}>همراه مطمئن پروژه شما</p>
          <h2>{content.closingTitle}</h2>
          <p>{content.closingText}</p>
        </div>
        <Link href="/contact#contact-form" className={styles.primaryButton}>
          درخواست مشاوره
          <ArrowUpLeft size={17} />
        </Link>
        <div className={styles.closingSupport}>
          <p className={styles.closingHours}>
            <Clock3 size={14} aria-hidden="true" />
            {supportHours.fa}
          </p>
          <SupportPhoneList
            locale="fa"
            ids={['tehran', 'salesPrimary', 'afterSales', 'emergency']}
          />
        </div>
      </section>
    </main>
  )
}
