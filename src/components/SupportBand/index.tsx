import { getCMSContactContent } from '@/utilities/cmsContent'
import {
  ArrowUpLeft,
  BadgeCheck,
  Building2,
  Clock3,
  Factory,
  Headset,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldCheck,
  Siren,
  Sparkles,
  Wrench,
} from 'lucide-react'
import Image from 'next/image'
import { BrandLogo } from '@/components/BrandLogo'
import { EnamadSeal } from '@/components/EnamadSeal'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { contactContent } from '@/data/contact-content'
import {
  getSupportChannels,
  getSupportPhones,
  supportHours,
  telHref,
  whatsappHref,
  type SupportIconKey,
} from '@/data/support'
import { socialLinks } from '@/lib/marketing/social'
import styles from './SupportBand.module.css'

const icons: Record<SupportIconKey, typeof PhoneCall> = {
  building: Building2,
  factory: Factory,
  sales: Headset,
  salesAlt: PhoneCall,
  wrench: Wrench,
  siren: Siren,
}

const copy = {
  fa: {
    eyebrow: 'پشتیبانی مستقیم گروه صنعتی TBM',
    title: 'با شماره مناسب، مستقیم با کارشناسان TBM تماس بگیرید',
    intro:
      'شش خط ارتباطی برای مشاوره خرید، استعلام قیمت، خدمات پس از فروش و شرایط اضطراری؛ شماره مناسب را انتخاب کنید و مستقیم تماس بگیرید.',
    callNow: 'تماس فوری با فروش',
    request: 'ثبت درخواست آنلاین',
    phonesLabel: 'شماره‌های تماس پشتیبانی',
    sealTitle: 'نماد اعتماد الکترونیکی',
    trust: [
      'بیش از ۱۸ سال تجربه در الکترونیک قدرت',
      'گارانتی رسمی ۱ تا ۲ سال، بسته به محصول',
      'تا ۵ سال خدمات پس از فروش اعلام‌شده',
      'پاسخ‌گویی کارشناسان در ساعات کاری',
    ],
    whatsapp: 'واتساپ فروش',
    eitaa: 'ایتا',
    emailLabel: 'ایمیل رسمی',
    logoAlt: 'گروه صنعتی TBM',
    phoneAria: 'تماس با',
  },
  en: {
    eyebrow: 'TBM INDUSTRIAL GROUP — DIRECT SUPPORT',
    title: 'Call the right team directly',
    intro:
      'Six contact lines for purchase advice, quotations, after-sales service and urgent situations. Choose the line that fits and call us directly.',
    callNow: 'Call sales now',
    request: 'Submit an online request',
    phonesLabel: 'Support phone lines',
    sealTitle: 'Electronic trust seal',
    trust: [
      'More than 18 years in power electronics',
      'Official 1–2 year warranty by product',
      'Up to 5 years of published after-sales service',
      'Specialist response during working hours',
    ],
    whatsapp: 'Sales WhatsApp',
    eitaa: 'Eitaa',
    emailLabel: 'Official email',
    logoAlt: 'TBM Industrial Group',
    phoneAria: 'Call',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية — دعم مباشر',
    title: 'اتصل بالفريق المناسب مباشرة',
    intro:
      'ستة خطوط تواصل للاستشارة والشراء وعروض الأسعار وخدمات ما بعد البيع والحالات الطارئة. اختر الخط المناسب واتصل بنا مباشرة.',
    callNow: 'اتصل بالمبيعات الآن',
    request: 'تسجيل طلب عبر الإنترنت',
    phonesLabel: 'أرقام هاتف الدعم',
    sealTitle: 'شارة الثقة الإلكترونية',
    trust: [
      'أكثر من 18 عاماً في إلكترونيات القدرة',
      'ضمان رسمي من سنة إلى سنتين حسب المنتج',
      'حتى 5 سنوات من خدمات ما بعد البيع المنشورة',
      'استجابة المتخصصين خلال ساعات العمل',
    ],
    whatsapp: 'واتساب المبيعات',
    eitaa: 'إيتا',
    emailLabel: 'البريد الرسمي',
    logoAlt: 'مجموعة TBM الصناعية',
    phoneAria: 'اتصل بـ',
  },
} satisfies Record<Locale, {
  eyebrow: string
  title: string
  intro: string
  callNow: string
  request: string
  phonesLabel: string
  sealTitle: string
  trust: string[]
  whatsapp: string
  eitaa: string
  emailLabel: string
  logoAlt: string
  phoneAria: string
}>

export async function SupportBand({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const contact = (await getCMSContactContent(locale)) ?? contactContent[locale] ?? contactContent.fa
  const phones = getSupportPhones(locale, contact)
  const channels = getSupportChannels(locale, contact)
  const primarySalesHref = telHref(phones.salesPrimary)
  const whatsapp = whatsappHref(contact) || socialLinks.find((link) => link.label === 'WhatsApp')?.href
  const eitaa = socialLinks.find((link) => link.label === 'Eitaa')?.href

  return (
    <section className={styles.band} aria-labelledby="site-support-title">
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.gridFloor} />
        <span className={styles.orbA} />
        <span className={styles.orbB} />
        <span className={styles.ringA} />
        <span className={styles.ringB} />
        <span className={styles.ringC} />
        <span className={styles.watermark}>
          <Image src="/tbm-group-logo.png" alt="" width={520} height={190} />
        </span>
      </div>

      <div className={styles.inner}>
        <header className={styles.head} data-motion="reveal">
          <div className={styles.brandPlate}>
            <span className={styles.brandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.brandLogo}
              width={180}
              height={66}
              alt={t.logoAlt}
              sizes="(max-width: 720px) 128px, 170px"
            />
            <span className={styles.brandBase} aria-hidden="true" />
          </div>

          <div className={styles.headCopy}>
            <p className={styles.eyebrow}>
              <Sparkles size={14} aria-hidden="true" />
              {t.eyebrow}
            </p>
            <h2 id="site-support-title">{t.title}</h2>
            <p>{t.intro}</p>
          </div>

          <div className={styles.headActions}>
            <a className={styles.primaryCall} href={primarySalesHref}>
              <PhoneCall size={17} aria-hidden="true" />
              <span>{t.callNow}</span>
              <bdi dir="ltr">{phones.salesPrimary}</bdi>
            </a>
            <Link className={styles.requestLink} href="/contact#contact-form">
              {t.request}
              <ArrowUpLeft size={15} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div className={styles.body}>
          <div className={styles.phonesWrap}>
            <div className={styles.phonesHead}>
              <span className={styles.phonesLabel}>
                <PhoneCall size={15} aria-hidden="true" />
                {t.phonesLabel}
              </span>
              <span className={styles.hours}>
                <Clock3 size={13} aria-hidden="true" />
                {supportHours[locale] ?? supportHours.fa}
              </span>
            </div>

            <div className={styles.phoneGrid} data-motion-tilt="true">
              {channels.map((channel) => {
                const Icon = icons[channel.icon] ?? PhoneCall
                return (
                  <a
                    className={styles.phoneCard}
                    href={channel.tel}
                    key={channel.id}
                    aria-label={`${channel.title}: ${channel.display}`}
                  >
                    <span className={styles.cardShine} data-shine aria-hidden="true" />
                    <span className={styles.phoneIcon} aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className={styles.phoneCopy}>
                      <span className={styles.phoneTitle}>{channel.title}</span>
                      <bdi className={styles.phoneNumber} dir="ltr">
                        {channel.display}
                      </bdi>
                      <span className={styles.phoneDesc}>{channel.description}</span>
                    </span>
                    <span className={styles.callGlyph} aria-hidden="true">
                      <PhoneCall size={15} />
                    </span>
                  </a>
                )
              })}
            </div>
          </div>

          <aside className={styles.trustPanel} data-motion="reveal">
            <div className={styles.trustSeal}>
              <div>
                <span className={styles.trustKicker}>
                  <ShieldCheck size={14} aria-hidden="true" />
                  {t.sealTitle}
                </span>
                <EnamadSeal className={styles.seal} label={t.sealTitle} />
              </div>
              <ul className={styles.trustList}>
                {t.trust.map((item) => (
                  <li key={item}>
                    <BadgeCheck size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.contactRows}>
              <a href={'mailto:' + contact.emailAddresses.main}>
                <Mail size={15} aria-hidden="true" />
                <span>
                  <small>{t.emailLabel}</small>
                  <bdi dir="ltr">{contact.emailAddresses.main}</bdi>
                </span>
              </a>
              {whatsapp ? (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={15} aria-hidden="true" />
                  <span>
                    <small>{t.whatsapp}</small>
                    <bdi dir="ltr">{phones.salesPrimary}</bdi>
                  </span>
                </a>
              ) : null}
              {eitaa ? (
                <a href={eitaa} target="_blank" rel="noopener noreferrer">
                  <Send size={15} aria-hidden="true" />
                  <span>
                    <small>{t.eitaa}</small>
                    <bdi>{phones.salesPrimary}</bdi>
                  </span>
                </a>
              ) : null}
            </div>

            <p className={styles.address}>
              <MapPin size={14} aria-hidden="true" />
              <span>{contact.address}</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
