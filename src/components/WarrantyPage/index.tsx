import type { ComponentType, ReactNode } from 'react'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Headphones,
  HeartHandshake,
  Lock,
  Mail,
  MapPinned,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react'

import { BrandLogo } from '@/components/BrandLogo'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { HeroPowerScene } from '@/components/TbmHome/HeroPowerScene'
import { contactContent } from '@/data/contact-content'
import { supportHours } from '@/data/support'
import { warrantyContent } from '@/data/warranty-content'
import type { Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

import { WarrantyRequestForm, WarrantyTrackingForm } from './WarrantyForms'
import styles from './warranty.module.css'

type PanelProps = {
  id: string
  icon: ComponentType<{ size?: number }>
  title: string
  children: ReactNode
}

function Panel({ id, icon: Icon, title, children }: PanelProps) {
  return (
    <section id={id} className={styles.panel}>
      <header className={styles.panelHead}>
        <span>
          <Icon size={20} />
        </span>
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  )
}

export function WarrantyPage({ locale }: { locale: Locale }) {
  const c = warrantyContent[locale] ?? warrantyContent.fa
  const contact = contactContent[locale] ?? contactContent.fa
  const email = contact.emailAddresses.main
  const logoAlt =
    locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'
  const dir = locale === 'en' ? 'ltr' : 'rtl'
  const heroIcons = [ShieldCheck, Headphones, Clock, Lock]
  const bottomIcons = [ShieldCheck, Clock, Headphones, MapPinned, Users]
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + '/warranty'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: c.title,
        description: c.lead,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی',
            item: base + '/' + locale,
          },
          { '@type': 'ListItem', position: 2, name: c.title, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <main className={styles.page} lang={locale === 'fa' ? 'fa-IR' : locale} dir={dir}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className={styles.hero}>
        <HeroPowerScene className={styles.heroScene} anchor={locale === 'en' ? 'right' : 'left'} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo className={styles.heroBrandLogo} width={156} height={58} priority alt={logoAlt} />
          </div>
          <p className={styles.eyebrow}>{c.eyebrow}</p>
          <h1>{c.title}</h1>
          <p className={styles.heroLead}>{c.lead}</p>
          <div className={styles.heroBenefits}>
            {c.heroBenefits.map((benefit, index) => {
              const Icon = heroIcons[index]
              return (
                <div key={benefit.title}>
                  <span><Icon size={23} /></span>
                  <strong>{benefit.title}</strong>
                  <small>{benefit.text}</small>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <nav className={styles.tabs} aria-label={c.title}>
        <a className={styles.activeTab} href="#warranty-rules"><BookOpen size={15} />{c.tabs[0]}</a>
        <a href="#after-sales"><Wrench size={15} />{c.tabs[1]}</a>
        <a href="#company-terms"><FileText size={15} />{c.tabs[2]}</a>
        <a href="#complaints"><AlertTriangle size={15} />{c.tabs[3]}</a>
        <a href="#privacy"><Lock size={15} />{c.tabs[4]}</a>
        <a href="#tracking"><Search size={15} />{c.tabs[5]}</a>
      </nav>

      <div className={styles.grid}>
        <Panel id="quick-guide" icon={BookOpen} title={c.quickTitle}>
          <ol className={styles.stepList}>
            {c.quickSteps.map((step, index) => (
              <li key={step}><b>{index + 1}</b><span>{step}</span></li>
            ))}
          </ol>
        </Panel>

        <Panel id="company-terms" icon={FileText} title={c.companyTitle}>
          <ul className={styles.bulletList}>
            {c.companyTerms.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Panel>

        <Panel id="warranty-rules" icon={ShieldCheck} title={c.warrantyTitle}>
          <ul className={styles.bulletList}>
            {c.warrantyRules.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Panel>

        <Panel id="after-sales" icon={Wrench} title={c.afterSalesTitle}>
          <ul className={styles.iconList}>
            {c.afterSales.map((item) => <li key={item}><CheckCircle2 size={14} />{item}</li>)}
          </ul>
          <a className={styles.panelButton} href="#warranty-request">{c.afterSalesButton}</a>
        </Panel>

        <Panel id="complaints" icon={AlertTriangle} title={c.complaintsTitle}>
          <p className={styles.panelText}>{c.complaintsIntro}</p>
          <ol className={styles.stepList}>
            {c.complaintSteps.map((step, index) => (
              <li key={step}><b>{index + 1}</b><span>{step}</span></li>
            ))}
          </ol>
          <SupportPhoneList
            locale={locale}
            ids={['afterSales', 'tehran', 'emergency']}
            className={styles.panelPhones}
          />
          <div className={styles.contactMini}>
            <a href={'mailto:' + email}><Mail size={14} />{email}</a>
          </div>
          <a className={styles.panelButton} href="#warranty-request">{c.complaintsButton}</a>
        </Panel>

        <Panel id="privacy" icon={Lock} title={c.privacyTitle}>
          <ul className={styles.bulletList}>
            {c.privacyItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className={styles.privacySeal} aria-hidden="true">
            <Lock size={44} />
            <span>{c.privacySeal}</span>
          </div>
        </Panel>

        <Panel id="tracking" icon={Search} title={c.trackingTitle}>
          <WarrantyTrackingForm locale={locale} />
        </Panel>

        <Panel id="warranty-request" icon={ClipboardCheck} title={c.requestTitle}>
          <WarrantyRequestForm locale={locale} />
        </Panel>
      </div>

      <section className={styles.bottomBar} aria-label={c.title}>
        {c.bottom.map((feature, index) => {
          const Icon = bottomIcons[index]
          return (
            <div key={feature.title}>
              <Icon size={25} />
              <div><strong>{feature.title}</strong><small>{feature.text}</small></div>
            </div>
          )
        })}
      </section>

      <section className={styles.closingNote}>
        <HeartHandshake size={22} />
        <p>{c.closing}</p>
      </section>

      <section className={styles.closingSupport} aria-label={locale === 'en' ? 'TBM support lines' : locale === 'ar' ? 'خطوط دعم TBM' : 'خطوط پشتیبانی TBM'}>
        <span className={styles.closingHours}>
          <Clock size={14} aria-hidden="true" />
          {supportHours[locale] ?? supportHours.fa}
        </span>
        <SupportPhoneList
          locale={locale}
          ids={['tehran', 'salesPrimary', 'afterSales', 'emergency']}
        />
      </section>
    </main>
  )
}
